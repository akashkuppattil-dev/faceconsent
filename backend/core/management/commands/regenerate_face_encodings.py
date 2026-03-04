from django.core.management.base import BaseCommand
from core.models import User
from core.ml import get_face_encoding_from_file
import os

class Command(BaseCommand):
    help = 'Regenerate face encodings for all users using DeepFace'

    def handle(self, *args, **options):
        users = User.objects.all()
        count = 0
        updated = 0
        
        self.stdout.write(f"Found {users.count()} users.")
        
        for user in users:
            count += 1
            username = user.username
            
            if not user.profile_image:
                self.stdout.write(self.style.WARNING(f"User {username} has no profile image. Skipping."))
                continue
                
            path = user.profile_image.path
            if not os.path.exists(path):
                self.stdout.write(self.style.ERROR(f"File not found for {username}: {path}. Skipping."))
                continue
                
            self.stdout.write(f"Processing {username}...")
            
            try:
                # Force regeneration
                encoding = get_face_encoding_from_file(path)
                
                if encoding:
                    user.set_encoding(encoding)
                    user.save()
                    updated += 1
                    self.stdout.write(self.style.SUCCESS(f"updated encoding for {username}"))
                else:
                    self.stdout.write(self.style.WARNING(f"NO FACE DETECTED for {username}"))
            except Exception as e:
                self.stdout.write(self.style.ERROR(f"Error processing {username}: {str(e)}"))
                
        self.stdout.write(self.style.SUCCESS(f"Complete. Processed {count} users. Updated {updated} encodings."))
