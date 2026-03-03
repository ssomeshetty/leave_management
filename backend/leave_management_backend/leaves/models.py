from django.db import models
from employees.models import User


class Leave(models.Model):

    LEAVE_TYPE_CHOICES = [
        ('sick', 'Sick'),
        ('casual', 'Casual'),
        ('vacation', 'Vacation'),
    ]

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    emp_id = models.ForeignKey(User, on_delete=models.CASCADE) #renamed to employee for better naming convention
    leave_type = models.CharField(max_length=10, choices=LEAVE_TYPE_CHOICES)
    start_date = models.DateField()
    end_date = models.DateField()
    apply_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='pending'
    )
    approved_date = models.DateTimeField(null=True,blank=True)

    def __str__(self):
        return f"{self.emp_id} - {self.leave_type}"