import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from backend.api.routes.intake import router as intake_router
from backend.api.routes.investigation import router as investigation_router
from backend.api.routes.dashboard import router as dashboard_router
from backend.registry.bootstrap import register_agents, register_connectors

# Explicitly bootstrap registries
register_agents()
register_connectors()


app = FastAPI(
    title="Enterprise AI Incident Orchestrator",
    version="1.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(intake_router)
app.include_router(investigation_router)
app.include_router(dashboard_router)


frontend_dist = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")

if os.path.exists(frontend_dist):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="static")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            return {"error": "Not Found"}
        target = os.path.join(frontend_dist, full_path)
        if os.path.isfile(target):
            return FileResponse(target)
        return FileResponse(os.path.join(frontend_dist, "index.html"))
else:
    @app.get("/")
    def read_root():
        return {"message": "Enterprise AI Incident Orchestrator API is running"}

