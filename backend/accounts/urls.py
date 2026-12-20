from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import LoginView, PasswordChangeView, ProfileView, RegisterView

urlpatterns = [
    path("register/", RegisterView.as_view()),
    path("login/", LoginView.as_view()),
    path("refresh/", TokenRefreshView.as_view()),
    path("me/", ProfileView.as_view()),
    path("password/", PasswordChangeView.as_view()),
]
