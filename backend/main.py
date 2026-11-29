from database.connection import Base, engine
import models

from fastapi import FastAPI

from routes.schools import router as schools_router
from routes.students import router as students_router
from routes.assessment import router as assessment_router
from routes.questions import router as questions_router
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="Thinker API",
    description="Backend API for the AI-Based Course Recommendation System",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "Welcome to Thinker API!",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


app.include_router(schools_router)
app.include_router(students_router)
app.include_router(assessment_router)
app.include_router(questions_router)