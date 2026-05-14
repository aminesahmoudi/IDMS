from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from auth_app import views as auth_app_views

urlpatterns = [
    path('admin/',    admin.site.urls),
    path('api/',      include('api.urls')),
    path('auth/',     include('auth_app.urls')),
    path('accounts/google/login/', auth_app_views.google_provider_login),
    path('accounts/', include('allauth.urls')),   # Google OAuth dance
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
