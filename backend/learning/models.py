from django.conf import settings
from django.db import models


class Course(models.Model):
    LEVELS = [("beginner", "Beginner"), ("intermediate", "Intermediate"), ("advanced", "Advanced")]
    slug = models.SlugField(unique=True)
    title = models.CharField(max_length=150)
    category = models.CharField(max_length=60)
    level = models.CharField(max_length=20, choices=LEVELS, default="beginner")
    summary = models.TextField()

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return self.title


class Lesson(models.Model):
    course = models.ForeignKey(Course, related_name="lessons", on_delete=models.CASCADE)
    order = models.PositiveSmallIntegerField()
    title = models.CharField(max_length=150)
    minutes = models.PositiveSmallIntegerField(default=10)
    content = models.TextField(help_text="Markdown")

    class Meta:
        ordering = ["course", "order"]
        unique_together = [("course", "order")]

    def __str__(self):
        return f"{self.course} · {self.title}"


class Enrollment(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="enrollments", on_delete=models.CASCADE)
    course = models.ForeignKey(Course, related_name="enrollments", on_delete=models.CASCADE)
    completed_lessons = models.ManyToManyField(Lesson, blank=True)
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("student", "course")]

    @property
    def progress(self) -> int:
        total = self.course.lessons.count()
        return round(100 * self.completed_lessons.count() / total) if total else 0
