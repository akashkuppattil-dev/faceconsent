from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Photo, FaceMatch

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'name', 'username', 'is_staff', 'is_active']
    list_filter = ['is_staff', 'is_active']
    search_fields = ['email', 'name', 'username']
    ordering = ['email']
    
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal info', {'fields': ('name', 'username', 'profile_image', 'face_encoding')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Important dates', {'fields': ('last_login', 'date_joined')}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'name', 'username', 'password1', 'password2', 'profile_image'),
        }),
    )

@admin.register(Photo)
class PhotoAdmin(admin.ModelAdmin):
    list_display = ['id', 'uploaded_by', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['uploaded_by__email', 'uploaded_by__name']
    readonly_fields = ['created_at']
    
    fieldsets = (
        (None, {'fields': ('uploaded_by', 'status')}),
        ('Images', {'fields': ('original_image', 'processed_image')}),
        ('Metadata', {'fields': ('created_at',)}),
    )

@admin.register(FaceMatch)
class FaceMatchAdmin(admin.ModelAdmin):
    list_display = ['id', 'photo', 'matched_user', 'decision', 'created_at']
    list_filter = ['decision', 'created_at']
    search_fields = ['matched_user__email', 'matched_user__name']
    readonly_fields = ['created_at']
    
    fieldsets = (
        (None, {'fields': ('photo', 'matched_user', 'decision')}),
        ('Metadata', {'fields': ('created_at',)}),
    )
