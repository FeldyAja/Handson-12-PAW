import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import SaranKategori from '../components/SaranKategori.jsx'
import './Tambah.css'

export default function Tambah() {
  const { id } = useParams()
  const { items, daftarKategori, loading, error, simpan } = useKoleksi()
  const item = items.find((i) => String(i.id) === id)

  if (loading) return <p>Memuat data...</p>
  if (error) return <p role="alert">Gagal memuat: {error}</p>
  if (id && !item) return <p>Alat tidak ditemukan. <Link to="/koleksi">Kembali ke koleksi</Link></p>
  if (daftarKategori.length === 0) return <p>Belum ada kategori.</p>

  return <FormItem key={id ?? 'baru'} item={item} daftarKategori={daftarKategori} simpan={simpan} />
}

function FormItem({ item, daftarKategori, simpan }) {
  const navigate = useNavigate()
  const { mintaSaran } = useKoleksi()
  const [form, setForm] = useState({
    judul: item?.judul ?? '',
    kategori_id: String(item?.kategori_id ?? daftarKategori[0].id),
    kodeAlat: item?.kodeAlat ?? '',
    jumlah: String(item?.jumlah ?? ''),
    kondisi: item?.kondisiNilai ?? 'baik',
  })
  const [galat, setGalat] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const kirim = async (e) => {
    e.preventDefault()
    const judul = form.judul.trim()
    const kode = form.kodeAlat.trim()
    const jumlah = Number(form.jumlah)

    if (judul.length < 3 && judul !== item?.judul) {
      setGalat('Nama alat wajib diisi, minimal 3 karakter.')
      return
    }
    if (!kode || kode.length > 32) {
      setGalat('Kode alat wajib diisi, maksimal 32 karakter.')
      return
    }
    if (form.jumlah === '' || !Number.isInteger(jumlah) || jumlah < 0) {
      setGalat('Jumlah harus bilangan bulat dan minimal 0.')
      return
    }
    setGalat('')
    setMenyimpan(true)
    try {
      await simpan({
        judul,
        kategori_id: Number(form.kategori_id),
        kode_alat: kode,
        jumlah,
        kondisi: form.kondisi,
      }, item?.id)
      navigate(item ? `/koleksi/${item.id}` : '/koleksi')
    } catch (err) {
      setGalat(err.message)
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <form className="formulir" onSubmit={kirim} noValidate>
      <h1 id="judul-tambah">{item ? 'Ubah Barang' : 'Tambah Barang'}</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />
      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori_id" value={form.kategori_id} onChange={ubah}>
        {daftarKategori.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
      </select>
      <SaranKategori
        key={form.judul.trim()}
        namaAlat={form.judul.trim()}
        mintaSaran={mintaSaran}
        pilihKategori={(id) => setForm((lama) => ({ ...lama, kategori_id: String(id) }))}
      />

      <label htmlFor="kodeAlat">Kode Alat</label>
      <input id="kodeAlat" name="kodeAlat" value={form.kodeAlat} onChange={ubah} />

      <label htmlFor="jumlah">Jumlah</label>
      <input id="jumlah" name="jumlah" type="number" min="0" value={form.jumlah} onChange={ubah} />

      <label htmlFor="kondisi">Kondisi</label>
      <select id="kondisi" name="kondisi" value={form.kondisi} onChange={ubah}>
        <option value="baik">Baik</option>
        <option value="perbaikan">Perlu Perbaikan</option>
        <option value="rusak">Rusak</option>
      </select>

      <button type="submit" disabled={menyimpan}>{menyimpan ? 'Menyimpan...' : 'Simpan'}</button>
    </form>
  )
}
