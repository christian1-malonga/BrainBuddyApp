from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Course, Enrollment, Lesson
from .serializers import CourseDetailSerializer, CourseSerializer


def enrollment_map(user):
    return {e.course_id: e for e in Enrollment.objects.filter(student=user).prefetch_related("completed_lessons")}


class CourseList(generics.ListAPIView):
    serializer_class = CourseSerializer
    queryset = Course.objects.prefetch_related("lessons")
    pagination_class = None

    def get_serializer_context(self):
        return {**super().get_serializer_context(), "enrollments": enrollment_map(self.request.user)}


class CourseDetail(generics.RetrieveAPIView):
    serializer_class = CourseDetailSerializer
    queryset = Course.objects.prefetch_related("lessons")
    lookup_field = "slug"

    def get_serializer_context(self):
        return {**super().get_serializer_context(), "enrollments": enrollment_map(self.request.user)}


class Enroll(APIView):
    def post(self, request, slug):
        course = get_object_or_404(Course, slug=slug)
        _, created = Enrollment.objects.get_or_create(student=request.user, course=course)
        return Response({"enrolled": True}, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    def delete(self, request, slug):
        Enrollment.objects.filter(student=request.user, course__slug=slug).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CompleteLesson(APIView):
    """Mark a lesson done (POST) or not done (DELETE).  Enrolls the student if needed."""

    def post(self, request, lesson_id):
        lesson = get_object_or_404(Lesson, pk=lesson_id)
        enrollment, _ = Enrollment.objects.get_or_create(student=request.user, course=lesson.course)
        enrollment.completed_lessons.add(lesson)
        return Response({"progress": enrollment.progress})

    def delete(self, request, lesson_id):
        lesson = get_object_or_404(Lesson, pk=lesson_id)
        enrollment = get_object_or_404(Enrollment, student=request.user, course=lesson.course)
        enrollment.completed_lessons.remove(lesson)
        return Response({"progress": enrollment.progress})
