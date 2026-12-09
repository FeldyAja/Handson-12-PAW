from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .database import get_db
from .inventaris import router as inventaris
from .models import Matkul
from .saran_kategori import router as saran_kategori


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(MatkulIn):
    model_config = ConfigDict(from_attributes=True)

    id: int


app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(inventaris)
app.include_router(saran_kategori)


@app.get("/matkul", response_model=list[MatkulOut])
def daftar(
    sks: int | None = None,
    batas: int = Query(8, ge=0),
    db: Session = Depends(get_db),
):
    query = select(Matkul).order_by(Matkul.id)
    if sks is not None:
        query = query.where(Matkul.sks == sks)
    return db.scalars(query.limit(batas)).all()


@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah(data: MatkulIn, db: Session = Depends(get_db)):
    matkul = Matkul(**data.model_dump())
    db.add(matkul)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        if db.scalar(select(Matkul.id).where(Matkul.kode == data.kode)) is not None:
            raise HTTPException(409, "Kode mata kuliah sudah ada")
        raise
    db.refresh(matkul)
    return matkul
