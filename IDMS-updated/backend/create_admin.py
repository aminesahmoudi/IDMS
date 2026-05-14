import os
from pathlib import Path
BASE_DIR = Path(__file__).resolve().parent
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'idms.settings')
import django
django.setup()
from django.contrib.auth import get_user_model

User = get_user_model()
username = 'admin'
email = 'admin@idms.local'
password = 'Admin123!'

existing = User.objects.filter(username=username).first() or User.objects.filter(email__iexact=email).first()
if existing:
    print('Admin user already exists:')
    print(' username=', existing.username)
    print(' email=', existing.email)
    print(' is_superuser=', existing.is_superuser)
    print(' is_staff=', existing.is_staff)
else:
    user = User.objects.create_superuser(username=username, email=email, password=password)
    print('Created admin user:')
    print(' username=', user.username)
    print(' email=', user.email)
    print(' password=', password)
