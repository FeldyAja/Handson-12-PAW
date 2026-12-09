from alembic import context

from app import models
from app.database import engine


metadata = models.Base.metadata


def tabel_model(nama, jenis, induk):
    return jenis != "table" or nama in metadata.tables


if context.is_offline_mode():
    context.configure(url=engine.url, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()
else:
    with engine.connect() as koneksi:
        context.configure(
            connection=koneksi, target_metadata=metadata, include_name=tabel_model
        )
        with context.begin_transaction():
            context.run_migrations()
