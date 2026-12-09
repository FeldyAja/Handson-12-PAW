from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .database import get_db
from .models import Item, Kategori


router = APIRouter(tags=["Inventaris"])
Sesi = Annotated[Session, Depends(get_db)]


class KategoriOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nama: str


class ItemIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    kategori_id: int = Field(gt=0)
    judul: str = Field(min_length=1)
    kode_alat: str = Field(min_length=1, max_length=32)
    jumlah: int = Field(ge=0)
    kondisi: Literal["baik", "perbaikan", "rusak"]


class ItemOut(ItemIn):
    model_config = ConfigDict(from_attributes=True)

    id: int


def cari_item(id: int, db: Session):
    item = db.get(Item, id)
    if item is None:
        raise HTTPException(404, "Item tidak ditemukan")
    return item


def simpan_item(item: Item, data: ItemIn, db: Session):
    if db.get(Kategori, data.kategori_id) is None:
        raise HTTPException(404, "Kategori tidak ditemukan")
    id_lama = item.id
    for kolom, nilai in data.model_dump().items():
        setattr(item, kolom, nilai)
    db.add(item)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        kode_sama = select(Item.id).where(Item.kode_alat == data.kode_alat, Item.id != id_lama)
        if db.scalar(kode_sama) is not None:
            raise HTTPException(409, "Kode alat sudah ada")
        raise
    db.refresh(item)
    return item


@router.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: Sesi):
    return db.scalars(select(Kategori).order_by(Kategori.id)).all()


@router.get("/item", response_model=list[ItemOut])
def daftar_item(db: Sesi):
    return db.scalars(select(Item).order_by(Item.id)).all()


@router.post("/item", response_model=ItemOut, status_code=201)
def tambah_item(data: ItemIn, db: Sesi):
    return simpan_item(Item(), data, db)


@router.put("/item/{id}", response_model=ItemOut)
def ubah_item(id: int, data: ItemIn, db: Sesi):
    return simpan_item(cari_item(id, db), data, db)


@router.delete("/item/{id}", status_code=204)
def hapus_item(id: int, db: Sesi):
    db.delete(cari_item(id, db))
    db.commit()
    return Response(status_code=204)
