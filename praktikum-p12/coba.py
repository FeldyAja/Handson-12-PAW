from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul


kode = "IF25-29991"

with Session(engine) as db:
    if db.scalar(select(Matkul.id).where(Matkul.kode == kode)) is None:
        print(f"Menambahkan {kode}")
        db.add(Matkul(kode=kode, nama="Praktikum PostgreSQL", sks=3))
        db.commit()
    else:
        print(f"{kode} sudah ada")

with Session(engine) as db:
    query = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    for matkul in db.scalars(query):
        print(f"{matkul.kode} | {matkul.nama} | {matkul.sks} SKS")
