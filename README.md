# DocuSage — AI Research Assistant (Django + React + RAG)

A full-stack **AI Research Assistant** built with **Django 5**, **Django REST Framework**, **PostgreSQL**, **LangChain**, **Hugging Face Embeddings**, **FAISS**, **Google Gemini API**, **EasyOCR**, **React (Vite + Tailwind CSS + Framer Motion)**, and **Docker**.

Upload PDF documents or scanned images, extract text automatically, index semantic embeddings per user, and ask grounded research questions with structured citations, confidence scores, and executive summaries.

---

## Key Features

- **JWT Authentication:** Custom email-based `User` model powered by `djangorestframework-simplejwt` (`POST /register`, `POST /login`, `GET /me`).
- **Multi-Format Document Ingestion:** Upload `.pdf`, `.png`, `.jpg`, and `.jpeg` files (`POST /documents/upload`). Extracts native PDF text via `pdfplumber` and scanned image text via `EasyOCR`.
- **Page-Aware Chunking & FAISS Vector Store:** Splits extracted text into overlapping chunks (`1000` characters, `200` overlap) with page metadata, generates embeddings via `sentence-transformers/all-MiniLM-L6-v2`, and isolates FAISS vector indexes per user.
- **Grounded RAG Q&A (`POST /chat`):** Retrieves the most relevant document chunks and generates structured JSON responses (`answer`, `summary`, `confidence`, `source_pages`, `keywords`, `sources`) using Google Gemini.
- **Structured Document Summarization (`POST /summary`):** Generates an executive summary, detailed multi-paragraph overview, key takeaways, and domain keywords for any uploaded document.
- **Persistent Chat History (`GET /chat/history`):** Stores all user Q&A interactions in PostgreSQL with timestamps.
- **Modern Responsive UI:** Botanical Sage & Warm Alabaster light theme, Deep Forest Obsidian dark mode, live document search, and Framer Motion transitions.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python 3.11, Django 5.1, Django REST Framework, SimpleJWT, Gunicorn |
| **AI & Vector Search** | LangChain, Google Gemini API (`gemini-3.5-flash-lite`), Hugging Face (`all-MiniLM-L6-v2`), FAISS, EasyOCR, pdfplumber |
| **Database** | PostgreSQL (Neon Cloud) |
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, Axios, React Hook Form, React Hot Toast, Lucide Icons |
| **DevOps** | Docker, Docker Compose, Nginx |

---

## Project Architecture

```text
AI-Assidtant/
├── backend/
│   ├── api/
│   │   ├── services/
│   │   │   ├── document_processor.py   # pdfplumber + EasyOCR + RecursiveCharacterTextSplitter
│   │   │   ├── vector_store.py         # Hugging Face embeddings + per-user FAISS index
│   │   │   ├── rag_pipeline.py         # LangChain retriever + Gemini structured JSON output
│   │   │   └── summary_service.py      # Structured executive document summarization
│   │   ├── models.py                   # Custom User, Document, and ChatHistory models
│   │   ├── serializers.py              # DRF request/response validation
│   │   ├── views.py                    # REST API endpoints
│   │   └── urls.py                     # API routing
│   ├── config/
│   │   ├── settings.py                 # PostgreSQL, JWT, CORS, Media & AI config
│   │   └── urls.py
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/axiosClient.js          # Axios instance with JWT interceptor
│   │   ├── components/                 # Navbar, ProtectedRoute
│   │   ├── context/                    # AuthContext, ThemeContext
│   │   └── pages/                      # Login, Register, Dashboard, Upload, Chat, History, Profile
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env.example
├── docker-compose.yml
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Verify API & PostgreSQL database health |
| `POST` | `/register` | Public | Register a new user and return JWT tokens |
| `POST` | `/login` | Public | Authenticate user and return JWT tokens |
| `GET` | `/me` | Bearer | Get current authenticated user profile |
| `POST` | `/documents/upload` | Bearer | Upload PDF/image, run OCR, chunk & index in FAISS |
| `GET` | `/documents?search=` | Bearer | List or search user's uploaded documents |
| `DELETE` | `/documents/{id}` | Bearer | Delete document file, DB record & FAISS vectors |
| `POST` | `/chat` | Bearer | Ask a RAG question across all or one specific document |
| `GET` | `/chat/history` | Bearer | Retrieve saved Q&A history from PostgreSQL |
| `POST` | `/summary` | Bearer | Generate structured executive summary for a document |

---

## Local Development Setup

### 1. Clone the Repository
```bash
git clone [https://github.com/SambhajiKunnurkar/AI-Assistant.git](https://github.com/SambhajiKunnurkar/AI-Assistant.git)
cd AI-Assistant
```

### 2. Backend Setup (Django)
```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate
# Mac/Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

Update `backend/.env` with your credentials:
```env
SECRET_KEY="your-django-secret-key"
DEBUG="True"
ALLOWED_HOSTS="localhost,127.0.0.1"
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
CORS_ALLOWED_ORIGINS="http://localhost:5173,[http://127.0.0.1:5173](http://127.0.0.1:5173)"
GEMINI_API_KEY="your-gemini-api-key"
GEMINI_MODEL="gemini-3.5-flash-lite"
EMBEDDING_MODEL="sentence-transformers/all-MiniLM-L6-v2"
```

Run migrations and start the Django server:
```bash
python manage.py migrate
python manage.py runserver
```

### 3. Frontend Setup (React)
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Visit `http://localhost:5173` in your browser.

---

## Running with Docker Compose

Build and start both the Django backend and React/Nginx frontend containers:

```bash
docker compose up --build
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:8000`