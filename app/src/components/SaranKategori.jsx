import { useEffect, useRef, useState } from 'react'

export default function SaranKategori({ namaAlat, mintaSaran, pilihKategori }) {
  const [memuat, setMemuat] = useState(false)
  const [saran, setSaran] = useState(null)
  const [pesan, setPesan] = useState('')
  const [galat, setGalat] = useState('')
  const pengendali = useRef(null)

  useEffect(() => () => pengendali.current?.abort(), [])

  async function cariSaran() {
    if (pengendali.current) return
    const permintaan = new AbortController()
    pengendali.current = permintaan
    setMemuat(true)
    setSaran(null)
    setPesan('')
    setGalat('')
    try {
      const hasil = await mintaSaran(namaAlat, permintaan.signal)
      if (permintaan.signal.aborted) return
      if (hasil.kategori_id === null) {
        setPesan('Kategori belum bisa disarankan. Silakan pilih secara manual.')
      } else {
        setSaran(hasil)
      }
    } catch (err) {
      if (permintaan.signal.aborted) {
        setPesan('Permintaan dibatalkan.')
      } else {
        setGalat(err instanceof TypeError ? 'Tidak bisa terhubung ke server.' : err.message)
      }
    } finally {
      pengendali.current = null
      setMemuat(false)
    }
  }

  return (
    <div className="saran-kategori">
      <button type="button" onClick={cariSaran} disabled={memuat || namaAlat.length < 2 || namaAlat.length > 120}>
        Minta Saran AI
      </button>
      {memuat && (
        <>
          <button type="button" onClick={() => pengendali.current?.abort()}>Batal</button>
          <p role="status">AI sedang mencari kategori...</p>
        </>
      )}
      {pesan && <p role="status">{pesan}</p>}
      {galat && <p role="alert">{galat} Kamu tetap bisa memilih kategori sendiri.</p>}
      {saran && (
        <p>
          <strong>Saran AI:</strong> {saran.kategori}{' '}
          <button type="button" onClick={() => pilihKategori(saran.kategori_id)}>Pakai Saran</button>
        </p>
      )}
    </div>
  )
}
