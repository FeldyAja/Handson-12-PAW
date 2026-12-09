INSERT INTO mahasiswa (nim, nama)
VALUES ('124140083', 'Feldy')
ON CONFLICT (nim) DO NOTHING
RETURNING nim, nama;

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, mk.id, 3
FROM mahasiswa m
CROSS JOIN matkul mk
WHERE m.nim = '124140083'
  AND mk.kode IN ('IF25-22014', 'IF25-22017', 'IF25-21012')
ON CONFLICT (mahasiswa_id, matkul_id, semester) DO NOTHING
RETURNING mahasiswa_id, matkul_id, semester;

SELECT m.nim, m.nama, mk.kode, mk.nama AS mata_kuliah, mk.sks, k.semester
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;

SELECT m.nim, m.nama, SUM(mk.sks) AS total_sks
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
WHERE k.semester = 3
GROUP BY m.nim, m.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC, m.nim;
