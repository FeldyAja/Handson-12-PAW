from sqlalchemy import CheckConstraint, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


class Matkul(Base):
    __tablename__ = "matkul"
    __table_args__ = (CheckConstraint("sks BETWEEN 1 AND 6"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    kode: Mapped[str] = mapped_column(String(12), unique=True)
    nama: Mapped[str] = mapped_column(Text)
    sks: Mapped[int]
    deskripsi: Mapped[str | None] = mapped_column(Text)


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(80), unique=True)


class Item(Base):
    __tablename__ = "item"
    __table_args__ = (
        CheckConstraint("trim(judul) <> ''", name="item_judul_check"),
        CheckConstraint("trim(kode_alat) <> ''", name="item_kode_alat_check"),
        CheckConstraint("jumlah >= 0", name="item_jumlah_check"),
        CheckConstraint("kondisi IN ('baik', 'perbaikan', 'rusak')", name="item_kondisi_check"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    kategori_id: Mapped[int] = mapped_column(ForeignKey("kategori.id", ondelete="RESTRICT"))
    judul: Mapped[str] = mapped_column(Text)
    kode_alat: Mapped[str] = mapped_column(String(32), unique=True)
    jumlah: Mapped[int]
    kondisi: Mapped[str] = mapped_column(String(16))
