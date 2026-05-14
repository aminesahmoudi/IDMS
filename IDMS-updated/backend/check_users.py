import os, sys
from pathlib import Path
BASE_DIR = Path(__file__).resolve().parent
sys.path.append(str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'idms.settings')
import django
django.setup()
from django.contrib.auth.models import User
print('superusers=', list(User.objects.filter(is_superuser=True).values('username','email')))
print('staff=', list(User.objects.filter(is_staff=True).values('username','email')))
print('total=', User.objects.count())
