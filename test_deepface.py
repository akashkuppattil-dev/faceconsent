try:
    from deepface import DeepFace
    print("DeepFace imported successfully")
except ImportError as e:
    print(f"DeepFace import failed: {e}")
except Exception as e:
    print(f"An error occurred: {e}")
