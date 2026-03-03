from rest_framework import generics
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.permissions import IsAuthenticated
from .models import Leave
from .serializers import LeaveSerializer
from .authentication import JWTAuth
from .permissions import IsAdminUserCustom


class AdminLeaveListView(generics.ListAPIView):
    authentication_classes = [JWTAuth]
    permission_classes = [IsAuthenticated, IsAdminUserCustom]
    serializer_class = LeaveSerializer
    queryset = Leave.objects.select_related('emp_id').all().order_by('-apply_date')
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['emp_id', 'status']


class AdminLeaveDetailUpdateView(generics.RetrieveUpdateAPIView):
    authentication_classes = [JWTAuth]
    permission_classes = [IsAuthenticated, IsAdminUserCustom]
    serializer_class = LeaveSerializer
    queryset = Leave.objects.select_related('emp_id').all()