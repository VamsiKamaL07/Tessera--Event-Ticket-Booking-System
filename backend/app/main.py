from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import auth as auth_routes
from app.api.routes import bookings as booking_routes
from app.api.routes import events as event_routes
from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers

settings = get_settings()


def create_app() -> FastAPI:
    app = FastAPI(
        title="TESSERA API",
        version=settings.APP_VERSION,
        description="Event Ticket Booking System REST API built with FastAPI and PostgreSQL.",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(app)

    app.include_router(auth_routes.router)
    app.include_router(event_routes.router)
    app.include_router(booking_routes.router)

    @app.get("/", tags=["Health"])
    def root() -> dict[str, str]:
        return {
            "service": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "status": "ok",
            "docs": "/docs",
            "health": "/health",
        }

    @app.get("/health", tags=["Health"])
    def health_check() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
