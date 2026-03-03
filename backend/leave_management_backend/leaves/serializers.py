from rest_framework import serializers
from .models import Leave
from django.utils import timezone



class LeaveSerializer(serializers.ModelSerializer):
    class Meta:
        model = Leave
        fields = [
            'id',
            'emp_id',
            'leave_type',
            'start_date',
            'end_date',
            'status',
            'approved_date',
        ]
        read_only_fields = ['status', 'approved_date', 'emp_id']

    def validate(self, data):
        today = timezone.now().date()
        start_date = data.get('start_date')
        end_date = data.get('end_date')

        # Only validate if the field exists
        if start_date and start_date < today:
            raise serializers.ValidationError({"start_date":"Start date cannot be in the past"})
        if start_date and end_date and end_date < start_date:
            raise serializers.ValidationError({"end_date":"End date cannot be before start date"})
        if start_date and end_date:
            days = (end_date - start_date).days + 1
            if days > 4:
                raise serializers.ValidationError({"non_field_errors": "You cannot take more than 4 leaves."})
        return data
class AdminLeaveSerializer(serializers.ModelSerializer):
    emp_email = serializers.EmailField(source='emp_id.email', read_only=True)

    class Meta:
        model = Leave
        fields = [
            'id',
            'emp_id',
            'emp_email',
            'leave_type',
            'start_date',
            'end_date',
            'apply_date',
            'status',
            'approved_date',
        ]
        read_only_fields = ['emp_id', 'emp_email', 'approved_date']

    def update(self, instance, validated_data):
        new_status = validated_data.get('status', instance.status)

        if new_status in ['approved', 'rejected'] and new_status != instance.status:
            instance.status = new_status

            if new_status == 'approved':
                instance.approved_date = timezone.now()
            else:
                instance.approved_date = None

        instance.save()
        return instance