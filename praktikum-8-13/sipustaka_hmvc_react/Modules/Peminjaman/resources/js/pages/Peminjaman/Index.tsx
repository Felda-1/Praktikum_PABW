import { Head } from '@inertiajs/react';
import { FileText, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/sipustaka/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Peminjaman = {
    id: number;
    nama_peminjam: string;
    judul_buku: string;
    tanggal_pinjam: string | null;
    tanggal_kembali: string | null;
    status: 'Dipinjam' | 'Dikembalikan';
    bukti: string;
    bukti_url: string;
};

type FormState = {
    nama_peminjam: string;
    judul_buku: string;
    tanggal_pinjam: string;
    tanggal_kembali: string;
    status: 'Dipinjam' | 'Dikembalikan';
    bukti: File | null;
};

const today = new Date().toISOString().slice(0, 10);
const emptyForm: FormState = {
    nama_peminjam: '',
    judul_buku: '',
    tanggal_pinjam: today,
    tanggal_kembali: '',
    status: 'Dipinjam',
    bukti: null,
};

export default function PeminjamanIndex() {
    const [rows, setRows] = useState<Peminjaman[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Peminjaman | null>(null);
    const [form, setForm] = useState<FormState>(emptyForm);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/peminjaman/data', {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });
            if (res.status === 403) {
                toast.error('Anda tidak memiliki hak akses.');
                return;
            }
            const json = await res.json();
            setRows(json.data ?? []);
        } catch {
            toast.error('Gagal memuat data peminjaman.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const resetForm = () => {
        setForm({ ...emptyForm });
        setErrors({});
    };

    const openCreate = () => {
        resetForm();
        setEditing(null);
        setOpen(true);
    };

    const openEdit = (row: Peminjaman) => {
        setErrors({});
        setEditing(row);
        setForm({
            nama_peminjam: row.nama_peminjam,
            judul_buku: row.judul_buku,
            tanggal_pinjam: row.tanggal_pinjam ?? today,
            tanggal_kembali: row.tanggal_kembali ?? '',
            status: row.status,
            bukti: null,
        });
        setOpen(true);
    };

    const handleErrors = (json: any) => {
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
        fd.append('nama_peminjam', form.nama_peminjam);
        fd.append('judul_buku', form.judul_buku);
        fd.append('tanggal_pinjam', form.tanggal_pinjam);
        if (form.tanggal_kembali) fd.append('tanggal_kembali', form.tanggal_kembali);
        fd.append('status', form.status);
        if (form.bukti) fd.append('bukti', form.bukti);
        if (editing) fd.append('_method', 'PUT');

        const url = editing ? `/peminjaman/${editing.id}` : '/peminjaman';

        try {
            const res = await fetch(url, {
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
                handleErrors(json);
                toast.error('Periksa kembali isian yang ditandai.');
                return;
            }
            if (res.status === 403) {
                toast.error(json.message ?? 'Anda tidak memiliki hak akses.');
                return;
            }
            if (res.status === 419) {
                toast.error('Sesi kedaluwarsa. Muat ulang halaman lalu coba lagi.');
                return;
            }
            if (!res.ok) {
                toast.error(json.message ?? 'Terjadi kesalahan saat menyimpan data.');
                return;
            }

            const message = json.message ?? 'Data peminjaman berhasil disimpan.';
            setNotice(message);
            toast.success(message);
            setOpen(false);
            resetForm();
            await loadData();
        } catch {
            toast.error('Tidak dapat terhubung ke server.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (row: Peminjaman) => {
        if (!confirm(`Hapus peminjaman "${row.nama_peminjam}"?`)) return;
        setDeletingId(row.id);
        try {
            const res = await fetch(`/peminjaman/${row.id}`, {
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
                toast.error(json.message ?? 'Anda tidak memiliki hak akses.');
                return;
            }
            if (res.status === 419) {
                toast.error('Sesi kedaluwarsa. Muat ulang halaman.');
                return;
            }
            if (!res.ok && res.status !== 204) {
                toast.error(json.message ?? 'Gagal menghapus data.');
                return;
            }
            const message = json.message ?? 'Peminjaman berhasil dihapus.';
            setNotice(message);
            toast.success(message);
            await loadData();
        } catch {
            toast.error('Tidak dapat terhubung ke server.');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <>
            <Head title="Peminjaman" />
            <div className="p-4 md:p-6">
                <PageHeader
                    title="Peminjaman Buku"
                    description="Kelola peminjaman dan unggah bukti peminjaman tanpa reload halaman."
                    action={
                        <Button onClick={openCreate} className="bg-emerald-700 hover:bg-emerald-800">
                            <Plus className="size-4" /> Tambah Peminjaman
                        </Button>
                    }
                />

                {notice && (
                    <div className="mb-4 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                        <span>{notice}</span>
                        <button type="button" className="text-xs underline" onClick={() => setNotice(null)}>Tutup</button>
                    </div>
                )}

                <div className="rounded-xl border border-border bg-card p-4 shadow-sm md:p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">Data dimuat melalui AJAX dari endpoint <code>/peminjaman/data</code>.</p>
                        <Button variant="outline" size="sm" onClick={() => void loadData()} disabled={loading}>
                            <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} /> Muat Ulang
                        </Button>
                    </div>

                    <div className="overflow-x-auto rounded-lg border border-border">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3">Nama Peminjam</th>
                                    <th className="px-4 py-3">Judul Buku</th>
                                    <th className="px-4 py-3">Tanggal Pinjam</th>
                                    <th className="px-4 py-3">Tanggal Kembali</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Bukti</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {loading ? (
                                    <tr><td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">Memuat data peminjaman...</td></tr>
                                ) : rows.length === 0 ? (
                                    <tr><td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">Belum ada data peminjaman. Klik Tambah Peminjaman untuk mulai.</td></tr>
                                ) : (
                                    rows.map((row) => (
                                        <tr key={row.id} className="hover:bg-muted/30">
                                            <td className="px-4 py-3 font-semibold">{row.nama_peminjam}</td>
                                            <td className="px-4 py-3">{row.judul_buku}</td>
                                            <td className="px-4 py-3">{row.tanggal_pinjam ?? '-'}</td>
                                            <td className="px-4 py-3">{row.tanggal_kembali ?? '-'}</td>
                                            <td className="px-4 py-3">
                                                <Badge className={row.status === 'Dipinjam' ? 'bg-amber-100 text-amber-800 hover:bg-amber-100' : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'}>
                                                    {row.status}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <a href={row.bukti_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
                                                    <FileText className="size-4" /> Lihat berkas
                                                </a>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-2">
                                                    <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                                                        <Pencil className="size-3.5" /> Edit
                                                    </Button>
                                                    <Button size="sm" variant="destructive" disabled={deletingId === row.id} onClick={() => void handleDelete(row)}>
                                                        <Trash2 className="size-3.5" /> {deletingId === row.id ? 'Menghapus...' : 'Hapus'}
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                        <DialogHeader>
                            <DialogTitle>{editing ? 'Edit Peminjaman' : 'Tambah Peminjaman'}</DialogTitle>
                            <DialogDescription>Isi data peminjaman. Berkas bukti wajib saat menambah dan opsional saat edit.</DialogDescription>
                        </DialogHeader>

                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="nama_peminjam">Nama peminjam</Label>
                                <Input id="nama_peminjam" value={form.nama_peminjam} onChange={(e) => setForm({ ...form, nama_peminjam: e.target.value })} />
                                {errors.nama_peminjam && <p className="text-sm font-medium text-destructive">{errors.nama_peminjam}</p>}
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="judul_buku">Judul buku</Label>
                                <Input id="judul_buku" value={form.judul_buku} onChange={(e) => setForm({ ...form, judul_buku: e.target.value })} />
                                {errors.judul_buku && <p className="text-sm font-medium text-destructive">{errors.judul_buku}</p>}
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="tanggal_pinjam">Tanggal pinjam</Label>
                                    <Input id="tanggal_pinjam" type="date" value={form.tanggal_pinjam} onChange={(e) => setForm({ ...form, tanggal_pinjam: e.target.value })} />
                                    {errors.tanggal_pinjam && <p className="text-sm font-medium text-destructive">{errors.tanggal_pinjam}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="tanggal_kembali">Tanggal kembali</Label>
                                    <Input id="tanggal_kembali" type="date" value={form.tanggal_kembali} onChange={(e) => setForm({ ...form, tanggal_kembali: e.target.value })} />
                                    {errors.tanggal_kembali && <p className="text-sm font-medium text-destructive">{errors.tanggal_kembali}</p>}
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <Label>Status</Label>
                                <Select value={form.status} onValueChange={(value) => setForm({ ...form, status: value as FormState['status'] })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Dipinjam">Dipinjam</SelectItem>
                                        <SelectItem value="Dikembalikan">Dikembalikan</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.status && <p className="text-sm font-medium text-destructive">{errors.status}</p>}
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="bukti">Bukti peminjaman (JPG/PNG/PDF, maks. 2 MB)</Label>
                                <Input id="bukti" type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setForm({ ...form, bukti: e.target.files?.[0] ?? null })} />
                                <p className="text-xs text-muted-foreground">{editing ? 'Kosongkan jika tidak mengganti berkas. Berkas lama akan dipertahankan.' : 'Berkas wajib diunggah saat menambah data.'}</p>
                                {editing && editing.bukti_url && (
                                    <a href={editing.bukti_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-emerald-700 hover:underline">Lihat berkas saat ini</a>
                                )}
                                {errors.bukti && <p className="text-sm font-medium text-destructive">{errors.bukti}</p>}
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                                <Button type="submit" disabled={submitting} className="bg-emerald-700 hover:bg-emerald-800">
                                    {submitting ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}
