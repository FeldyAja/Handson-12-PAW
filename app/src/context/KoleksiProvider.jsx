import { useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001'
const KONDISI = { baik: 'Baik', perbaikan: 'Perlu Perbaikan', rusak: 'Rusak' }

async function minta(path, opsi) {
  const res = await fetch(`${API}${path}`, opsi)
  if (!res.ok) {
    const { detail } = await res.json().catch(() => ({}))
    throw new Error(typeof detail === 'string' ? detail : `Permintaan gagal (HTTP ${res.status})`)
  }
  return res.status === 204 ? null : res.json()
}

function mintaSaran(namaAlat, signal) {
  return minta('/saran-kategori', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nama_alat: namaAlat }),
    signal,
  })
}

export function KoleksiProvider({ children }) {
  const [data, setData] = useState([])
  const [daftarKategori, setDaftarKategori] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const pengendali = new AbortController()
    const opsi = { signal: pengendali.signal }

    async function muat() {
      try {
        const [items, kategori] = await Promise.all([minta('/item', opsi), minta('/kategori', opsi)])
        if (pengendali.signal.aborted) return
        setData(items)
        setDaftarKategori(kategori)
      } catch (err) {
        if (!pengendali.signal.aborted) setError(err.message)
      } finally {
        if (!pengendali.signal.aborted) setLoading(false)
      }
    }
    muat()
    return () => pengendali.abort()
  }, [])

  async function simpan(dataBaru, id) {
    const mengubah = id != null
    const item = await minta(mengubah ? `/item/${id}` : '/item', {
      method: mengubah ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dataBaru),
    })
    setData((lama) => {
      if (!mengubah) return [...lama, item]
      return lama.map((i) => i.id === id ? item : i)
    })
  }

  async function hapus(id) {
    await minta(`/item/${id}`, { method: 'DELETE' })
    setData((lama) => lama.filter((item) => item.id !== id))
  }

  const items = data.map((item) => ({
    ...item,
    kategori: daftarKategori.find((k) => k.id === item.kategori_id)?.nama,
    kodeAlat: item.kode_alat,
    kondisiNilai: item.kondisi,
    kondisi: KONDISI[item.kondisi],
  }))

  return (
    <KoleksiContext.Provider value={{ items, daftarKategori, loading, error, simpan, hapus, mintaSaran }}>
      {children}
    </KoleksiContext.Provider>
  )
}
