import { Head, Link, usePage } from '@inertiajs/react';
import { BookOpen, ClipboardList, Library, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="SiPustaka" />
            <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white">
                <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
                    <div className="flex items-center gap-2 text-lg font-bold">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-500 text-emerald-950">
                            <Library className="size-5" />
                        </span>
                        SiPustaka
                    </div>
                    <nav className="flex items-center gap-3 text-sm">
                        {auth.user ? (
                            <Button asChild className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400">
                                <Link href="/dashboard">Buka Dashboard</Link>
                            </Button>
                        ) : (
                            <>
                                <Button asChild variant="ghost" className="text-white hover:bg-white/10 hover:text-white">
                                    <Link href="/login">Masuk</Link>
                                </Button>
                                <Button asChild className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400">
                                    <Link href="/register">Daftar</Link>
                                </Button>
                            </>
                        )}
                    </nav>
                </header>

                <main className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-2 lg:items-center">
                    <div className="space-y-6">
                        <span className="inline-flex rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-200">
                            Sistem Informasi Perpustakaan Kampus
                        </span>
                        <h1 className="text-4xl leading-tight font-bold md:text-5xl">
                            Kelola koleksi dan peminjaman buku dalam satu tempat.
                        </h1>
                        <p className="max-w-xl text-emerald-100/80">
                            SiPustaka membantu admin dan anggota mengelola katalog buku, mencatat peminjaman,
                            serta mengunggah bukti peminjaman secara aman dan cepat.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <Button asChild size="lg" className="bg-emerald-500 text-emerald-950 hover:bg-emerald-400">
                                <Link href={auth.user ? '/dashboard' : '/login'}>
                                    {auth.user ? 'Masuk ke Dashboard' : 'Mulai Sekarang'}
                                </Link>
                            </Button>
                            <Button asChild size="lg" variant="outline" className="border-emerald-300/40 bg-transparent text-white hover:bg-white/10 hover:text-white">
                                <Link href="/register">Daftar Anggota</Link>
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {[
                            { icon: BookOpen, title: 'Katalog Buku', text: 'Pencarian dan pagination koleksi buku perpustakaan.' },
                            { icon: ClipboardList, title: 'Peminjaman AJAX', text: 'CRUD peminjaman dengan upload bukti tanpa reload.' },
                            { icon: ShieldCheck, title: 'Role & Keamanan', text: 'Hak akses admin dan user dibatasi di backend.' },
                            { icon: Library, title: 'HMVC + React', text: 'Modul terpisah dengan antarmuka React dan Inertia.' },
                        ].map((item) => (
                            <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                                <item.icon className="mb-3 size-6 text-emerald-300" />
                                <h2 className="font-semibold">{item.title}</h2>
                                <p className="mt-1 text-sm text-emerald-100/70">{item.text}</p>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </>
    );
}
