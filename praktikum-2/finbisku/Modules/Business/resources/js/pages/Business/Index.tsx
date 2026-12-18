import { Link, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import { FlashMessage, PageHeader, Pagination, ReactShell } from '@/components/finbisku-react';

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
    transactions_count: number;
};

type Props = {
    businesses: {
        data: Business[];
        links: { url: string | null; label: string; active: boolean }[];
        from: number | null;
        to: number | null;
        total: number;
    };
    filters: { q: string };
    canManage: boolean;
};

export default function BusinessIndex({ businesses, filters, canManage }: Props) {
    const [q, setQ] = useState(filters.q ?? '');

    const search = (event: FormEvent) => {
        event.preventDefault();
        router.get('/react/business', { q }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const remove = (item: Business) => {
        if (confirm(`Hapus usaha "${item.nama}"?`)) {
            router.delete(`/react/business/${item.id}`, { preserveScroll: true });
        }
    };

    return (
        <ReactShell title="Modul Usaha (React + Inertia)">
            <PageHeader
                title="Data Usaha UMKM"
                description="Modul HMVC Business dengan halaman React dan Inertia. Admin dapat mengelola data; user hanya melihat daftar."
                action={canManage ? <Link href="/react/business/create" className="rounded-lg bg-finbisku-gold-600 px-4 py-2 text-sm font-semibold text-white hover:bg-finbisku-gold-500">+ Tambah Usaha</Link> : null}
            />
            <FlashMessage />

            <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm md:p-5">
                <form onSubmit={search} className="mb-4 flex flex-wrap gap-2">
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, jenis, atau kota..." className="min-w-[220px] flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                    <button type="submit" className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-50">Cari</button>
                    {filters.q && <button type="button" onClick={() => router.get('/react/business')} className="rounded-lg px-3 py-2 text-sm text-neutral-500 hover:bg-neutral-50">Reset</button>}
                </form>

                <div className="overflow-x-auto rounded-xl border border-neutral-200">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                            <tr>
                                <th className="px-4 py-3">Foto</th>
                                <th className="px-4 py-3">Nama Usaha</th>
                                <th className="px-4 py-3">Jenis</th>
                                <th className="px-4 py-3">Kota</th>
                                <th className="px-4 py-3">Transaksi</th>
                                {canManage && <th className="px-4 py-3 text-right">Aksi</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                            {businesses.data.length === 0 ? (
                                <tr><td colSpan={canManage ? 6 : 5} className="px-4 py-10 text-center text-neutral-500">Belum ada data usaha yang cocok.</td></tr>
                            ) : businesses.data.map((item) => (
                                <tr key={item.id} className="hover:bg-neutral-50">
                                    <td className="px-4 py-3">
                                        {item.foto ? <img src={`/storage/${item.foto}`} alt={item.nama} className="h-12 w-12 rounded-lg object-cover" /> : <span className="text-xs text-neutral-400">Tanpa foto</span>}
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-neutral-900">{item.nama}</td>
                                    <td className="px-4 py-3">{item.jenis}</td>
                                    <td className="px-4 py-3">{item.kota}</td>
                                    <td className="px-4 py-3">{item.transactions_count}</td>
                                    {canManage && (
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Link href={`/react/business/${item.id}/edit`} className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50">Edit</Link>
                                                <button type="button" onClick={() => remove(item)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Hapus</button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <Pagination links={businesses.links} from={businesses.from} to={businesses.to} total={businesses.total} />
            </div>
        </ReactShell>
    );
}
