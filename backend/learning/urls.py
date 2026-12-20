from django.urls import path

from .views import CompleteLesson, CourseDetail, CourseList, Enroll

urlpatterns = [
    path("courses/", CourseList.as_view()),
    path("courses/<slug:slug>/", CourseDetail.as_view()),
    path("courses/<slug:slug>/enroll/", Enroll.as_view()),
    path("lessons/<int:lesson_id>/complete/", CompleteLesson.as_view()),
]
