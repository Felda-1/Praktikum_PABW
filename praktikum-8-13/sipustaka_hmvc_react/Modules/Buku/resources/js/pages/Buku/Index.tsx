import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { FlashMessage } from '@/components/sipustaka/flash-message';
import { PageHeader } from '@/components/sipustaka/page-header';
import { Pagination } from '@/components/sipustaka/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Buku = {
    id: number;
    judul: string;
    penulis: string;
    penerbit: string;
    tahun_terbit: number;
    stok: number;
};

type Props = {
    bukus: {
        data: Buku[];
        links: { url: string | null; label: string; active: boolean }[];
        from: number | null;
        to: number | null;
        total: number;
    };
    filters: { q: string };
    canManage: boolean;
};

export default function BukuIndex({ bukus, filters, canManage }: Props) {
    const [q, setQ] = useState(filters.q ?? '');

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        router.get('/bukus', { q }, { preserveState: true, replace: true, preserveScroll: true });
    };

    const handleDelete = (buku: Buku) => {
        if (confirm(`Hapus buku "${buku.judul}"?`)) {
            router.delete(`/bukus/${buku.id}`, { preserveScroll: true });
        }
    };

    return (
        <>
            <Head title="Data Buku" />
            <div className="p-4 md:p-6">
                <PageHeader
                    title="Data Buku"
                    description="Koleksi buku perpustakaan SiPustaka. Admin dapat mengelola data; anggota hanya dapat melihat koleksi."
                    action={
                        canManage ? (
                            <Button asChild className="bg-emerald-700 hover:bg-emerald-800">
                                <Link href="/bukus/create">
                                    <Plus className="size-4" /> Tambah Buku
                                </Link>
                            </Button>
                        ) : null
                    }
                />
                <FlashMessage />

                <div className="rounded-xl border border-border bg-card p-4 shadow-sm md:p-5">
                    <form onSubmit={submitSearch} className="mb-4 flex flex-wrap gap-2">
                        <div className="relative min-w-[220px] flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={q}
                                onChange={(event) => setQ(event.target.value)}
                                placeholder="Cari judul, penulis, atau penerbit..."
                                className="pl-9"
                            />
                        </div>
                        <Button type="submit" variant="outline">
                            Cari
                        </Button>
                        {filters.q && (
                            <Button type="button" variant="ghost" onClick={() => router.get('/bukus')}>
                                Reset
                            </Button>
                        )}
                    </form>

                    <div className="overflow-x-auto rounded-lg border border-border">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3">Judul</th>
                                    <th className="px-4 py-3">Penulis</th>
                                    <th className="px-4 py-3">Penerbit</th>
                                    <th className="px-4 py-3">Tahun</th>
                                    <th className="px-4 py-3">Stok</th>
                                    {canManage && <th className="px-4 py-3 text-right">Aksi</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {bukus.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={canManage ? 6 : 5} className="px-4 py-10 text-center text-muted-foreground">
                                            Tidak ada buku yang cocok dengan pencarian.
                                        </td>
                                    </tr>
                                ) : (
                                    bukus.data.map((buku) => (
                                        <tr key={buku.id} className="hover:bg-muted/30">
                                            <td className="px-4 py-3 font-semibold text-foreground">{buku.judul}</td>
                                            <td className="px-4 py-3">{buku.penulis}</td>
                                            <td className="px-4 py-3">{buku.penerbit}</td>
                                            <td className="px-4 py-3">{buku.tahun_terbit}</td>
                                            <td className="px-4 py-3">
                                                <Badge variant={buku.stok > 0 ? 'default' : 'secondary'}>
                                                    {buku.stok} eksemplar
                                                </Badge>
                                            </td>
                                            {canManage && (
                                                <td className="px-4 py-3">
                                                    <div className="flex justify-end gap-2">
                                                        <Button asChild size="sm" variant="outline">
                                                            <Link href={`/bukus/${buku.id}/edit`}>
                                                                <Pencil className="size-3.5" /> Edit
                                                            </Link>
                                                        </Button>
                                                        <Button size="sm" variant="destructive" onClick={() => handleDelete(buku)}>
                                                            <Trash2 className="size-3.5" /> Hapus
                                                        </Button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination links={bukus.links} from={bukus.from} to={bukus.to} total={bukus.total} />
                </div>
            </div>
        </>
    );
}
