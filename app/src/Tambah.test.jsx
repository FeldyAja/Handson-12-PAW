import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App.jsx'

const DATA = {
  id: 1,
  judul: 'Arduino Uno',
  kategori_id: 1,
  kode_alat: 'IOT-001',
  jumlah: 18,
  kondisi: 'baik',
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async (url, opsi) => {
    if (opsi?.method === 'POST') return Response.json({ id: 2, ...JSON.parse(opsi.body) }, { status: 201 })
    if (opsi?.method === 'PUT') return Response.json({ id: 2, ...JSON.parse(opsi.body) })
    if (opsi?.method === 'DELETE') return new Response(null, { status: 204 })
    if (url.endsWith('/kategori')) return Response.json([{ id: 1, nama: 'Perangkat IoT' }])
    return Response.json([DATA])
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function buka(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

test('rute yang tidak diketahui menampilkan halaman 404', async () => {
  buka('/Cihuy')
  expect(await screen.findByText('Halaman tidak ditemukan.')).toBeInTheDocument()
})

test('form menolak judul kosong', async () => {
  buka('/tambah')
  await userEvent.click(await screen.findByRole('button', { name: 'Simpan' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Nama alat wajib diisi, minimal 3 karakter.')
})

test('tambah, ubah, dan hapus di website memakai API inventaris', async () => {
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  const user = userEvent.setup()
  buka('/tambah')
  await user.type(await screen.findByLabelText('Judul'), 'Sensor Uji')
  await user.type(screen.getByLabelText('Kode Alat'), 'IOT-100')
  await user.type(screen.getByLabelText('Jumlah'), '4')
  await user.click(screen.getByRole('button', { name: 'Simpan' }))

  await user.click(await screen.findByRole('link', { name: 'Sensor Uji' }))
  await user.click(screen.getByRole('link', { name: 'Ubah' }))
  const jumlah = screen.getByLabelText('Jumlah')
  await user.clear(jumlah)
  await user.type(jumlah, '5')
  await user.click(screen.getByRole('button', { name: 'Simpan' }))
  await screen.findByRole('heading', { name: 'Sensor Uji' })
  expect(screen.getByText('5')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Hapus' }))
  await screen.findByRole('heading', { name: 'Koleksi' })
  expect(screen.queryByRole('link', { name: 'Sensor Uji' })).not.toBeInTheDocument()
  const perubahan = fetch.mock.calls.filter(([, opsi]) => opsi?.method)
  expect(perubahan.map(([url, opsi]) => [new URL(url).pathname, opsi.method])).toEqual([
    ['/item', 'POST'],
    ['/item/2', 'PUT'],
    ['/item/2', 'DELETE'],
  ])
})

test('halaman Tentang menampilkan Nama, NIM, dan Kelas', async () => {
  buka('/tentang')
  expect(await screen.findByText('Feldy')).toBeInTheDocument()
  expect(await screen.findByText('124140083')).toBeInTheDocument()
  expect(await screen.findByText('RB')).toBeInTheDocument()
})
