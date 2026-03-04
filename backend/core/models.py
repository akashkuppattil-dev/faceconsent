from django.db import models
from django.contrib.auth.models import AbstractUser
import json

class User(AbstractUser):
    name = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    # Storing the 128-d encoding as a JSON list of floats
    face_encoding = models.TextField(blank=True, null=True, default="[]")
    profile_image = models.ImageField(upload_to='profiles/', blank=True, null=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'name']

    def set_encoding(self, encoding_array):
        # encoding_array should be a list or numpy array
        if hasattr(encoding_array, 'tolist'):
            encoding_array = encoding_array.tolist()
        self.face_encoding = json.dumps(encoding_array)
    
    def get_encoding(self):
        try:
            return json.loads(self.face_encoding)
        except:
            return []

class Photo(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('approved', 'Approved'),
    )

    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='uploaded_photos')
    original_image = models.ImageField(upload_to='photos/original/')
    processed_image = models.ImageField(upload_to='photos/processed/', blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    total_faces_detected = models.IntegerField(default=0)
    matched_faces_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Photo {self.id} by {self.uploaded_by.email}"

class FaceMatch(models.Model):
    DECISION_CHOICES = (
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    )

    photo = models.ForeignKey(Photo, on_delete=models.CASCADE, related_name='matches')
    matched_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='face_matches')
    decision = models.CharField(max_length=20, choices=DECISION_CHOICES, blank=True, null=True)
    # Store face coordinates as JSON: {"top": 100, "right": 200, "bottom": 300, "left": 50}
    face_coordinates = models.TextField(blank=True, null=True, default="{}")
    created_at = models.DateTimeField(auto_now_add=True)

    def set_coordinates(self, top, right, bottom, left):
        coords = {"top": int(top), "right": int(right), "bottom": int(bottom), "left": int(left)}
        self.face_coordinates = json.dumps(coords)
    
    def get_coordinates(self):
        try:
            return json.loads(self.face_coordinates)
        except:
            return {}

    def __str__(self):
        return f"Match: {self.matched_user.name} in Photo {self.photo.id}"

class Alert(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='alerts')
    photo = models.ForeignKey(Photo, on_delete=models.CASCADE, related_name='photo_alerts')
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Alert for {self.user.name} - Photo {self.photo.id}"
