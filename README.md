<div align="center">

# BrainBuddy

**Campus companion platform for university students: live shuttle timetables, a campus directory, self-paced courses with progress tracking and a grounded AI assistant.**

[![Django](https://img.shields.io/badge/Django-5-092E20?style=flat-square&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![Django REST Framework](https://img.shields.io/badge/DRF-JWT-A30000?style=flat-square)](https://www.django-rest-framework.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Gemini](https://img.shields.io/badge/Gemini-optional-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)](#grounded-assistant)
[![License](https://img.shields.io/badge/license-MIT-0A66C2?style=flat-square)](LICENSE)

[Overview](#overview) · [Features](#features) · [Grounded assistant](#grounded-assistant) · [Architecture](#architecture) · [Quick start](#quick-start) · [API](#api-reference)

<img src="docs/transport.jpg" alt="Shuttle timetable with the next departure highlighted" width="820">

</div>

---

## Overview

New students spend their first weeks asking the same questions: when the next shuttle leaves, where a faculty is,
which introductory course to take. BrainBuddy answers them in one place, from data the university can maintain
itself in an administration panel.

Its assistant is **grounded**: it retrieves facts from the database first and only then phrases an answer, so it
cannot invent a bus time or a building that does not exist.

## Features

| Module | Capabilities |
|---|---|
| Accounts | Email sign-up and sign-in, JWT access and refresh tokens with silent renewal, profile and password management |
| Transportation | 10 shuttle routes with stops, weekday, Saturday and Sunday timetables, and the next departure highlighted |
| Campus places | Searchable directory of faculties and services with opening hours, on an OpenStreetMap map (no API key) |
| E-learning | Courses authored in Markdown, lessons marked as completed, progress stored per student |
| Assistant | Natural-language questions answered from campus data |
| Administration | Routes, stops, departures, buildings, courses and lessons editable in the Django admin |

<p align="center">
  <img src="docs/course.jpg" alt="Course page with lesson progress" width="49%">
  <img src="docs/assistant.jpg" alt="Assistant answering from campus data" width="49%">
</p>

## Grounded assistant

```mermaid
flowchart LR
    Q[Student question] --> I[Intent detection<br/>transport, places, learning]
    I --> F[Fact retrieval<br/>Django ORM queries]
    F --> K{Gemini key<br/>configured?}
    K -- yes --> G[Gemini phrases the answer<br/>from the retrieved facts only]
    K -- no --> T[Template answer]
    G -- error --> T
    G --> R[Reply and source label]
    T --> R
```

| Property | Implementation |
|---|---|
| Grounding | The model receives only the facts retrieved for the question and is instructed not to add any |
| Graceful degradation | Without a key, or on any provider error, a template answer is built from the same facts |
| Transparency | Every reply carries its `source` (`gemini` or `campus-data`) |
| Examples | "When is the next bus?", "Where is the library?", "Which course should I start?" |

## Architecture

```mermaid
flowchart TB
    subgraph FE["Frontend (React 19, TypeScript, Tailwind 4, Vite)"]
        UI[Pages: transport, places,<br/>courses, assistant, profile]
    end
    subgraph BE["Backend (Django 5, Django REST Framework)"]
        AC[accounts<br/>Student model, JWT]
        CA[campus<br/>buildings, routes, stops, departures]
        LE[learning<br/>courses, lessons, progress]
        AS[assistant<br/>retrieval and phrasing]
    end
    UI -->|/api, proxied by Vite in development| AC & CA & LE & AS
    AS --> CA & LE
    AC & CA & LE --> DB[(Database)]
    AS -.optional.-> GM[Google Gemini API]
```

| Concern | Choice |
|---|---|
| Authentication | Simple JWT: 30-minute access tokens, 7-day refresh tokens with rotation |
| Maps | OpenStreetMap tiles, no key and no billing |
| Development | Vite proxies `/api` to Django, so no CORS configuration is required |
| Secrets | Read from environment variables only; never committed |

## Quick start

### Backend (http://127.0.0.1:8000)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # optional: GEMINI_API_KEY
python manage.py migrate
python manage.py seed_demo         # shuttle timetable, sample places, starter courses
python manage.py createsuperuser   # access to /admin
python manage.py runserver
```

### Frontend (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

## API reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register/` · `/api/auth/login/` | Returns `access`, `refresh` and the student profile |
| `POST` | `/api/auth/refresh/` | Issues a new access token |
| `GET` `PATCH` | `/api/auth/me/` | Student profile |
| `POST` | `/api/auth/password/` | Password change |
| `GET` | `/api/campus/bus-routes/` | Routes with stops and timetables |
| `GET` | `/api/campus/next-departures/` | Upcoming departures today |
| `GET` | `/api/campus/buildings/?q=&category=` | Campus places |
| `GET` | `/api/learning/courses/` · `/api/learning/courses/<slug>/` | Courses with the student's progress |
| `POST` `DELETE` | `/api/learning/lessons/<id>/complete/` | Mark a lesson as completed or not |
| `POST` | `/api/assistant/` | `{ "message": "..." }` returns `{ reply, source }` |

## Testing

```bash
cd backend && python manage.py test    # authentication, timetables, places, progress, assistant
cd frontend && npm run build           # strict type-check and production build
```

## Project structure

```
BrainBuddyApp/
├── backend/
│   ├── accounts/          Student model and JWT authentication
│   ├── campus/            Buildings, routes, stops, departures
│   ├── learning/          Courses, lessons, progress
│   ├── assistant/         Grounded assistant (brain.py)
│   └── manage.py
├── frontend/
│   └── src/               React application
└── docs/                  Screenshots
```

## Data notice

The shuttle timetable reflects the Near East University routes. The campus places list is sample data and can be
adapted in the administration panel.

## Roadmap

- [ ] Real-time shuttle positions
- [ ] Push notifications before a selected departure
- [ ] Course quizzes with automatic grading
- [ ] Multilingual interface (English, Turkish, French)

## License

Released under the [MIT License](LICENSE).

## Author

**Christian Malonga** — AI Engineer · [GitHub](https://github.com/christian1-malonga)
