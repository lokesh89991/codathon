from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db
from routes import auth, generate, question_sets

# Initialize database
init_db()

# Create FastAPI app
app = FastAPI(
    title="Interview Question Generator API",
    description="LLM-powered interview question generator and manager",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(generate.router)
app.include_router(question_sets.router)


@app.get("/")
def root():
    return {"message": "Interview Question Generator API", "status": "running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}

