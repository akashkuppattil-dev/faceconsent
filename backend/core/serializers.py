from rest_framework import serializers
from .models import User, Photo, FaceMatch, Alert

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'name', 'profile_image', 'date_joined']
        read_only_fields = ['id', 'date_joined']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    class Meta:
        model = User
        fields = ['email', 'username', 'name', 'password', 'profile_image']

    def create(self, validated_data):
        extra_fields = {
            'name': validated_data['name'],
            'profile_image': validated_data.get('profile_image')
        }
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            **extra_fields
        )
        return user

class FaceMatchSerializer(serializers.ModelSerializer):
    matched_user = UserSerializer(read_only=True)
    face_coordinates = serializers.SerializerMethodField()
    
    class Meta:
        model = FaceMatch
        fields = ['id', 'photo', 'matched_user', 'decision', 'face_coordinates', 'created_at']
    
    def get_face_coordinates(self, obj):
        return obj.get_coordinates()

class PhotoSerializer(serializers.ModelSerializer):
    uploaded_by = UserSerializer(read_only=True)
    matches = FaceMatchSerializer(many=True, read_only=True)
    
    class Meta:
        model = Photo
        fields = [
            'id', 'uploaded_by', 'original_image', 'processed_image', 
            'status', 'total_faces_detected', 'matched_faces_count',
            'matches', 'created_at'
        ]
        read_only_fields = [
            'id', 'uploaded_by', 'status', 'processed_image', 
            'total_faces_detected', 'matched_faces_count', 'matches', 'created_at'
        ]

class AlertSerializer(serializers.ModelSerializer):
    photo = PhotoSerializer(read_only=True)
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Alert
        fields = ['id', 'user', 'photo', 'message', 'is_read', 'created_at']

class DashboardSerializer(serializers.Serializer):
    """Serializer for dashboard statistics"""
    name = serializers.CharField()
    email = serializers.EmailField()
    profile_image = serializers.ImageField()
    account_id = serializers.IntegerField()
    member_since = serializers.DateTimeField()
    total_posts = serializers.IntegerField()
    pending_approvals = serializers.IntegerField()
    total_alerts = serializers.IntegerField()
    unread_alerts = serializers.IntegerField()
