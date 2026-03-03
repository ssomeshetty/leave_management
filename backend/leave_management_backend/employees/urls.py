from django.urls import path
from .views import RegisterView, LoginView, UserView

urlpatterns = [
    # POST   /api/auth/register/  — Create a new user account
    path('register/', RegisterView.as_view(), name='auth-register'),

    # POST   /api/auth/login/     — Authenticate and receive a JWT token
    path('login/', LoginView.as_view(), name='auth-login'),

    # GET    /api/auth/me/        — Retrieve the currently authenticated user
    path('me/', UserView.as_view(), name='auth-me'),
]