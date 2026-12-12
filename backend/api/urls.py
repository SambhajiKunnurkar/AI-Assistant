from django.urls import path
from .views import health_check, register_user, login_user, get_current_user

urlpatterns = [
    path("health", health_check, name="health-check"),
    path("register", register_user, name="register"),
    path("login", login_user, name="login"),
    path("me", get_current_user, name="current-user"),
]