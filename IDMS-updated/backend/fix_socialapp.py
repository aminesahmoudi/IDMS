import django
import os

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'idms.settings')
django.setup()

from allauth.socialaccount.models import SocialApp
from django.contrib.sites.models import Site
from django.conf import settings
from dotenv import load_dotenv

load_dotenv()

google_client_id = os.environ.get('GOOGLE_CLIENT_ID', '')
google_client_secret = os.environ.get('GOOGLE_CLIENT_SECRET', '')
if not google_client_id or not google_client_secret:
    print('Google credentials are missing. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your environment and rerun this script.')
    raise SystemExit(1)

site, _ = Site.objects.get_or_create(
    id=getattr(settings, 'SITE_ID', 1),
    defaults={'domain': 'localhost:8000', 'name': 'localhost'},
)
site.domain = 'localhost:8000'
site.name = 'localhost'
site.save()

print("All SocialApps before:")
for a in SocialApp.objects.all():
    print(f"  id={a.id} provider={a.provider!r} name={a.name!r} client_id={a.client_id[:20] if a.client_id else 'EMPTY'}")

existing = SocialApp.objects.filter(provider='google').first()
if existing:
    if existing.client_id != google_client_id or existing.secret != google_client_secret:
        existing.client_id = google_client_id
        existing.secret = google_client_secret
        existing.save(update_fields=['client_id', 'secret'])
        print(f"Updated existing SocialApp id={existing.id}")
    else:
        print(f"Existing SocialApp id={existing.id} already matches credentials")
    if site not in existing.sites.all():
        existing.sites.add(site)
        print(f"Attached site {site.domain} to SocialApp id={existing.id}")
    app = existing
else:
    app = SocialApp.objects.create(
        provider='google',
        name='Google',
        client_id=google_client_id,
        secret=google_client_secret,
    )
    app.sites.add(site)
    print(f"Created SocialApp id={app.id}")

print(f"  client_id : {app.client_id[:40]}")
print(f"  sites     : {list(app.sites.values_list('domain', flat=True))}")
print("Done.")
