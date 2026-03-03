"""
URL configuration for leave_management_backend project.
"""
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('employees.urls')),
    path('api/', include('leaves.urls')),
]
