import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
User = get_user_model()

if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser(
        username='admin',
        email='admin@realestate.ke',
        password='admin123',
        first_name='Admin',
        last_name='User',
        phone_number='+254712345678'
    )
    print("✓ Superuser 'admin' created successfully!")
    print("  Username: admin")
    print("  Password: admin123")
else:
    print("✓ Superuser 'admin' already exists")
