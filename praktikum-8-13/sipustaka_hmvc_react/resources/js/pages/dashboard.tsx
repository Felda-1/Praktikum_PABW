import { Head, Link, usePage } from '@inertiajs/react';
import { BookOpen, ClipboardList, Library, Users } from 'lucide-react';
import { FlashMessage } from '@/components/sipustaka/flash-message';
import { PageHeader } from '@/components/sipustaka/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type Stats = {
    totalBuku: number;
    totalPeminjaman: number;
    dipinjam: number;
    totalUser: number;
};

export default function Dashboard({ stats }: { stats: Stats }) {
    const { auth } = usePage().props;
    const user = auth.user as { name: string; role: 'admin' | 'user' } | null;
    const isAdmin = user?.role === 'admin';

    const cards = [
        { label: 'Total Buku', value: stats.totalBuku, icon: Library, color: 'text-emerald-700' },
        { label: 'Total Peminjaman', value: stats.totalPeminjaman, icon: ClipboardList, color: 'text-blue-700' },
        { label: 'Sedang Dipinjam', value: stats.dipinjam, icon: BookOpen, color: 'text-amber-700' },
        ...(isAdmin ? [{ label: 'Pengguna Terdaftar', value: stats.totalUser, icon: Users, color: 'text-purple-700' }] : []),
    ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="p-4 md:p-6">
                <PageHeader
                    title={`Selamat datang, ${user?.name ?? 'Anggota'}`}
                    description="Ringkasan koleksi dan aktivitas perpustakaan SiPustaka."
                />
                <FlashMessage />

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map((card) => (
                        <Card key={card.label} className="border-border shadow-sm">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">{card.label}</CardTitle>
                                <card.icon className={`size-4 ${card.color}`} />
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-foreground">{card.value}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                    <Card className="border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/20">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <BookOpen className="size-5 text-emerald-700" /> Koleksi Buku
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-sm text-muted-foreground">
                                {isAdmin
                                    ? 'Kelola data buku, tambahkan koleksi baru, dan perbarui stok perpustakaan.'
                                    : 'Lihat koleksi buku yang tersedia di perpustakaan kampus.'}
                            </p>
                            <Button asChild className="bg-emerald-700 hover:bg-emerald-800">
                                <Link href="/bukus">Buka Data Buku</Link>
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="border-blue-200 bg-blue-50/60 dark:border-blue-900 dark:bg-blue-950/20">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <ClipboardList className="size-5 text-blue-700" /> Peminjaman Buku
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-sm text-muted-foreground">
                                Catat peminjaman baru, unggah bukti, dan perbarui status pengembalian melalui AJAX.
                            </p>
                            <Button asChild variant="outline">
                                <Link href="/peminjaman">Buka Peminjaman</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {isAdmin && (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-5 py-4 shadow-sm">
                        <div>
                            <p className="font-semibold text-foreground">Mode Administrator</p>
                            <p className="text-sm text-muted-foreground">Anda dapat mengelola buku, peminjaman, dan pengguna.</p>
                        </div>
                        <Badge className="bg-emerald-700 text-white hover:bg-emerald-700">Admin SiPustaka</Badge>
                    </div>
                )}
            </div>
        </>
    );
}
