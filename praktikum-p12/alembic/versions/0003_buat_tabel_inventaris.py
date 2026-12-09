from alembic import op
import sqlalchemy as sa


revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade():
    kategori = op.create_table(
        "kategori",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("nama", sa.String(80), nullable=False, unique=True),
    )
    item = op.create_table(
        "item",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("kategori_id", sa.Integer(), sa.ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("judul", sa.Text(), nullable=False),
        sa.Column("kode_alat", sa.String(32), nullable=False, unique=True),
        sa.Column("jumlah", sa.Integer(), nullable=False),
        sa.Column("kondisi", sa.String(16), nullable=False),
        sa.CheckConstraint("trim(judul) <> ''", name="item_judul_check"),
        sa.CheckConstraint("trim(kode_alat) <> ''", name="item_kode_alat_check"),
        sa.CheckConstraint("jumlah >= 0", name="item_jumlah_check"),
        sa.CheckConstraint("kondisi IN ('baik', 'perbaikan', 'rusak')", name="item_kondisi_check"),
    )
    op.bulk_insert(kategori, [
        {"nama": "Perangkat IoT"},
        {"nama": "Komputer"},
        {"nama": "Kabel"},
        {"nama": "Perlengkapan Pendukung"},
    ])
    data = [
        (1, "Arduino Uno", "IOT-001", 18, "baik"),
        (1, "ESP32", "IOT-002", 19, "baik"),
        (1, "Raspberry Pi", "IOT-003", 20, "baik"),
        (2, "PC", "KPT-001", 40, "baik"),
        (2, "Monitor", "KPT-002", 40, "baik"),
        (2, "Keyboard", "KPT-003", 40, "baik"),
        (3, "Kabel UTP Crossover", "KBL-001", 80, "baik"),
        (3, "Kabel UTP Straight Through", "KBL-002", 80, "baik"),
        (4, "Meja", "PP-001", 45, "perbaikan"),
        (4, "Kursi", "PP-002", 45, "rusak"),
    ]
    op.bulk_insert(item, [
        {"kategori_id": kategori_id, "judul": judul, "kode_alat": kode, "jumlah": jumlah, "kondisi": kondisi}
        for kategori_id, judul, kode, jumlah, kondisi in data
    ])


def downgrade():
    op.drop_table("item")
    op.drop_table("kategori")
