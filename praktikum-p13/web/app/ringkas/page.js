"use client";

import { useEffect, useRef, useState } from "react";

const api = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8002";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [hasil, setHasil] = useState(null);
  const [memuat, setMemuat] = useState(false);
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");
  const pengendali = useRef(null);

  useEffect(() => () => pengendali.current?.abort(), []);

  async function kirim(event) {
    event.preventDefault();
    if (pengendali.current) return;

    const isi = teks.trim();
    setPesan("");
    if (isi.length < 50) {
      setGalat("Isi pengumuman minimal 50 karakter.");
      return;
    }

    const permintaan = new AbortController();
    pengendali.current = permintaan;
    setMemuat(true);
    setHasil(null);
    setGalat("");
    try {
      const respons = await fetch(`${api}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks: isi }),
        signal: permintaan.signal,
      });
      if (respons.status === 502) {
        setGalat("Layanan AI gagal memberi ringkasan. Coba lagi.");
        return;
      }
      if (!respons.ok) {
        setGalat(`Ringkasan gagal dibuat (HTTP ${respons.status}).`);
        return;
      }
      setHasil(await respons.json());
    } catch (error) {
      if (error.name === "AbortError") {
        setPesan("Permintaan dibatalkan.");
      } else {
        setGalat("Tidak bisa terhubung ke server. Coba lagi.");
      }
    } finally {
      pengendali.current = null;
      setMemuat(false);
    }
  }

  return (
    <main style={{ maxWidth: 640, margin: "auto" }}>
      <h1>Ringkas pengumuman</h1>
      <form onSubmit={kirim}>
        <label htmlFor="teks">Isi pengumuman</label>
        <textarea
          id="teks" rows={6} maxLength={4300} value={teks}
          onChange={(event) => setTeks(event.target.value)}
          style={{ display: "block", width: "100%", margin: "8px 0" }}
        />
        <button type="submit" disabled={memuat}>Ringkas</button>
        {" "}
        {memuat && (
          <button type="button" onClick={() => pengendali.current?.abort()}>
            Batal
          </button>
        )}
      </form>
      {memuat && <p role="status">Sedang meringkas. Tunggu beberapa detik hingga sekitar satu menit.</p>}
      {pesan && <p role="status">{pesan}</p>}
      {galat && <p role="alert">{galat}</p>}
      {hasil && (
        <section>
          <h2>Dibuat AI</h2>
          <label htmlFor="kategori">Kategori </label>
          <select
            id="kategori" value={hasil.kategori}
            onChange={(event) => setHasil({ ...hasil, kategori: event.target.value })}
          >
            {["akademik", "kegiatan", "beasiswa", "lainnya"].map((kategori) => (
              <option key={kategori}>{kategori}</option>
            ))}
          </select>
          <ol>
            {hasil.poin.map((poin, i) => (
              <li key={i}>
                <textarea
                  aria-label={`Poin ${i + 1}`} rows={2} value={poin}
                  style={{ width: "100%" }}
                  onChange={(event) => setHasil({
                    ...hasil,
                    poin: hasil.poin.map((isi, j) => j === i ? event.target.value : isi),
                  })}
                />
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}
