import cv2
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from django.conf import settings
import os
import io
from django.core.files.base import ContentFile
from .models import User, FaceMatch, Alert
import json

try:
    from deepface import DeepFace
    print("DeepFace imported successfully")
except ImportError:
    DeepFace = None
    print("WARNING: DeepFace not installed.")

def get_face_encoding_from_file(image_path):
    """
    Detects face in the image and returns the encoding of the first face found.
    Returns None if no face or multiple faces detected.
    """
    if not DeepFace:
        return []

    try:
        # Use DeepFace to generate embedding
        # VGG-Face is robust and default
        embedding_objs = DeepFace.represent(img_path=image_path, model_name="VGG-Face", enforce_detection=False)
        
        if len(embedding_objs) == 0:
            raise ValueError("No face detected in profile image")
        if len(embedding_objs) > 1:
            # We can advise user, or just take the largest face. Using the first one for now.
            print("Multiple faces detected, using the first one.")
        
        return embedding_objs[0]["embedding"]
            
    except Exception as e:
        print(f"Error processing face: {e}")
        # Return empty list or raise
        return []

def process_photo_upload(photo_instance):
    """
    Enhanced processing with multi-face detection and selective blurring.
    
    Workflow:
    1. Detect ALL faces in image
    2. Compare each face against registered users
    3. Blur ONLY matched faces
    4. Create FaceMatch records with coordinates
    5. Create Alert notifications
    6. Set photo status based on matches
    """
    image_path = photo_instance.original_image.path
    
    if not DeepFace:
        print("DeepFace not available.")
        return

    # 1. Detect and Represent all faces in the image
    try:
        # This returns a list of dicts: [{'embedding': [...], 'facial_area': {'x': 0, 'y': 0, 'w': 0, 'h': 0}}]
        face_objs = DeepFace.represent(img_path=image_path, model_name="VGG-Face", enforce_detection=False)
    except Exception as e:
        print(f"Error in DeepFace processing: {e}")
        return

    photo_instance.total_faces_detected = len(face_objs)
    
    # 2. Load all other user encodings
    # Exclude the uploader from "targets" to check, OR check them to verify "self" but don't alert them.
    # The requirement: "the user 1 face were laso make it in the blolor so remeov that".
    # So we should identify User 1, but NOT create an alert/blur for them.
    # We load ALL users to identify who is who.
    all_users = User.objects.exclude(face_encoding='[]').exclude(face_encoding__isnull=True)
    known_embeddings = []
    known_users = []

    for u in all_users:
        try:
            encoding = json.loads(u.face_encoding)
            if encoding and len(encoding) > 0:
                known_embeddings.append(np.array(encoding))
                known_users.append(u)
        except:
            continue
            
    print(f"DEBUG: Loaded {len(known_users)} users for comparison. Total faces in image: {len(face_objs)}")
    
    matches_found = [] # [(user, (top, right, bottom, left))]
    
    # Open image for blurring
    pil_image = Image.open(image_path).convert("RGB")
    
    # Threshold for VGG-Face / Cosine
    THRESHOLD = 0.40
    
    for face_obj in face_objs:
        target_embedding = np.array(face_obj["embedding"])
        facial_area = face_obj["facial_area"]
        x, y, w, h = facial_area['x'], facial_area['y'], facial_area['w'], facial_area['h']
        
        # Determine strict coordinates
        top, right, bottom, left = int(y), int(x + w), int(y + h), int(x)
        
        best_match_user = None
        min_distance = 100.0
        
        # Compare with all known users
        for idx, source_embedding in enumerate(known_embeddings):
            # Safe check for shape mismatch (Old dummy encoding vs New DeepFace encoding)
            if source_embedding.shape != target_embedding.shape:
                print(f"DEBUG: Shape mismatch for user {known_users[idx].email}: {source_embedding.shape} vs {target_embedding.shape}. Skipping.")
                continue

            # Calculate Cosine Distance
            # dist = 1 - cos_sim
            dot = np.dot(source_embedding, target_embedding)
            norma = np.linalg.norm(source_embedding)
            normb = np.linalg.norm(target_embedding)
            if norma == 0 or normb == 0:
                cosine_distance = 1.0
            else:
                cosine_similarity = dot / (norma * normb)
                cosine_distance = 1 - cosine_similarity
            
            # Print distance for debugging
            # print(f"DEBUG: Distance to {known_users[idx].email}: {cosine_distance}")

            if cosine_distance < THRESHOLD and cosine_distance < min_distance:
                min_distance = cosine_distance
                best_match_user = known_users[idx]
        
        # If we found a match
        if best_match_user:
            print(f"DEBUG: Match found! {best_match_user.email} with distance {min_distance}")
            # CHECK: Is this the uploader?
            if best_match_user.id == photo_instance.uploaded_by.id:
                # Based on request: "user 1 face... not make them boloor"
                # So if it matches the uploader, we do NOTHING (leave clear).
                print(f"Detected uploader {best_match_user.name} - Keeping clear.")
                continue
            
            # Additional Check: Ensure we don't match the same user multiple times? 
            # Or assume multiple faces of same person is possible (e.g. reflections)? 
            # Usually fine to alert once.
            
            # Apply Blur
            mask = Image.new('L', (right - left, bottom - top), 0)
            draw = ImageDraw.Draw(mask)
            draw.ellipse((0, 0, right - left, bottom - top), fill=255)

            box = (left, top, right, bottom)
            face_crop = pil_image.crop(box)
            blurred_face = face_crop.filter(ImageFilter.GaussianBlur(radius=15))
            
            pil_image.paste(blurred_face, box, mask)
            
            matches_found.append((best_match_user, (top, right, bottom, left)))

    photo_instance.matched_faces_count = len(matches_found)
    
    if matches_found:
        # Save blurred image
        buffer = io.BytesIO()
        pil_image.save(buffer, format='JPEG')
        file_name = f"blurred_{os.path.basename(image_path)}"
        photo_instance.processed_image.save(file_name, ContentFile(buffer.getvalue()), save=False)
        
        photo_instance.status = 'pending'
        photo_instance.save()
        
        # Create Matches and Alerts (deduplicate by user if needed, but per-face is fine for now)
        # Actually deduplication is better for alerts.
        alerted_users = set()
        
        for matched_user, (top, right, bottom, left) in matches_found:
            # Create FaceMatch record (needed for unblurring specific regions)
            face_match = FaceMatch.objects.create(
                photo=photo_instance,
                matched_user=matched_user
            )
            face_match.set_coordinates(top, right, bottom, left)
            face_match.save()
            
            # Send Alert only once per user per photo
            if matched_user.id not in alerted_users:
                uploader_name = photo_instance.uploaded_by.name
                message = f"Your face was detected in a photo uploaded by @{uploader_name}. Do you approve?"
                Alert.objects.create(
                    user=matched_user,
                    photo=photo_instance,
                    message=message
                )
                alerted_users.add(matched_user.id)
                
    else:
        # No matches (or only uploader matched)
        photo_instance.processed_image.save(
            f"processed_{os.path.basename(image_path)}",
            photo_instance.original_image.file,
            save=False
        )
        photo_instance.status = 'approved'
        photo_instance.save()

