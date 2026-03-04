# 🚀 Quick Start Guide - FaceConsent MVP

## Current Status: ✅ READY TO USE

Both servers are currently running:
- **Backend**: http://localhost:8000 (Django + DRF)
- **Frontend**: http://localhost:5173 (React + Vite)

## ⚡ How to Use

### 1. Open the Application
Visit: http://localhost:5173

### 2. Register a New Account
- Click "Register here"
- Fill in:
  - Name
  - Username
  - Email
  - Password
  - **Profile Image** (IMPORTANT: Upload a clear photo of your face)
- Click "Register"

### 3. You'll be auto-logged in and redirected to the Feed

### 4. Upload a Photo
- Click "Upload" in the navigation
- Select a photo
- Click "Upload Photo"
- The photo will be processed:
  - If registered faces are detected → They get blurred
  - If no faces are detected → Photo is approved immediately

### 5. Check Alerts
- Click "Alerts" in navigation
- You'll see photos where YOUR face was detected
- For each photo you can:
  - **Approve** → Your face gets unblurred
  - **Reject** → Your face stays blurred

### 6. View the Feed
- Click "Feed" to see all photos
- Photos show status badges:
  - 🟢 **Approved** → All faces approved (or no faces detected)
  - 🟠 **Pending** → Waiting for approval
  - 🔴 **Rejected** → Someone rejected approval

## 🎯 Testing the Full Workflow

### Test Scenario 1: Solo User
1. Register User A with profile image
2. Upload a photo containing User A's face
3. Check Alerts → You should see the photo
4. Approve it → Face gets unblurred in feed

### Test Scenario 2: Multiple Users
1. Register User A (e.g., Alice)
2. Register User B (e.g., Bob) - use different browser or incognito
3. User A uploads photo with both faces
4. Both users get alerts
5. When BOTH approve → Photo fully unblurred
6. If one rejects → Photo stays blurred

## 📝 Important Notes

⚠️ **Face Recognition Library**
- Currently, `face_recognition` is NOT installed (requires dlib)
- The app is running in **"No Face Detection" mode**
- All photos are approved immediately
- To enable face detection:
  ```bash
  # Try installing:
  pip install face-recognition
  
  # If that fails (common on Windows), try:
  conda install -c conda-forge dlib
  pip install face-recognition
  ```

## 🔐 Admin Panel (Optional)

Create a superuser to access Django admin:
```bash
cd backend
python manage.py createsuperuser
```

Then visit: http://localhost:8000/admin

## 📂 Where Files Are Stored

- **Database**: `backend/db.sqlite3`
- **Uploaded Images**: `backend/media/`
  - Original photos: `backend/media/photos/original/`
  - Processed photos: `backend/media/photos/processed/`
  - Profile images: `backend/media/profiles/`

## 🛑 How to Stop

Press `Ctrl+C` in both terminal windows to stop the servers.

## 🔄 How to Restart

### Backend:
```bash
cd backend
python manage.py runserver
```

### Frontend:
```bash
cd frontend
npm run dev
```

## 🐛 Troubleshooting

### Frontend can't connect to backend
- Ensure backend is running on port 8000
- Check `frontend/src/services/api.js` → `API_BASE_URL`

### Images not loading
- Check that MEDIA_URL is configured in Django settings
- Verify images exist in `backend/media/`

### Login fails
- Check browser console for errors
- Verify Django server is running
- Check that CORS is enabled

### Face detection not working
- This is expected if `face_recognition` is not installed
- Check terminal output for "WARNING: face_recognition not installed"
- To fix: Install dlib and face_recognition library

## 📊 Database Schema Reference

### User Model
- id, email, username, name
- password (hashed)
- profile_image
- face_encoding (JSON array)

### Photo Model
- id, uploaded_by (FK: User)
- original_image, processed_image
- status (pending/approved/rejected)
- created_at

### FaceMatch Model
- id, photo (FK: Photo)
- matched_user (FK: User)
- decision (approved/rejected/null)
- created_at

## 🎨 Features Implemented

✅ User Registration with Face Image
✅ JWT Authentication
✅ Photo Upload
✅ Photo Feed
✅ Alert System
✅ Approve/Reject Workflow
✅ Responsive UI
✅ Status Badges
✅ Beautiful Gradient Design

## 🚫 Features NOT Implemented (By Design - MVP)

❌ Blockchain
❌ Comments
❌ Likes
❌ Chat
❌ Cloud Storage
❌ Background Workers
❌ Email Notifications
❌ Password Reset
❌ Profile Editing
❌ Search
❌ Filtering

---

**Enjoy testing your FaceConsent MVP! 🎉**
