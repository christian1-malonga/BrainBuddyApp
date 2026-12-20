from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/campus/", include("campus.urls")),
    path("api/learning/", include("learning.urls")),
    path("api/assistant/", include("assistant.urls")),
]
