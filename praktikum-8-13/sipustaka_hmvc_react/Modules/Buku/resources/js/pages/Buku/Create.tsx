import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { FormEvent } from 'react';
import { PageHeader } from '@/components/sipustaka/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function BukuCreate() {
    const { data, setData, post, processing, errors } = useForm({
        judul: '',
        penulis: '',
        penerbit: '',
        tahun_terbit: new Date().getFullYear(),
        stok: 0,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        post('/bukus');
    };

    return (
        <>
            <Head title="Tambah Buku" />
            <div className="p-4 md:p-6">
                <PageHeader title="Tambah Buku" description="Lengkapi data buku baru untuk koleksi perpustakaan." />
                <form onSubmit={submit} className="max-w-2xl space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm md:p-6">
                    <div className="grid gap-2">
                        <Label htmlFor="judul">Judul buku</Label>
                        <Input id="judul" value={data.judul} onChange={(e) => setData('judul', e.target.value)} placeholder="Contoh: Laskar Pelangi" />
                        {errors.judul && <p className="text-sm font-medium text-destructive">{errors.judul}</p>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="penulis">Penulis</Label>
                        <Input id="penulis" value={data.penulis} onChange={(e) => setData('penulis', e.target.value)} placeholder="Nama penulis" />
                        {errors.penulis && <p className="text-sm font-medium text-destructive">{errors.penulis}</p>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="penerbit">Penerbit</Label>
                        <Input id="penerbit" value={data.penerbit} onChange={(e) => setData('penerbit', e.target.value)} placeholder="Nama penerbit" />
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
                            <Save className="size-4" /> {processing ? 'Menyimpan...' : 'Simpan Buku'}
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
