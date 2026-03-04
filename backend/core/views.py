from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from .models import User, Photo, FaceMatch, Alert
from .serializers import RegisterSerializer, UserSerializer, PhotoSerializer, AlertSerializer, DashboardSerializer
from .ml import get_face_encoding_from_file, process_photo_upload, unblur_approved_faces
from rest_framework_simplejwt.views import TokenObtainPairView
from django.db.models import Q
from django.shortcuts import get_object_or_404
import os

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

    def perform_create(self, serializer):
        user = serializer.save()
        if user.profile_image:
            try:
                # Detect and store face encoding
                encoding = get_face_encoding_from_file(user.profile_image.path)
                if encoding:
                    user.set_encoding(encoding)
                    user.save()
            except Exception as e:
                # Handle registration errors (e.g. no face detected)
                user.delete()
                raise serializers.ValidationError({"profile_image": str(e)})

class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        data = {
            "name": user.name,
            "email": user.email,
            "profile_image": user.profile_image,
            "account_id": user.id,
            "member_since": user.date_joined,
            "total_posts": Photo.objects.filter(uploaded_by=user).count(),
            "pending_approvals": Photo.objects.filter(uploaded_by=user, status='pending').count(),
            "total_alerts": Alert.objects.filter(user=user).count(),
            "unread_alerts": Alert.objects.filter(user=user, is_read=False).count(),
        }
        serializer = DashboardSerializer(data, context={'request': request})
        # Check if serialization is valid just in case, though it's internal data
        return Response(serializer.data)

class UploadPhotoView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, *args, **kwargs):
        serializer = PhotoSerializer(data=request.data)
        if serializer.is_valid():
            photo = serializer.save(uploaded_by=request.user)
            # Process multi-face detection and selective blurring
            process_photo_upload(photo)
            return Response(PhotoSerializer(photo).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class FeedView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PhotoSerializer
    
    def get_queryset(self):
        # Only show approved photos or photos pending approval (which show blurred faces)
        return Photo.objects.all().order_by('-created_at')

class AlertsView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AlertSerializer

    def get_queryset(self):
        return Alert.objects.filter(user=self.request.user, is_read=False)

class ApprovePhotoView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        photo = get_object_or_404(Photo, pk=pk)
        matches = FaceMatch.objects.filter(photo=photo, matched_user=request.user, decision__isnull=True)
        
        if not matches.exists():
            return Response({"error": "No pending match found."}, status=status.HTTP_404_NOT_FOUND)
        
        # Approve all matches for this user on this photo
        matches.update(decision='approved')
        
        # Mark alert as read
        Alert.objects.filter(user=request.user, photo=photo).update(is_read=True)
        
        # Process unblurring if everyone has decided
        unblur_approved_faces(photo)
            
        return Response({"status": "approved"}, status=status.HTTP_200_OK)

class RejectPhotoView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        photo = get_object_or_404(Photo, pk=pk)
        matches = FaceMatch.objects.filter(photo=photo, matched_user=request.user, decision__isnull=True)
        
        if not matches.exists():
            return Response({"error": "No pending match found."}, status=status.HTTP_404_NOT_FOUND)
            
        # Reject all matches for this user on this photo
        matches.update(decision='rejected')

        # Mark alert as read
        Alert.objects.filter(user=request.user, photo=photo).update(is_read=True)
        
        # Process unblurring (this will keep rejected faces blurred but publish others)
        unblur_approved_faces(photo)
        
        return Response({"status": "rejected"}, status=status.HTTP_200_OK)

class UserPhotosView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PhotoSerializer

    def get_queryset(self):
        return Photo.objects.filter(uploaded_by=self.request.user).order_by('-created_at')

class DeletePhotoView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        photo = get_object_or_404(Photo, pk=pk, uploaded_by=request.user)
        photo.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