def unblur_approved_faces(photo_instance):
    """
    Replace blurred faces with original for approved matches.
    This is called when a user approves their face.
    """
    # Check if all matches are approved
    all_matches = FaceMatch.objects.filter(photo=photo_instance)
    approved_matches = all_matches.filter(decision='approved')
    rejected_matches = all_matches.filter(decision='rejected')
    pending_matches = all_matches.filter(decision__isnull=True)
    
    # If there are still pending decisions, don't process yet
    if pending_matches.exists():
        return
    
    # If all approved, restore original
    if all_matches.count() == approved_matches.count():
        # All faces approved - show original image
        with open(photo_instance.original_image.path, 'rb') as f:
            photo_instance.processed_image.save(
                os.path.basename(photo_instance.original_image.path),
                ContentFile(f.read()),
                save=False
            )
        photo_instance.status = 'approved'
        photo_instance.save()
    
    # If any rejected, keep those faces blurred
    elif rejected_matches.exists():
        # Selectively unblur only approved faces
        original_image = Image.open(photo_instance.original_image.path).convert("RGB")
        blurred_image = Image.open(photo_instance.processed_image.path).convert("RGB")
        
        # For each approved match, restore original face region
        for match in approved_matches:
            coords = match.get_coordinates()
            if coords:
                top, right, bottom, left = coords['top'], coords['right'], coords['bottom'], coords['left']
                box = (left, top, right, bottom)
                
                # Get original face region
                original_face = original_image.crop(box)
                
                # Paste onto blurred image
                blurred_image.paste(original_face, box)
        
        # Save updated image
        buffer = io.BytesIO()
        blurred_image.save(buffer, format='JPEG')
        photo_instance.processed_image.save(
            f"partial_unblur_{os.path.basename(photo_instance.original_image.path)}",
            ContentFile(buffer.getvalue()),
            save=False
        )
        photo_instance.status = 'approved'
        photo_instance.save()
