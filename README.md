# FaceConsent MVP - Privacy-First Photo Sharing Platform

A consent-based face privacy photo sharing platform built with React and Django.

## 🎯 Features

- **Face Detection**: Automatic detection of faces in uploaded photos
- **Privacy Control**: Faces are blurred until the person approves
- **User Registration**: Register with face image for facial encoding
- **Photo Upload**: Upload photos that are automatically scanned for registered faces
- **Alert System**: Get notified when your face appears in photos
- **Approval Workflow**: Approve or reject photos containing your face

## 🛠 Tech Stack

### Backend
- Django 5.0
- Django REST Framework
- SimpleJWT (JWT Authentication)
- SQLite Database
- OpenCV (Image Processing)
- Pillow (Image Handling)
- face_recognition (Facial Recognition - optional)

### Frontend
- React 18
- Vite
- React Router
- Axios
- CSS3

## 📦 Installation

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

**Note**: `face_recognition` library requires `dlib` which can be difficult to install on Windows. If you encounter issues:
- Try installing via conda: `conda install -c conda-forge dlib`
- Or use pre-built wheels from unofficial sources
- The app will work without face_recognition but won't detect faces

3. Run migrations:
```bash
python manage.py migrate
```

4. Create a superuser (optional):
```bash
python manage.py createsuperuser
```

5. Start the backend server:
```bash
python manage.py runserver
```

Backend will run on `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## 🚀 Usage

1. **Register**: Create an account with a profile image containing your face
2. **Upload Photos**: Upload photos that will be scanned for registered faces
3. **View Feed**: Browse all photos (blurred faces appear if pending approval)
4. **Check Alerts**: View photos awaiting your approval
5. **Approve/Reject**: Decide whether to reveal or keep blurred your face in photos

## 📁 Project Structure

```
face-project/
├── backend/
│   ├── config/          # Django project settings
│   ├── core/            # Main app
│   │   ├── models.py    # User, Photo, FaceMatch models
│   │   ├── views.py     # API views
│   │   ├── serializers.py
│   │   ├── ml.py        # Face detection and blurring logic
│   │   └── urls.py
│   ├── media/           # Uploaded images
│   └── manage.py
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── contexts/     # Auth context
    │   ├── pages/        # Login, Register, Feed, Upload, Alerts
    │   ├── services/     # API service layer
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

## 🔑 API Endpoints

- `POST /api/register/` - Register new user
- `POST /api/login/` - Login and get JWT token
- `POST /api/upload-photo/` - Upload new photo
- `GET /api/feed/` - Get all photos
- `GET /api/alerts/` - Get photos awaiting approval
- `POST /api/photo/{id}/approve/` - Approve photo
- `POST /api/photo/{id}/reject/` - Reject photo

## ⚠️ Important Notes

- This is an **MVP proof-of-concept** for local development only
- Not production-ready (no optimization, cloud storage, or deployment setup)
- Face recognition requires `face_recognition` library which may be difficult to install
- JWT tokens are valid for 30 days in this MVP
- CORS is enabled for all origins (development only)

## 🔒 Security

- Passwords are hashed using Django's built-in authentication
- JWT tokens for API authentication
- Face encodings stored as JSON (not raw images)
- Custom User model with email as username field

## 📝 License

MIT License - This is a demonstration/educational project

## 🤝 Contributing

This is an MVP proof-of-concept. Feel free to fork and extend!

## 🐛 Known Issues

- `face_recognition` installation can be challenging on Windows
- No background processing (photos processed synchronously)
- No image optimization or compression
- Basic error handling

## 📞 Support

For issues or questions, please create an issue in the repository.
