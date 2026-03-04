from django.urls import path
from .views import (
    RegisterView, UploadPhotoView, FeedView, 
    AlertsView, ApprovePhotoView, RejectPhotoView, DashboardView,
    UserPhotosView, DeletePhotoView
)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', TokenObtainPairView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
    path('upload/', UploadPhotoView.as_view(), name='upload_photo'),
    path('feed/', FeedView.as_view(), name='feed'),
    path('alerts/', AlertsView.as_view(), name='alerts'),
    path('photo/<int:pk>/approve/', ApprovePhotoView.as_view(), name='approve_photo'),
    path('photo/<int:pk>/reject/', RejectPhotoView.as_view(), name='reject_photo'),
    path('my-photos/', UserPhotosView.as_view(), name='my_photos'),
    path('photo/<int:pk>/delete/', DeletePhotoView.as_view(), name='delete_photo'),
]
