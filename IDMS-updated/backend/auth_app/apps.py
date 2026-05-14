import logging

from django.apps import AppConfig
from django.conf import settings

logger = logging.getLogger(__name__)


class AuthAppConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'auth_app'
    verbose_name = 'Authentication'

    def ready(self):
        try:
            from django.contrib.sites.models import Site
            from allauth.socialaccount.models import SocialApp
            from django.db import ProgrammingError, OperationalError

            site, _ = Site.objects.get_or_create(
                id=settings.SITE_ID,
                defaults={'domain': 'localhost:8000', 'name': 'localhost'},
            )
            site.domain = site.domain or 'localhost:8000'
            site.name = site.name or 'localhost'
            site.save()

            google_client_id = settings.GOOGLE_CLIENT_ID
            google_client_secret = settings.GOOGLE_CLIENT_SECRET
            app = SocialApp.objects.filter(provider='google').first()

            if not google_client_id or not google_client_secret:
                if app and not app.client_id and not app.secret:
                    app.delete()
                    logger.warning('Deleted empty Google SocialApp because credentials are not configured.')
                return

            if app is None:
                app = SocialApp.objects.create(
                    provider='google',
                    name='Google',
                    client_id=google_client_id,
                    secret=google_client_secret,
                )
                app.sites.add(site)
            else:
                updated = False
                if app.client_id != google_client_id:
                    app.client_id = google_client_id
                    updated = True
                if app.secret != google_client_secret:
                    app.secret = google_client_secret
                    updated = True
                if updated:
                    app.save()
                if site not in app.sites.all():
                    app.sites.add(site)
        except (ProgrammingError, OperationalError):
            logger.debug('Unable to auto-create SocialApp yet (migrations may not be ready).')
        except Exception as exc:
            logger.warning('Google SocialApp auto-setup skipped: %s', exc)
