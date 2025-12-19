# Mini Interview Question Generator & Manager (LLM-Powered)

A full-stack application for generating interview questions using OpenAI LLM, built with React + Vite frontend and FastAPI backend.

## Features

✅ **Authentication** - Database-backed user registration and login with JWT  
✅ **AI Question Generation** - Generate 10 interview questions using OpenAI GPT  
✅ **Model Answers** - Auto-generated answers for each question  
✅ **Question Tagging** - Skills, topics, and difficulty tags  
✅ **Save & Manage** - Save question sets and view them later  
✅ **Search & Filter** - Search question sets by role, difficulty, question text, or tags  
✅ **CSV Export** - Export question sets as CSV files  

## Tech Stack

- **Frontend**: React + Vite, React Router, Axios
- **Backend**: FastAPI, SQLAlchemy, SQLite
- **Authentication**: JWT (python-jose)
- **LLM**: OpenAI GPT-3.5-turbo
- **Password Hashing**: bcrypt (passlib)

## Project Structure

```
.
├── backend/          # FastAPI backend
│   ├── models/      # Database models
│   ├── routes/      # API endpoints
│   ├── services/    # LLM service
│   ├── utils/       # Auth utilities
│   └── main.py      # FastAPI app
├── frontend/        # React frontend
│   ├── src/
│   │   ├── pages/   # Page components
│   │   ├── components/ # Reusable components
│   │   ├── services/ # API service
│   │   └── utils/   # Utilities
│   └── package.json
└── README.md
```

## Setup Instructions

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file in backend directory:
```
OPENAI_API_KEY=your_openai_api_key_here
```

5. Run the backend server:
```bash
uvicorn main:app --reload --port 8000
```

Backend API will be available at `http://localhost:8000`  
API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Frontend will be available at `http://localhost:5173`

## Usage Flow

1. **Register/Login** - Create an account or login
2. **Generate Questions** - Enter role and select difficulty level
3. **Review Questions** - View generated questions with answers and tags
4. **Save Question Set** - Save the generated questions
5. **View Saved Sets** - Browse and search your saved question sets
6. **Export** - Export question sets as CSV

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token

### Question Generation
- `POST /generate` - Generate questions using LLM (requires auth)

### Question Sets
- `POST /question-sets` - Save a question set (requires auth)
- `GET /question-sets` - List user's question sets (requires auth)
- `GET /question-sets/{id}` - Get specific question set (requires auth)
- `GET /question-sets/search?q=...` - Search question sets (requires auth)
- `GET /question-sets/{id}/export/csv` - Export as CSV (requires auth)

## Development Notes

- Backend runs on port 8000
- Frontend runs on port 5173
- CORS is configured for localhost:5173
- Database is SQLite (created automatically)
- JWT tokens expire after 30 minutes

## Evaluation Highlights

- ✅ LLM integration with structured JSON prompts
- ✅ Database-backed authentication
- ✅ Clean code structure and separation of concerns
- ✅ Proper error handling
- ✅ Search functionality across multiple fields
- ✅ CSV export implementation

## Time Constraints & Trade-offs

- CSV export chosen over PDF for simplicity
- SQLite used instead of PostgreSQL for zero setup
- Minimal UI styling focused on functionality
- Basic error handling sufficient for demo

## Future Improvements (Given More Time)

- PDF export option
- Better UI/UX polish
- Role templates/presets
- Question analytics
- Pagination for large lists
- Question editing capabilities

