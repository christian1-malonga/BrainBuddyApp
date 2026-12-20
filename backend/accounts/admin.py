from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Student


@admin.register(Student)
class StudentAdmin(UserAdmin):
    ordering = ("email",)
    list_display = ("email", "first_name", "last_name", "faculty", "is_staff")
    search_fields = ("email", "first_name", "last_name", "student_number")
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Student", {"fields": ("first_name", "last_name", "student_number", "faculty", "year")}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = ((None, {"classes": ("wide",), "fields": ("email", "first_name", "last_name", "password1", "password2")}),)
