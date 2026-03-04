# 🧠 How FaceConsent Works - Complete Technical Walkthrough

## 📋 Table of Contents
1. [High-Level Architecture](#high-level-architecture)
2. [User Journey Flows](#user-journey-flows)
3. [Technical Deep Dive](#technical-deep-dive)
4. [Code Walkthrough](#code-walkthrough)
5. [Data Flow Diagrams](#data-flow-diagrams)
6. [API Request/Response Examples](#api-request-response-examples)

---

## 🏗 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                         │
│                     (http://localhost:5173)                 │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           │ HTTP Requests (JWT Token)
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                    REACT FRONTEND (Vite)                    │
│  ┌────────────┐  ┌────────────┐  ┌──────────────┐          │
│  │  Register  │  │   Login    │  │Upload Photo  │          │
│  │    Page    │  │    Page    │  │    Page      │          │
│  └────────────┘  └────────────┘  └──────────────┘          │
│  ┌────────────┐  ┌────────────┐                            │
│  │    Feed    │  │   Alerts   │                            │
│  │    Page    │  │    Page    │                            │
│  └────────────┘  └────────────┘                            │
│                                                             │
│  ┌────────────────────────────────────────────────┐        │
│  │         AuthContext (JWT Management)           │        │
│  └────────────────────────────────────────────────┘        │
│                                                             │
│  ┌────────────────────────────────────────────────┐        │
│  │         API Service (Axios Client)             │        │
│  └────────────────┬───────────────────────────────┘        │
└───────────────────┼────────────────────────────────────────┘
                    │
                    │ REST API Calls
                    │
┌───────────────────▼────────────────────────────────────────┐
│               DJANGO BACKEND (DRF)                         │
│                (http://localhost:8000)                     │
│                                                            │
│  ┌──────────────────────────────────────────────┐         │
│  │              API ENDPOINTS                   │         │
│  │  /api/register/   /api/login/               │         │
│  │  /api/upload-photo/  /api/feed/             │         │
│  │  /api/alerts/  /api/photo/{id}/approve/     │         │
│  └──────────────────┬───────────────────────────┘         │
│                     │                                      │
│  ┌──────────────────▼───────────────────────────┐         │
│  │           BUSINESS LOGIC (Views)             │         │
│  │  RegisterView, UploadPhotoView, etc.        │         │
│  └──────────────────┬───────────────────────────┘         │
│                     │                                      │
│  ┌──────────────────▼───────────────────────────┐         │
│  │        FACE PROCESSING (ml.py)               │         │
│  │  - get_face_encoding_from_file()            │         │
│  │  - process_photo_upload()                   │         │
│  │  - face_recognition library                 │         │
│  │  - OpenCV/PIL for blurring                  │         │
│  └──────────────────┬───────────────────────────┘         │
│                     │                                      │
│  ┌──────────────────▼───────────────────────────┐         │
│  │            DATABASE MODELS                   │         │
│  │  User, Photo, FaceMatch                     │         │
│  └──────────────────┬───────────────────────────┘         │
└────────────────────┼────────────────────────────────────────┘
                     │
                     │
┌────────────────────▼────────────────────────────────────────┐
│                    SQLite DATABASE                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐             │
│  │  Users   │  │  Photos  │  │ FaceMatches  │             │
│  └──────────┘  └──────────┘  └──────────────┘             │
│                                                             │
│  ┌────────────────────────────────────────────┐            │
│  │         MEDIA FILES (media/)               │            │
│  │  /profiles/  /photos/original/             │            │
│  │              /photos/processed/            │            │
│  └────────────────────────────────────────────┘            │
└─────────────────────────────────────────────────────────────┘
```

---

## 👤 User Journey Flows

### Flow 1: User Registration

```
┌─────────────────────────────────────────────────────────┐
│ STEP 1: User opens http://localhost:5173               │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 2: User clicks "Register here"                    │
│         → Navigates to /register                       │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 3: User fills registration form:                  │
│         - Name: "John Doe"                             │
│         - Username: "johndoe"                          │
│         - Email: "john@example.com"                    │
│         - Password: "********"                         │
│         - Profile Image: uploads selfie.jpg            │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 4: Frontend sends multipart/form-data POST to:    │
│         POST /api/register/                            │
│         {                                              │
│           name, username, email, password,             │
│           profile_image: File                          │
│         }                                              │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 5: Backend (RegisterView):                       │
│         1. Validates data                              │
│         2. Creates User in database                    │
│         3. Saves profile_image to /media/profiles/     │
│         4. Calls get_face_encoding_from_file()         │
│         5. Extracts face encoding (128-d vector)       │
│         6. Stores encoding as JSON in user.face_encoding│
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 6: Frontend auto-login:                          │
│         POST /api/login/                               │
│         { email, password }                            │
│         Response: { access: "token", refresh: "token" }│
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 7: Frontend stores JWT in localStorage:          │
│         localStorage.setItem('access_token', token)    │
│         localStorage.setItem('user', userData)         │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 8: Redirect to /feed                             │
│         ✅ User is now registered and logged in        │
└─────────────────────────────────────────────────────────┘
```

---

### Flow 2: Photo Upload & Face Detection

```
┌─────────────────────────────────────────────────────────┐
│ STEP 1: User clicks "Upload" in navbar                │
│         → Navigates to /upload                         │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 2: User selects image file                       │
│         → Preview shown                                │
│         → Clicks "Upload Photo"                        │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 3: Frontend sends multipart POST:                │
│         POST /api/upload-photo/                        │
│         Authorization: Bearer {jwt_token}              │
│         {                                              │
│           original_image: File                         │
│         }                                              │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 4: Backend (UploadPhotoView):                    │
│         1. Validates JWT token                         │
│         2. Creates Photo object                        │
│         3. Saves original_image to /media/photos/original/│
│         4. Calls process_photo_upload(photo)           │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 5: process_photo_upload() function:              │
│                                                        │
│  A. Load image with face_recognition                   │
│     image = face_recognition.load_image_file(path)    │
│                                                        │
│  B. Detect all face locations                         │
│     face_locations = face_recognition.face_locations() │
│     → [(top, right, bottom, left), ...]               │
│                                                        │
│  C. Get encodings for each detected face              │
│     face_encodings = face_recognition.face_encodings()│
│     → [128-d vector, 128-d vector, ...]               │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 6: Compare faces with database:                  │
│                                                        │
│  For each face in uploaded photo:                     │
│    1. Load all users with face_encodings              │
│    2. Compare using face_recognition.compare_faces()  │
│    3. Calculate face_distance()                       │
│    4. If match found (distance < 0.5):                │
│       → This is a registered user!                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 7: Blur matched faces:                           │
│                                                        │
│  If user match found:                                 │
│    1. Open image with PIL                             │
│    2. Crop face region (top, right, bottom, left)     │
│    3. Apply GaussianBlur(radius=15)                   │
│    4. Paste blurred region back                       │
│    5. Repeat for all matched faces                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 8: Save processed image and create records:      │
│                                                        │
│  If matches found:                                    │
│    - Save blurred image as processed_image            │
│    - Set photo.status = 'pending'                     │
│    - Create FaceMatch for each matched user:         │
│      FaceMatch(photo=photo, matched_user=user)        │
│                                                        │
│  If no matches:                                       │
│    - Copy original as processed_image                 │
│    - Set photo.status = 'approved'                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ STEP 9: Frontend receives success response            │
│         → Redirects to /feed                          │
│         ✅ Photo uploaded and processed                │
└─────────────────────────────────────────────────────────┘
```

---

### Flow 3: Approval Workflow

```
┌─────────────────────────────────────────────────────────┐
│ User A uploads photo containing User B's face          │
│ Photo is blurred and saved as 'pending'                │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ User B logs in and clicks "Alerts"                     │
│ GET /api/alerts/                                       │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Backend (AlertsView):                                  │
│  1. Find FaceMatch where:                             │
│     - matched_user = current_user                     │
│     - decision = null                                 │
│  2. Return those photos                               │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Frontend displays alert cards:                        │
│  - Shows blurred image                                │
│  - "Your face was detected"                           │
│  - [Approve] [Reject] buttons                         │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
┌───────────────────┐   ┌──────────────────┐
│ User clicks       │   │ User clicks      │
│ APPROVE           │   │ REJECT           │
└─────┬─────────────┘   └─────┬────────────┘
      │                       │
      ▼                       ▼
┌─────────────────────────────────────────────────────────┐
│ POST /api/photo/{id}/approve/                         │
│ OR                                                     │
│ POST /api/photo/{id}/reject/                          │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Backend (ApprovePhotoView / RejectPhotoView):          │
│                                                        │
│ APPROVE:                                              │
│  1. Find FaceMatch for this user                      │
│  2. Set match.decision = 'approved'                   │
│  3. Check if ALL matches approved                     │
│  4. If yes → Copy original to processed_image         │
│  5. Set photo.status = 'approved'                     │
│                                                        │
│ REJECT:                                               │
│  1. Find FaceMatch for this user                      │
│  2. Set match.decision = 'rejected'                   │
│  3. Set photo.status = 'rejected'                     │
│  4. Keep blurred image                                │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ Frontend removes alert from list                      │
│ ✅ Decision recorded                                   │
└─────────────────────────────────────────────────────────┘
```

---

## 🔧 Technical Deep Dive

### 1. Face Encoding Extraction

**When it happens:** During user registration

**File:** `backend/core/ml.py` → `get_face_encoding_from_file()`

```python
def get_face_encoding_from_file(image_path):
    # Load image file
    image = face_recognition.load_image_file(image_path)
    # image is a numpy array (height, width, 3 RGB channels)
    
    # Detect faces
    encodings = face_recognition.face_encodings(image)
    # Uses HOG (Histogram of Oriented Gradients) or CNN
    # Returns list of 128-d vectors
    
    if encodings:
        # Return first face found
        return encodings[0].tolist()  # Convert numpy to list
    return []
```

**What's a face encoding?**
- A 128-dimensional vector representing facial features
- Example: `[0.123, -0.456, 0.789, ..., 0.321]` (128 numbers)
- Created by deep learning model trained on millions of faces
- Unique signature for each person's face
- Stored as JSON string in database

---

### 2. Face Detection & Matching

**When it happens:** During photo upload

**File:** `backend/core/ml.py` → `process_photo_upload()`

```python
# Step 1: Load and detect faces
image = face_recognition.load_image_file(image_path)
face_locations = face_recognition.face_locations(image)
# Returns: [(top, right, bottom, left), ...]

face_encodings = face_recognition.face_encodings(image, face_locations)
# Returns: [encoding1, encoding2, ...] for each detected face

# Step 2: Load all registered users
users = User.objects.exclude(face_encoding='[]')
known_encodings = []
known_users = []

for user in users:
    encoding = json.loads(user.face_encoding)  # Get stored encoding
    known_encodings.append(np.array(encoding))
    known_users.append(user)

# Step 3: Compare each face
for face_encoding in face_encodings:
    # Compare this face against all registered faces
    matches = face_recognition.compare_faces(
        known_encodings, 
        face_encoding, 
        tolerance=0.5  # How strict (0.6 = default, 0.5 = stricter)
    )
    # Returns: [True, False, True, ...] for each comparison
    
    # Calculate distances for better accuracy
    distances = face_recognition.face_distance(known_encodings, face_encoding)
    # Returns: [0.35, 0.62, 0.41, ...] (lower = closer match)
    
    # Find best match
    if matches has any True:
        best_match_index = np.argmin(distances)  # Lowest distance
        if matches[best_match_index]:
            matched_user = known_users[best_match_index]
            # This face belongs to matched_user!
```

---

### 3. Face Blurring Process

**Using PIL (Pillow):**

```python
from PIL import Image, ImageFilter

# Open original image
pil_image = Image.open(image_path).convert("RGB")

# For each matched face location (top, right, bottom, left)
box = (left, top, right, bottom)  # PIL uses (left, top, right, bottom)

# Crop just the face region
face_crop = pil_image.crop(box)

# Apply Gaussian blur
blurred_face = face_crop.filter(ImageFilter.GaussianBlur(radius=15))
# radius=15 gives strong blur effect

# Paste blurred face back onto original
pil_image.paste(blurred_face, box)

# Save processed image
pil_image.save('processed_image.jpg')
```

**Visual representation:**

```
Original Image:          After Blur:
┌─────────────┐         ┌─────────────┐
│             │         │             │
│   😊  😊    │   →    │   ⚫  ⚫    │
│             │         │             │
│    Alice    │         │   Blurred   │
│     Bob     │         │     Bob     │
└─────────────┘         └─────────────┘
  (clear)               (Bob's face blurred)
```

---

### 4. JWT Authentication Flow

```
┌─────────────────────────────────────────────────────────┐
│ 1. User logs in                                        │
│    POST /api/login/                                    │
│    { "email": "john@example.com", "password": "****" } │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ 2. Django validates credentials                        │
│    SimpleJWT creates tokens                            │
│    Response:                                           │
│    {                                                   │
│      "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",          │
│      "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."          │
│    }                                                   │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ 3. Frontend stores in localStorage                     │
│    localStorage.setItem('access_token', token)         │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ 4. Every subsequent request includes token:            │
│    Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ 5. Django validates token on each request              │
│    - Checks signature                                  │
│    - Checks expiry (30 days for this MVP)              │
│    - Identifies user from token payload                │
└─────────────────────────────────────────────────────────┘
```

---

## 💻 Code Walkthrough

### Frontend: Upload Photo Component

**File:** `frontend/src/pages/UploadPhoto.jsx`

```javascript
const UploadPhoto = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  
  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));  // Show preview
  };
  
  // Handle upload
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Create FormData for multipart upload
    const formData = new FormData();
    formData.append('original_image', selectedFile);
    
    // Call API
    await uploadPhoto(formData);  // From services/api.js
    
    // Redirect to feed
    navigate('/feed');
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input type="file" onChange={handleFileChange} />
      {preview && <img src={preview} />}
      <button type="submit">Upload Photo</button>
    </form>
  );
};
```

---

### Backend: Photo Processing

**File:** `backend/core/views.py`

```python
class UploadPhotoView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        # 1. Create Photo object
        serializer = PhotoSerializer(data=request.data)
        if serializer.is_valid():
            photo = serializer.save(uploaded_by=request.user)
            
            # 2. Process faces immediately
            process_photo_upload(photo)  # From ml.py
            
            # 3. Return processed photo data
            return Response(PhotoSerializer(photo).data)
```

**File:** `backend/core/ml.py`

```python
def process_photo_upload(photo_instance):
    # Get image path
    image_path = photo_instance.original_image.path
    
    # Detect faces
    image = face_recognition.load_image_file(image_path)
    face_locations = face_recognition.face_locations(image)
    face_encodings = face_recognition.face_encodings(image, face_locations)
    
    # Get all registered users
    users = User.objects.exclude(face_encoding='[]')
    known_encodings = [json.loads(u.face_encoding) for u in users]
    
    # Track matches
    matches_found = []
    
    # Open image for editing
    pil_image = Image.open(image_path).convert("RGB")
    
    # Check each detected face
    for (top, right, bottom, left), encoding in zip(face_locations, face_encodings):
        # Compare against known faces
        matches = face_recognition.compare_faces(known_encodings, encoding)
        
        if any(matches):
            # Found a match!
            match_index = np.argmin(face_recognition.face_distance(known_encodings, encoding))
            matched_user = users[match_index]
            
            # Blur this face
            box = (left, top, right, bottom)
            face_crop = pil_image.crop(box)
            face_crop = face_crop.filter(ImageFilter.GaussianBlur(radius=15))
            pil_image.paste(face_crop, box)
            
            matches_found.append(matched_user)
    
    # Save results
    if matches_found:
        # Save blurred image
        buffer = io.BytesIO()
        pil_image.save(buffer, format='JPEG')
        photo_instance.processed_image.save('blurred.jpg', ContentFile(buffer.getvalue()))
        photo_instance.status = 'pending'
        
        # Create FaceMatch records
        for user in matches_found:
            FaceMatch.objects.create(photo=photo_instance, matched_user=user)
    else:
        # No matches, approve immediately
        photo_instance.processed_image = photo_instance.original_image
        photo_instance.status = 'approved'
    
    photo_instance.save()
```

---

## 📊 Data Flow Diagrams

### Database Relationships

```
┌─────────────────────────────────────────┐
│              USERS TABLE                │
├─────────────────────────────────────────┤
│ id (PK)                                 │
│ email (UNIQUE)                          │
│ username                                │
│ name                                    │
│ password (hashed)                       │
│ face_encoding (JSON: [0.123, -0.456...])│
│ profile_image (FILE)                    │
└──────────┬──────────────────────────────┘
           │
           │ One-to-Many (uploaded_by)
           │
           ▼
┌─────────────────────────────────────────┐
│             PHOTOS TABLE                │
├─────────────────────────────────────────┤
│ id (PK)                                 │
│ uploaded_by_id (FK → Users)             │
│ original_image (FILE)                   │
│ processed_image (FILE)                  │
│ status (pending/approved/rejected)      │
│ created_at (DATETIME)                   │
└──────────┬──────────────────────────────┘
           │
           │ One-to-Many
           │
           ▼
┌─────────────────────────────────────────┐
│          FACEMATCHES TABLE              │
├─────────────────────────────────────────┤
│ id (PK)                                 │
│ photo_id (FK → Photos)                  │
│ matched_user_id (FK → Users)            │
│ decision (approved/rejected/NULL)       │
│ created_at (DATETIME)                   │
└─────────────────────────────────────────┘
           ▲
           │ Many-to-One (matched_user)
           │
┌──────────┴──────────────────────────────┐
│              USERS TABLE                │
└─────────────────────────────────────────┘
```

### Example Data Flow

**Scenario: Alice uploads a photo with Bob and Carol**

```
1. Initial State:
   Users: [Alice, Bob, Carol]
   Photos: []
   FaceMatches: []

2. Alice uploads group_photo.jpg
   
3. After Processing:
   
   Photos:
   ┌────────────────────────────────────────────┐
   │ id: 1                                      │
   │ uploaded_by: Alice                         │
   │ original_image: group_photo.jpg            │
   │ processed_image: group_photo_blurred.jpg   │
   │ status: pending                            │
   └────────────────────────────────────────────┘
   
   FaceMatches:
   ┌────────────────────────────────────────────┐
   │ id: 1, photo: 1, matched_user: Bob         │
   │ decision: null                             │
   └────────────────────────────────────────────┘
   ┌────────────────────────────────────────────┐
   │ id: 2, photo: 1, matched_user: Carol       │
   │ decision: null                             │
   └────────────────────────────────────────────┘

4. Bob approves (decision: approved)
   Carol approves (decision: approved)
   
   → Photo status changes to 'approved'
   → processed_image replaced with original_image
   → All faces now visible!
```

---

## 🌐 API Request/Response Examples

### 1. Register User

**Request:**
```http
POST /api/register/
Content-Type: multipart/form-data

------WebKitFormBoundary
Content-Disposition: form-data; name="email"

john@example.com
------WebKitFormBoundary
Content-Disposition: form-data; name="username"

johndoe
------WebKitFormBoundary
Content-Disposition: form-data; name="name"

John Doe
------WebKitFormBoundary
Content-Disposition: form-data; name="password"

securepassword123
------WebKitFormBoundary
Content-Disposition: form-data; name="profile_image"; filename="john.jpg"
Content-Type: image/jpeg

[BINARY IMAGE DATA]
------WebKitFormBoundary--
```

**Response:**
```json
{
  "id": 1,
  "username": "johndoe",
  "email": "john@example.com",
  "name": "John Doe",
  "profile_image": "/media/profiles/john.jpg"
}
```

---

### 2. Login

**Request:**
```http
POST /api/login/
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzEzMTk2ODAwLCJpYXQiOjE3MTA2MDQ4MDAsImp0aSI6IjEyMzQ1Njc4OTAiLCJ1c2VyX2lkIjoxfQ.abc123...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJ0b2tlbl90eXBlIjoicmVmcmVzaCIsImV4cCI6MTcxNTc4ODgwMCwiaWF0IjoxNzEwNjA0ODAwLCJqdGkiOiIwOTg3NjU0MzIxIiwidXNlcl9pZCI6MX0.xyz789..."
}
```

---

### 3. Upload Photo

**Request:**
```http
POST /api/upload-photo/
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
Content-Type: multipart/form-data

------WebKitFormBoundary
Content-Disposition: form-data; name="original_image"; filename="party.jpg"
Content-Type: image/jpeg

[BINARY IMAGE DATA]
------WebKitFormBoundary--
```

**Response:**
```json
{
  "id": 5,
  "uploaded_by": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "name": "John Doe"
  },
  "original_image": "/media/photos/original/party.jpg",
  "processed_image": "/media/photos/processed/blurred_party.jpg",
  "status": "pending",
  "matches": [
    {
      "id": 10,
      "matched_user": {
        "id": 2,
        "name": "Jane Smith",
        "email": "jane@example.com"
      },
      "decision": null
    }
  ],
  "created_at": "2026-02-15T18:30:00Z"
}
```

---

### 4. Get Alerts

**Request:**
```http
GET /api/alerts/
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```

**Response:**
```json
[
  {
    "id": 5,
    "uploaded_by": {
      "id": 1,
      "name": "John Doe"
    },
    "processed_image": "/media/photos/processed/blurred_party.jpg",
    "status": "pending",
    "matches": [
      {
        "id": 10,
        "matched_user": {
          "id": 2,
          "name": "Jane Smith"
        },
        "decision": null
      }
    ],
    "created_at": "2026-02-15T18:30:00Z"
  }
]
```

---

### 5. Approve Photo

**Request:**
```http
POST /api/photo/5/approve/
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```

**Response:**
```json
{
  "status": "approved"
}
```

**What happens:**
1. FaceMatch.decision set to "approved"
2. If all matches approved → Photo.status = "approved"
3. processed_image replaced with original_image
4. Face is now unblurred in feed!

---

## 🎯 Key Algorithms

### Face Recognition Algorithm (Simplified)

```
1. Face Detection (HOG or CNN):
   Input: Image (RGB pixel array)
   Output: Face bounding boxes [(x, y, w, h), ...]
   
2. Face Alignment:
   - Detect 68 facial landmarks (eyes, nose, mouth, etc.)
   - Rotate/scale face to standard pose
   
3. Face Encoding (Deep Learning):
   - Pass aligned face through neural network
   - Network outputs 128 numbers (encoding)
   - These numbers represent facial features
   
4. Face Comparison:
   - Calculate Euclidean distance between encodings
   - Distance = sqrt(sum((a - b)^2))
   - If distance < 0.6 → Same person
   - If distance < 0.5 → Very confident match
```

---

## 🔐 Security Flow

```
1. Password Storage:
   plaintext → Django's make_password() → PBKDF2 hash → Database
   
2. JWT Token:
   User data + secret → HMAC signing → Base64 encoding → Token
   
3. Authentication:
   Token → Decode → Verify signature → Extract user → Authorize
   
4. File Upload:
   File → Validate type → Generate unique name → Save to media/
```

---

## 💡 Summary

**FaceConsent works through 5 key components:**

1. **Face Encoding** - Converting faces to 128-d vectors
2. **Face Detection** - Finding faces in uploaded photos
3. **Face Matching** - Comparing vectors to identify people
4. **Face Blurring** - Protecting privacy with Gaussian blur
5. **Consent Management** - Approve/reject workflow

**The flow:**
```
Register → Store face encoding → Upload photo → Detect faces 
→ Match against database → Blur matches → Notify users 
→ Await approval → Unblur on consent ✅
```

---

**🎉 That's how FaceConsent works!**
