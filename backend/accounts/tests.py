from django.core.management import call_command
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

PASSWORD = "Campus-pass-2026"


@override_settings(GEMINI_API_KEY="")  # tests never call the network
class BrainBuddyTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_demo", verbosity=0)

    def setUp(self):
        self.client = APIClient()
        response = self.client.post("/api/auth/register/", {
            "email": "Ada@Example.com", "first_name": "Ada", "last_name": "Lovelace", "password": PASSWORD,
        }, format="json")
        self.assertEqual(response.status_code, 201)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")

    def test_register_login_profile(self):
        anonymous = APIClient()
        duplicate = {"email": "ada@example.com", "first_name": "A", "last_name": "B", "password": PASSWORD}
        self.assertEqual(anonymous.post("/api/auth/register/", duplicate, format="json").status_code, 400)
        weak = {"email": "x@example.com", "first_name": "X", "last_name": "Y", "password": "123"}
        self.assertEqual(anonymous.post("/api/auth/register/", weak, format="json").status_code, 400)
        login = anonymous.post("/api/auth/login/", {"email": "ADA@example.com", "password": PASSWORD}, format="json")
        self.assertEqual(login.status_code, 200)
        self.assertEqual(login.data["user"]["first_name"], "Ada")
        self.assertEqual(anonymous.get("/api/auth/me/").status_code, 401)
        self.assertEqual(self.client.patch("/api/auth/me/", {"faculty": "Engineering"}, format="json").data["faculty"], "Engineering")

    def test_password_change(self):
        wrong = {"current_password": "wrong", "new_password": "Another-pass-2026"}
        self.assertEqual(self.client.post("/api/auth/password/", wrong, format="json").status_code, 400)
        right = {"current_password": PASSWORD, "new_password": "Another-pass-2026"}
        self.assertEqual(self.client.post("/api/auth/password/", right, format="json").status_code, 200)

    def test_bus_routes_and_buildings(self):
        routes = self.client.get("/api/campus/bus-routes/").data
        self.assertEqual(len(routes), 10)
        first = next(r for r in routes if r["name"].endswith("1") and "Gönyeli" not in r["name"])
        self.assertIn("07:15", first["schedule"]["weekday"])
        self.assertEqual(first["stops"][0], "YDÜ Campus Main Stop")
        self.assertEqual(self.client.get("/api/campus/buildings/?q=library").data[0]["name"], "Grand Library")
        self.assertEqual(self.client.get("/api/campus/next-departures/").status_code, 200)

    def test_courses_enrol_and_progress(self):
        self.assertEqual(len(self.client.get("/api/learning/courses/").data), 3)
        detail = self.client.get("/api/learning/courses/ai-foundations/").data
        first = detail["lessons"][0]["id"]
        self.assertEqual(self.client.post(f"/api/learning/lessons/{first}/complete/").data["progress"], 33)
        detail = self.client.get("/api/learning/courses/ai-foundations/").data
        self.assertTrue(detail["enrolled"] and detail["lessons"][0]["completed"])

    def test_assistant_uses_campus_data(self):
        reply = self.client.post("/api/assistant/", {"message": "Where is the library?"}, format="json").data
        self.assertEqual(reply["source"], "campus-data")
        self.assertIn("Grand Library", reply["reply"])
        reply = self.client.post("/api/assistant/", {"message": "Which course should I start?"}, format="json").data
        self.assertIn("AI Foundations", reply["reply"])
        self.assertEqual(self.client.post("/api/assistant/", {"message": " "}, format="json").status_code, 400)
