
# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Leave
from .serializers import LeaveSerializer
from leaves.authentication import JWTAuth
from rest_framework import generics 
class ApplyLeaveView(APIView):
    authentication_classes = [JWTAuth]
    permission_classes = [IsAuthenticated]
    def post(self,request):
        if request.user.is_superuser:
            return Response({"detail":"Admins cannot apply for leaves."},status=400)
        serializer = LeaveSerializer(data = request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(emp_id=request.user)
        return Response(serializer.data)
class ViewLeaveView(generics.ListAPIView):
    authentication_classes = [JWTAuth]
    permission_classes = [IsAuthenticated]
    serializer_class = LeaveSerializer

    def get_queryset(self):
        if self.request.user.is_superuser:
            return Leave.objects.all().order_by('-apply_date')
        else:
            return Leave.objects.filter(emp_id=self.request.user).order_by('-apply_date')
