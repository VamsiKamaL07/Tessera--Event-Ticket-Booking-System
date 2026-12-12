from app.core.config import Settings, normalize_postgres_url


def test_normalize_postgres_urls_for_psycopg3():
    assert (
        normalize_postgres_url("postgres://user:pass@host.neon.tech/db?sslmode=require")
        == "postgresql+psycopg://user:pass@host.neon.tech/db?sslmode=require"
    )
    assert (
        normalize_postgres_url("postgresql://user:pass@dpg-123/tessera")
        == "postgresql+psycopg://user:pass@dpg-123/tessera"
    )
    assert (
        normalize_postgres_url("postgresql+psycopg://user:pass@localhost:5432/tessera")
        == "postgresql+psycopg://user:pass@localhost:5432/tessera"
    )


def test_settings_cors_origins_parses_multiple_origins():
    cfg = Settings(FRONTEND_ORIGIN="https://tessera.vercel.app/, http://localhost:5173 ")
    assert cfg.cors_origins == ["https://tessera.vercel.app", "http://localhost:5173"]


def test_health_endpoint_returns_ok_without_exposing_secrets(client):
    root_res = client.get("/")
    assert root_res.status_code == 200
    assert root_res.json()["docs"] == "/docs"

    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}
