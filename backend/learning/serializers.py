from rest_framework import serializers

from .models import Course, Enrollment, Lesson


class LessonSerializer(serializers.ModelSerializer):
    completed = serializers.SerializerMethodField()

    class Meta:
        model = Lesson
        fields = ("id", "order", "title", "minutes", "content", "completed")

    def get_completed(self, lesson):
        return lesson.id in self.context.get("completed_ids", set())


class CourseSerializer(serializers.ModelSerializer):
    lesson_count = serializers.IntegerField(source="lessons.count", read_only=True)
    minutes = serializers.SerializerMethodField()
    enrolled = serializers.SerializerMethodField()
    progress = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = ("id", "slug", "title", "category", "level", "summary", "lesson_count", "minutes", "enrolled", "progress")

    def _enrollment(self, course) -> Enrollment | None:
        return self.context.get("enrollments", {}).get(course.id)

    def get_minutes(self, course):
        return sum(lesson.minutes for lesson in course.lessons.all())

    def get_enrolled(self, course):
        return self._enrollment(course) is not None

    def get_progress(self, course):
        enrollment = self._enrollment(course)
        return enrollment.progress if enrollment else 0


class CourseDetailSerializer(CourseSerializer):
    lessons = serializers.SerializerMethodField()

    class Meta(CourseSerializer.Meta):
        fields = CourseSerializer.Meta.fields + ("lessons",)

    def get_lessons(self, course):
        enrollment = self._enrollment(course)
        completed = set(enrollment.completed_lessons.values_list("id", flat=True)) if enrollment else set()
        return LessonSerializer(course.lessons.all(), many=True, context={"completed_ids": completed}).data
