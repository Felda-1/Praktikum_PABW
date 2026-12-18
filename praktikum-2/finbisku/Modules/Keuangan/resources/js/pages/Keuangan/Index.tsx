import { FormEvent, useCallback, useEffect, useState } from 'react';
import { PageHeader, ReactShell } from '@/components/finbisku-react';

type BusinessOption = { id: number; nama: string };

type Keuangan = {
    id: number;
    business_id: number;
    business_nama: string;
    jenis: 'pemasukan' | 'pengeluaran';
    kategori: string;
    jumlah: number;
    tanggal: string | null;
    keterangan: string | null;
    bukti: string | null;
    bukti_url: string | null;
};

type FormState = {
    business_id: string;
    jenis: 'pemasukan' | 'pengeluaran';
    kategori: string;
    jumlah: string;
    tanggal: string;
    keterangan: string;
    bukti: File | null;
};

const today = new Date().toISOString().slice(0, 10);

export default function KeuanganIndex({ businesses }: { businesses: BusinessOption[] }) {
    const [rows, setRows] = useState<Keuangan[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Keuangan | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [form, setForm] = useState<FormState>({
        business_id: businesses[0] ? String(businesses[0].id) : '',
        jenis: 'pemasukan',
        kategori: '',
        jumlah: '',
        tanggal: today,
        keterangan: '',
        bukti: null,
    });

    const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/keuangan/data', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
            if (res.status === 403) {
                setNotice('Anda tidak memiliki hak akses untuk data keuangan.');
                return;
            }
            const json = await res.json();
            setRows(json.data ?? []);
        } catch {
            setNotice('Gagal memuat data keuangan.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const resetForm = () => {
        setForm({
            business_id: businesses[0] ? String(businesses[0].id) : '',
            jenis: 'pemasukan',
            kategori: '',
            jumlah: '',
            tanggal: today,
            keterangan: '',
            bukti: null,
        });
        setErrors({});
    };

    const openCreate = () => {
        resetForm();
        setEditing(null);
        setOpen(true);
    };

    const openEdit = (row: Keuangan) => {
        setErrors({});
        setEditing(row);
        setForm({
            business_id: String(row.business_id),
            jenis: row.jenis,
            kategori: row.kategori,
            jumlah: String(row.jumlah),
            tanggal: row.tanggal ?? today,
            keterangan: row.keterangan ?? '',
            bukti: null,
        });
        setOpen(true);
    };

    const mapErrors = (json: any) => {
        const next: Record<string, string> = {};
        Object.entries(json?.errors ?? {}).forEach(([key, value]) => {
            next[key] = Array.isArray(value) ? String(value[0]) : String(value);
        });
        setErrors(next);
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setSubmitting(true);
        setErrors({});

        const fd = new FormData();
        fd.append('business_id', form.business_id);
        fd.append('jenis', form.jenis);
        fd.append('kategori', form.kategori);
        fd.append('jumlah', form.jumlah);
        fd.append('tanggal', form.tanggal);
        fd.append('keterangan', form.keterangan);
        if (form.bukti) fd.append('bukti', form.bukti);
        if (editing) fd.append('_method', 'PUT');

        try {
            const res = await fetch(editing ? `/keuangan/${editing.id}` : '/keuangan', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrf,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
                body: fd,
            });
            const json = await res.json().catch(() => ({}));

            if (res.status === 422) {
                mapErrors(json);
                setNotice('Periksa kembali isian yang ditandai.');
                return;
            }
            if (res.status === 403) {
                setNotice(json.message ?? 'Anda tidak memiliki hak akses.');
                return;
            }
            if (res.status === 419) {
                setNotice('Sesi kedaluwarsa. Muat ulang halaman.');
                return;
            }
            if (!res.ok) {
                setNotice(json.message ?? 'Terjadi kesalahan saat menyimpan transaksi.');
                return;
            }
            setNotice(json.message ?? 'Transaksi keuangan berhasil disimpan.');
            setOpen(false);
            resetForm();
            await loadData();
        } catch {
            setNotice('Tidak dapat terhubung ke server.');
        } finally {
            setSubmitting(false);
        }
    };

    const remove = async (row: Keuangan) => {
        if (!confirm(`Hapus transaksi ${row.kategori} sebesar Rp ${row.jumlah.toLocaleString('id-ID')}?`)) return;
        try {
            const res = await fetch(`/keuangan/${row.id}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrf,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
            });
            const json = res.status === 204 ? {} : await res.json().catch(() => ({}));
            if (res.status === 403) {
                setNotice(json.message ?? 'Anda tidak memiliki hak akses.');
                return;
            }
            if (res.status === 419) {
                setNotice('Sesi kedaluwarsa. Muat ulang halaman.');
                return;
            }
            if (!res.ok && res.status !== 204) {
                setNotice(json.message ?? 'Gagal menghapus transaksi.');
                return;
            }
            setNotice(json.message ?? 'Transaksi keuangan berhasil dihapus.');
            await loadData();
        } catch {
            setNotice('Tidak dapat terhubung ke server.');
        }
    };

    return (
        <ReactShell title="Modul Keuangan (React + AJAX)">
            <PageHeader
                title="Transaksi Keuangan UMKM"
                description="Modul HMVC Keuangan dengan halaman React dan operasi fetch AJAX tanpa reload."
                action={<button type="button" onClick={openCreate} className="rounded-lg bg-finbisku-gold-600 px-4 py-2 text-sm font-semibold text-white hover:bg-finbisku-gold-500">+ Tambah Transaksi</button>}
            />

            {notice && (
                <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                    <span>{notice}</span>
                    <button type="button" onClick={() => setNotice(null)} className="text-xs underline">Tutup</button>
                </div>
            )}

            <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm md:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-neutral-500">Data diambil dari <code>/keuangan/data</code> melalui fetch.</p>
                    <button type="button" onClick={() => void loadData()} className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-semibold text-neutral-600 hover:bg-neutral-50">Muat Ulang</button>
                </div>
                <div className="overflow-x-auto rounded-xl border border-neutral-200">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                            <tr>
                                <th className="px-4 py-3">Usaha</th>
                                <th className="px-4 py-3">Jenis</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3">Jumlah</th>
                                <th className="px-4 py-3">Tanggal</th>
                                <th className="px-4 py-3">Bukti</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                            {loading ? (
                                <tr><td colSpan={7} className="px-4 py-10 text-center text-neutral-500">Memuat data keuangan...</td></tr>
                            ) : rows.length === 0 ? (
                                <tr><td colSpan={7} className="px-4 py-10 text-center text-neutral-500">Belum ada transaksi keuangan.</td></tr>
                            ) : rows.map((row) => (
                                <tr key={row.id} className="hover:bg-neutral-50">
                                    <td className="px-4 py-3 font-semibold">{row.business_nama}</td>
                                    <td className="px-4 py-3">
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.jenis === 'pemasukan' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{row.jenis}</span>
                                    </td>
                                    <td className="px-4 py-3">{row.kategori}</td>
                                    <td className="px-4 py-3 font-semibold">Rp {row.jumlah.toLocaleString('id-ID')}</td>
                                    <td className="px-4 py-3">{row.tanggal ?? '-'}</td>
                                    <td className="px-4 py-3">
                                        {row.bukti_url ? <a href={row.bukti_url} target="_blank" rel="noreferrer" className="font-semibold text-finbisku-gold-600 hover:underline">Lihat berkas</a> : '-'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <button type="button" onClick={() => openEdit(row)} className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50">Edit</button>
                                            <button type="button" onClick={() => void remove(row)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Hapus</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-neutral-900">{editing ? 'Edit Transaksi' : 'Tambah Transaksi'}</h2>
                            <button type="button" onClick={() => setOpen(false)} className="text-2xl leading-none text-neutral-400 hover:text-neutral-700">&times;</button>
                        </div>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid gap-2">
                                <label className="text-sm font-semibold text-neutral-700">Usaha</label>
                                <select id="business_id" name="business_id" value={form.business_id} onChange={(e) => setForm({ ...form, business_id: e.target.value })} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
                                    {businesses.map((b) => <option key={b.id} value={b.id}>{b.nama}</option>)}
                                </select>
                                {errors.business_id && <p className="text-sm font-medium text-red-600">{errors.business_id}</p>}
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <label className="text-sm font-semibold text-neutral-700">Jenis</label>
                                    <select id="jenis" name="jenis" value={form.jenis} onChange={(e) => setForm({ ...form, jenis: e.target.value as FormState['jenis'] })} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
                                        <option value="pemasukan">Pemasukan</option>
                                        <option value="pengeluaran">Pengeluaran</option>
                                    </select>
                                    {errors.jenis && <p className="text-sm font-medium text-red-600">{errors.jenis}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-sm font-semibold text-neutral-700">Kategori</label>
                                    <input id="kategori" name="kategori" value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                                    {errors.kategori && <p className="text-sm font-medium text-red-600">{errors.kategori}</p>}
                                </div>
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <label className="text-sm font-semibold text-neutral-700">Jumlah (Rp)</label>
                                    <input id="jumlah" name="jumlah" type="number" value={form.jumlah} onChange={(e) => setForm({ ...form, jumlah: e.target.value })} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                                    {errors.jumlah && <p className="text-sm font-medium text-red-600">{errors.jumlah}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <label className="text-sm font-semibold text-neutral-700">Tanggal</label>
                                    <input id="tanggal" name="tanggal" type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                                    {errors.tanggal && <p className="text-sm font-medium text-red-600">{errors.tanggal}</p>}
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-semibold text-neutral-700">Keterangan</label>
                                <input id="keterangan" name="keterangan" value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                                {errors.keterangan && <p className="text-sm font-medium text-red-600">{errors.keterangan}</p>}
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-semibold text-neutral-700">Bukti transaksi (JPG/PNG/PDF, maks. 2 MB)</label>
                                <input id="bukti" name="bukti" type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setForm({ ...form, bukti: e.target.files?.[0] ?? null })} className="block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                                <p className="text-xs text-neutral-500">{editing ? 'Kosongkan jika tidak mengganti berkas.' : 'Berkas wajib diunggah saat menambah data.'}</p>
                                {editing?.bukti_url && <a href={editing.bukti_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-finbisku-gold-600 hover:underline">Lihat berkas saat ini</a>}
                                {errors.bukti && <p className="text-sm font-medium text-red-600">{errors.bukti}</p>}
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-50">Batal</button>
                                <button type="submit" disabled={submitting} className="rounded-lg bg-finbisku-gold-600 px-5 py-2 text-sm font-semibold text-white hover:bg-finbisku-gold-500 disabled:opacity-60">{submitting ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </ReactShell>
    );
}
