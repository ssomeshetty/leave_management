from django.urls import path
from .views import ApplyLeaveView, ViewLeaveView
from .admin_view import AdminLeaveListView, AdminLeaveDetailUpdateView

urlpatterns = [
    # ---------- Employee endpoints ----------
    # GET    /api/leaves/       — List the authenticated employee's leaves
    # POST   /api/leaves/       — Submit (apply for) a new leave
    path('leaves/', ViewLeaveView.as_view(), name='leave-list'),
    path('leaves/apply/', ApplyLeaveView.as_view(), name='leave-apply'),

    # ---------- Admin endpoints ----------
    # GET    /api/admin/leaves/         — List all employees' leave requests
    path('admin/leaves/', AdminLeaveListView.as_view(), name='admin-leave-list'),

    # GET    /api/admin/leaves/<id>/    — Retrieve a specific leave request
    # PATCH  /api/admin/leaves/<id>/    — Approve or reject a leave request
    path('admin/leaves/<int:pk>/', AdminLeaveDetailUpdateView.as_view(), name='admin-leave-detail'),
]