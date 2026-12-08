from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from fastapi.responses import FileResponse
from routers.modules import router as modules_router
from routers.lessons import router as lessons_router
from routers.quizzes import router as quizzes_router

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app = FastAPI(
    title="Электронный обучающий модуль",
    description="Backend электронного обучающего модуля",
    version="0.1.0"
)

app.include_router(modules_router)
app.include_router(lessons_router)
app.include_router(quizzes_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5500"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount(
    "/assets",
    StaticFiles(directory=FRONTEND_DIR / "assets"),
    name="assets"
)

@app.get("/")
def read_index():
    return FileResponse(FRONTEND_DIR / "index.html")

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}
