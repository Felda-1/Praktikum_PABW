import { Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { PageHeader, ReactShell } from '@/components/finbisku-react';

type Business = {
    id: number;
    nama: string;
    jenis: string;
    kota: string;
    alamat: string | null;
    no_telepon: string | null;
    email: string | null;
    deskripsi: string | null;
    foto: string | null;
};

const JENIS = ['Kuliner', 'Minuman', 'Fashion', 'Jasa', 'Lainnya'];

export default function BusinessEdit({ business }: { business: Business }) {
    const { data, setData, post, processing, errors } = useForm({
        nama: business.nama,
        jenis: business.jenis,
        kota: business.kota,
        alamat: business.alamat ?? '',
        no_telepon: business.no_telepon ?? '',
        email: business.email ?? '',
        deskripsi: business.deskripsi ?? '',
        foto: null as File | null,
        _method: 'put',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        post(`/react/business/${business.id}`, { forceFormData: true });
    };

    return (
        <ReactShell title="Edit Usaha (React + Inertia)">
            <PageHeader title="Edit Usaha" description="Biarkan input foto kosong jika tidak mengganti foto lama." />
            <form onSubmit={submit} encType="multipart/form-data" className="max-w-2xl space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                {business.foto && (
                    <div>
                        <p className="mb-2 text-sm font-semibold text-neutral-700">Foto saat ini</p>
                        <img src={`/storage/${business.foto}`} alt={business.nama} className="h-28 w-28 rounded-xl object-cover" />
                    </div>
                )}
                <div className="grid gap-2">
                    <label className="text-sm font-semibold text-neutral-700">Nama usaha</label>
                    <input id="nama" name="nama" value={data.nama} onChange={(e) => setData('nama', e.target.value)} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                    {errors.nama && <p className="text-sm font-medium text-red-600">{errors.nama}</p>}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                        <label className="text-sm font-semibold text-neutral-700">Jenis usaha</label>
                        <select id="jenis" name="jenis" value={data.jenis} onChange={(e) => setData('jenis', e.target.value)} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
                            {JENIS.map((jenis) => <option key={jenis} value={jenis}>{jenis}</option>)}
                        </select>
                        {errors.jenis && <p className="text-sm font-medium text-red-600">{errors.jenis}</p>}
                    </div>
                    <div className="grid gap-2">
                        <label className="text-sm font-semibold text-neutral-700">Kota</label>
                        <input id="kota" name="kota" value={data.kota} onChange={(e) => setData('kota', e.target.value)} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                        {errors.kota && <p className="text-sm font-medium text-red-600">{errors.kota}</p>}
                    </div>
                </div>
                <div className="grid gap-2">
                    <label className="text-sm font-semibold text-neutral-700">Alamat</label>
                    <input id="alamat" name="alamat" value={data.alamat} onChange={(e) => setData('alamat', e.target.value)} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                    {errors.alamat && <p className="text-sm font-medium text-red-600">{errors.alamat}</p>}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                        <label className="text-sm font-semibold text-neutral-700">Nomor telepon</label>
                        <input id="no_telepon" name="no_telepon" value={data.no_telepon} onChange={(e) => setData('no_telepon', e.target.value)} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                        {errors.no_telepon && <p className="text-sm font-medium text-red-600">{errors.no_telepon}</p>}
                    </div>
                    <div className="grid gap-2">
                        <label className="text-sm font-semibold text-neutral-700">Email usaha</label>
                        <input id="email" name="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                        {errors.email && <p className="text-sm font-medium text-red-600">{errors.email}</p>}
                    </div>
                </div>
                <div className="grid gap-2">
                    <label className="text-sm font-semibold text-neutral-700">Deskripsi</label>
                    <textarea id="deskripsi" name="deskripsi" value={data.deskripsi} onChange={(e) => setData('deskripsi', e.target.value)} rows={3} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                    {errors.deskripsi && <p className="text-sm font-medium text-red-600">{errors.deskripsi}</p>}
                </div>
                <div className="grid gap-2">
                    <label className="text-sm font-semibold text-neutral-700">Foto usaha baru (opsional, JPG/JPEG/PNG, maks. 2 MB)</label>
                    <input id="foto" name="foto" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={(e) => setData('foto', e.target.files?.[0] ?? null)} className="block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                    {errors.foto && <p className="text-sm font-medium text-red-600">{errors.foto}</p>}
                </div>
                <div className="flex gap-3 pt-2">
                    <button type="submit" disabled={processing} className="rounded-lg bg-finbisku-gold-600 px-5 py-2 text-sm font-semibold text-white hover:bg-finbisku-gold-500 disabled:opacity-60">{processing ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
                    <Link href="/react/business" className="rounded-lg border border-neutral-300 px-5 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-50">Batal</Link>
                </div>
            </form>
        </ReactShell>
    );
}
