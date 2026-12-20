<div align="center">

# 🧠 BrainBuddy

**A smart campus companion for university students — live bus timetables, campus places, short courses with progress tracking, and an assistant that answers from real campus data.**

![Django](https://img.shields.io/badge/Django-5-092E20?logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/REST-JWT-red)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-optional-8E75B2?logo=googlegemini&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

<img src="docs/transport.jpg" alt="Bus timetable page" width="820">

</div>

---

## Features

| | |
|---|---|
| 🔐 **Accounts** | Sign up / sign in with email, JWT access + refresh tokens with silent renewal, profile and password change. |
| 🚌 **Transportation** | 10 campus bus routes with stops, weekday / Saturday / Sunday timetables, and the next departure highlighted. |
| 📍 **Campus places** | Searchable directory of faculties and services with opening hours, on an OpenStreetMap map (no API key needed). |
| 🎓 **E-learning** | Courses written in Markdown, lessons marked as done, progress saved per student. |
| ✨ **Assistant** | Answers “When is the next bus?”, “Where is the library?”, “Which course should I start?” **from the database**. With a Gemini key, the model phrases the answer — but only from those facts, so it never invents a bus time. |
| 🛠️ **Admin** | Everything (routes, stops, departures, buildings, courses, lessons) is editable in the Django admin. |

<p align="center">
  <img src="docs/course.jpg" alt="Course page with progress" width="49%">
  <img src="docs/assistant.jpg" alt="Assistant answering from campus data" width="49%">
</p>

## Architecture

```
frontend/  React 19 + TypeScript + Tailwind 4 (Vite)  ──/api──►  backend/  Django 5 + DRF
                                                                   ├── accounts   Student model (email login), JWT auth
                                                                   ├── campus     buildings, bus routes, stops, departures
                                                                   ├── learning   courses, lessons, enrolments, progress
                                                                   └── assistant  facts from the DB → template or Gemini
```

The Vite dev server proxies `/api` to Django, so no CORS setup is needed during development.

## Getting started

**Backend**

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # macOS / Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env              # optional: add GEMINI_API_KEY
python manage.py migrate
python manage.py seed_demo        # bus timetable, sample places, starter courses
python manage.py createsuperuser  # for /admin
python manage.py runserver        # → http://127.0.0.1:8000
```

**Frontend**

```bash
cd frontend
npm install
npm run dev                       # → http://localhost:5173
```

## API

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register/` · `/api/auth/login/` | Returns `access`, `refresh` and the student profile |
| `POST` | `/api/auth/refresh/` | New access token |
| `GET` `PATCH` | `/api/auth/me/` | Profile |
| `POST` | `/api/auth/password/` | Change password |
| `GET` | `/api/campus/bus-routes/` | Routes with stops and timetables |
| `GET` | `/api/campus/next-departures/` | Today's upcoming departures |
| `GET` | `/api/campus/buildings/?q=&category=` | Places |
| `GET` | `/api/learning/courses/` · `/api/learning/courses/<slug>/` | Courses (with the student's progress) |
| `POST` `DELETE` | `/api/learning/lessons/<id>/complete/` | Mark a lesson done / not done |
| `POST` | `/api/assistant/` | `{ "message": "..." }` → `{ reply, source }` |

## Tests

```bash
cd backend && python manage.py test      # auth, timetables, places, progress, assistant
cd frontend && npm run build             # strict type-check + production build
```

## Notes

- The bus timetable reflects the Near East University shuttle routes; the places list is **sample data** — adapt it in the admin.
- Secrets are read from environment variables only (`backend/.env`, never committed).

## Author

**Christian Malonga** — [@christian1-malonga](https://github.com/christian1-malonga) · [MIT License](LICENSE)
