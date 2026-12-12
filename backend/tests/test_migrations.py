from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, inspect


def test_alembic_upgrade_and_downgrade_schema(tmp_path: Path):
    db_file = tmp_path / "alembic_verify.db"
    alembic_cfg = Config("alembic.ini")
    alembic_cfg.set_main_option("sqlalchemy.url", f"sqlite:///{db_file.as_posix()}")

    command.upgrade(alembic_cfg, "head")

    engine = create_engine(f"sqlite:///{db_file.as_posix()}")
    inspector = inspect(engine)
    tables = set(inspector.get_table_names())
    assert {"users", "events", "bookings", "alembic_version"}.issubset(tables)
    engine.dispose()

    command.downgrade(alembic_cfg, "base")

    engine_after = create_engine(f"sqlite:///{db_file.as_posix()}")
    tables_after = set(inspect(engine_after).get_table_names())
    assert "users" not in tables_after
    assert "events" not in tables_after
    assert "bookings" not in tables_after
    engine_after.dispose()
