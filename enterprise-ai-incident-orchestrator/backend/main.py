from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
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


@app.get("/")
def read_root():
    return {"message": "Enterprise AI Incident Orchestrator API is running"}
