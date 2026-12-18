import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { FormEvent } from 'react';
import { PageHeader } from '@/components/sipustaka/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Buku = {
    id: number;
    judul: string;
    penulis: string;
    penerbit: string;
    tahun_terbit: number;
    stok: number;
};

export default function BukuEdit({ buku }: { buku: Buku }) {
    const { data, setData, put, processing, errors } = useForm({
        judul: buku.judul,
        penulis: buku.penulis,
        penerbit: buku.penerbit,
        tahun_terbit: buku.tahun_terbit,
        stok: buku.stok,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        put(`/bukus/${buku.id}`);
    };

    return (
        <>
            <Head title="Edit Buku" />
            <div className="p-4 md:p-6">
                <PageHeader title="Edit Buku" description={`Perbarui data buku "${buku.judul}".`} />
                <form onSubmit={submit} className="max-w-2xl space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm md:p-6">
                    <div className="grid gap-2">
                        <Label htmlFor="judul">Judul buku</Label>
                        <Input id="judul" value={data.judul} onChange={(e) => setData('judul', e.target.value)} />
                        {errors.judul && <p className="text-sm font-medium text-destructive">{errors.judul}</p>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="penulis">Penulis</Label>
                        <Input id="penulis" value={data.penulis} onChange={(e) => setData('penulis', e.target.value)} />
                        {errors.penulis && <p className="text-sm font-medium text-destructive">{errors.penulis}</p>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="penerbit">Penerbit</Label>
                        <Input id="penerbit" value={data.penerbit} onChange={(e) => setData('penerbit', e.target.value)} />
                        {errors.penerbit && <p className="text-sm font-medium text-destructive">{errors.penerbit}</p>}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="tahun_terbit">Tahun terbit</Label>
                            <Input id="tahun_terbit" type="number" value={data.tahun_terbit} onChange={(e) => setData('tahun_terbit', Number(e.target.value))} />
                            {errors.tahun_terbit && <p className="text-sm font-medium text-destructive">{errors.tahun_terbit}</p>}
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="stok">Stok</Label>
                            <Input id="stok" type="number" value={data.stok} onChange={(e) => setData('stok', Number(e.target.value))} />
                            {errors.stok && <p className="text-sm font-medium text-destructive">{errors.stok}</p>}
                        </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <Button type="submit" disabled={processing} className="bg-emerald-700 hover:bg-emerald-800">
                            <Save className="size-4" /> {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </Button>
                        <Button asChild variant="outline">
                            <Link href="/bukus"><ArrowLeft className="size-4" /> Kembali</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
