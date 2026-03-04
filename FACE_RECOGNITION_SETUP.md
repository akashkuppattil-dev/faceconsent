# Installing Face Recognition Library (Optional)

The `face_recognition` library is the core component that enables facial detection and matching. However, it can be challenging to install on Windows.

## ⚠️ Current Status

The app is currently running **WITHOUT** face recognition. This means:
- Photos are uploaded successfully
- No face detection occurs
- All photos are auto-approved
- The consent workflow is bypassed

## 🎯 To Enable Full Face Recognition

### Option 1: Using Conda (Recommended for Windows)

```bash
# Install Anaconda or Miniconda first
# Then run:

conda create -n faceconsent python=3.9
conda activate faceconsent
conda install -c conda-forge dlib
pip install face-recognition
pip install -r backend/requirements.txt
```

### Option 2: Pre-built Wheels (Windows)

1. Download pre-built dlib wheel from:
   https://github.com/z-mahmud22/Dlib_Windows_Python3.x

2. Install it:
```bash
pip install dlib-19.24.0-cp39-cp39-win_amd64.whl
pip install face-recognition
```

### Option 3: Build from Source (Advanced)

**Requirements:**
- Visual Studio 2019 or later with C++ tools
- CMake

```bash
# Install CMake
pip install cmake

# Install dlib from source
pip install dlib

# Install face_recognition
pip install face-recognition
```

## ✅ Verify Installation

After installation, restart the Django server and check for:

**Before:**
```
WARNING: face_recognition not installed. Install it for face features.
```

**After (success):**
No warning message should appear.

## 🧪 Test Face Recognition

1. Register with a clear profile photo showing your face
2. Upload a photo containing your face
3. Check the terminal output for face detection logs
4. Check Alerts - you should see the photo
5. The uploaded photo should show your face blurred

## 🔍 How It Works

When face_recognition is installed:

1. **Registration:**
   - User uploads profile image
   - `face_recognition.face_encodings()` extracts 128-d encoding
   - Encoding stored as JSON in database

2. **Photo Upload:**
   - `face_recognition.face_locations()` detects all faces
   - `face_recognition.face_encodings()` gets encodings for each face
   - `face_recognition.compare_faces()` matches against database
   - Matched faces are blurred using PIL `GaussianBlur`

3. **Approval:**
   - User approves → Original image replaces processed image
   - User rejects → Blurred image remains

## 📊 Performance Note

Face recognition is CPU-intensive. For production:
- Use background workers (Celery)
- Consider GPU acceleration
- Use vector databases for faster matching
- Implement caching

## 🆘 Troubleshooting

### "Microsoft Visual C++ 14.0 is required"
- Install Visual Studio Build Tools
- Or use conda/pre-built wheels

### "CMake required"
```bash
pip install cmake
```

### Import error after installation
- Restart Python/Django server
- Verify installation: `pip show face-recognition`

### Face not detected
- Ensure image has clear, front-facing face
- Check image quality and lighting
- Try different photos

## 🔄 Alternative: Use OpenCV Only

If face_recognition proves too difficult:

```python
# In ml.py, replace face_recognition with OpenCV's Haar Cascades
import cv2

# Load pre-trained face detector
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

# Detect faces
faces = face_cascade.detectMultiScale(gray_image, 1.1, 4)
```

Note: This is less accurate but easier to install.

## 📚 References

- face_recognition: https://github.com/ageitgey/face_recognition
- dlib: http://dlib.net/
- OpenCV: https://opencv.org/

---

**The app works fine without face_recognition for demonstration purposes!**
