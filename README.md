# Leave Management System

A full-stack **Leave Management System** built with Django REST Framework (backend) and Next.js (frontend).

---

## 🗂️ Project Structure

```
leave_management/
├── backend/
│   └── leave_management_backend/   # Django REST API
└── leave_frontend/
    └── leave-frontend/             # Next.js 14 frontend
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.12+
- Node.js 18+
- npm / yarn

---

### Backend Setup (Django)

```bash
cd backend/leave_management_backend

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env and fill in SECRET_KEY and other values

# Apply migrations
python manage.py migrate

# Create a superuser (admin)
python manage.py createsuperuser

# Start the development server
python manage.py runserver
```

Backend runs at `http://localhost:8000`

---

### Frontend Setup (Next.js)

```bash
cd leave_frontend/leave-frontend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env and fill in NEXTAUTH_SECRET and NEXTAUTH_URL

# Start the development server
npm run dev
```

Frontend runs at `http://localhost:3000`

---

## ⚙️ Environment Variables

### Backend (`backend/leave_management_backend/.env`)

| Variable | Description |
|---|---|
| `SECRET_KEY` | Django secret key (generate a strong random one) |
| `DEBUG` | `True` for development, `False` for production |
| `ALLOWED_HOSTS` | Comma-separated list of allowed hosts |
| `CORS_ALLOWED_ORIGINS` | Comma-separated list of allowed CORS origins |

### Frontend (`leave_frontend/leave-frontend/.env`)

| Variable | Description |
|---|---|
| `NEXTAUTH_SECRET` | Secret key for NextAuth.js session signing |
| `NEXTAUTH_URL` | Base URL of the Next.js app |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Django 6, Django REST Framework, SimpleJWT |
| Frontend | Next.js 14, TypeScript, TailwindCSS, ShadcnUI |
| Auth | JWT (backend) + NextAuth.js (frontend) |
| Database | SQLite (development) |

---

## 📄 License

MIT
