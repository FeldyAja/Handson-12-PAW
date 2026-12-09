# Skema Inventaris Laboratorium

Data inventaris dibagi jadi dua tabel, kategori dan item. Misalnya, kategori Perangkat IoT berisi Arduino Uno dan ESP32. semua alat masuk ke satu kategori.

~~~mermaid
erDiagram
    KATEGORI ||--o{ ITEM : berisi
    KATEGORI {
        int id PK
        varchar(80) nama UK
    }
    ITEM {
        int id PK
        int kategori_id FK
        text judul
        varchar(32) kode_alat UK
        int jumlah
        varchar(16) kondisi
    }
~~~

| Tabel | Kolom | Tipe | Aturan |
|---|---|---|---|
| kategori | id | INTEGER | Primary key, dibuat otomatis |
| kategori | nama | VARCHAR(80) | Wajib diisi dan tidak boleh sama dengan nama kategori lain |
| item | id | INTEGER | Primary key, dibuat otomatis |
| item | kategori_id | INTEGER | Wajib diisi. Ini foreign key ke kategori.id. Kategori yang masih dipakai tidak bisa dihapus |
| item | judul | TEXT | Wajib diisi dan tidak boleh kosong |
| item | kode_alat | VARCHAR(32) | Wajib diisi. Setiap alat punya kode yang berbeda |
| item | jumlah | INTEGER | Wajib diisi. Stok boleh 0, tapi tidak boleh negatif |
| item | kondisi | VARCHAR(16) | Wajib diisi dengan salah satu nilai: baik, perbaikan, atau rusak |

Kategori awalnya diambil dari website UTS, yaitu Perangkat IoT, Komputer, Kabel, dan Perlengkapan Pendukung. Di website, kondisi perbaikan tampil sebagai **Perlu Perbaikan**.
Saya menyusun ini dibantu oleh AI, tepatnya chatGPT 6.2 Sol.
