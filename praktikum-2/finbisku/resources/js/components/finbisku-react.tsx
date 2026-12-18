import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

export function FlashMessage() {
    const { flash } = usePage<{
        flash?: { success?: string | null; error?: string | null };
    }>().props;

    if (!flash?.success && !flash?.error) return null;

    return (
        <div className="mb-5 space-y-2">
            {flash.success && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                    {flash.success}
                </div>
            )}
            {flash.error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                    {flash.error}
                </div>
            )}
        </div>
    );
}

export function PageHeader({
    title,
    description,
    action,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">{title}</h1>
                {description && <p className="mt-1 text-sm text-neutral-500">{description}</p>}
            </div>
            {action}
        </div>
    );
}

type LinkItem = { url: string | null; label: string; active: boolean };

export function Pagination({
    links,
    from,
    to,
    total,
}: {
    links: LinkItem[];
    from: number | null;
    to: number | null;
    total: number;
}) {
    if (!links || links.length <= 3) return null;

    return (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-neutral-500">Menampilkan {from ?? 0}–{to ?? 0} dari {total} data</p>
            <div className="flex flex-wrap items-center gap-1">
                {links.map((link, index) => {
                    const label = link.label.replace('&laquo;', '‹').replace('&raquo;', '›');
                    if (!link.url) {
                        return <span key={index} className="rounded-lg border border-neutral-200 px-3 py-1.5 text-sm text-neutral-400">{label}</span>;
                    }
                    return (
                        <Link key={index} href={link.url} preserveScroll className={`rounded-lg border px-3 py-1.5 text-sm ${link.active ? 'border-finbisku-gold-600 bg-finbisku-gold-600 font-semibold text-white' : 'border-neutral-200 bg-white hover:bg-neutral-50'}`}>
                            {label}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}

export function ReactShell({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    const { auth } = usePage<{ auth: { user: { name: string; email: string; role: string } | null } }>().props;
    const user = auth.user;
    const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';

    return (
        <div className="min-h-screen bg-neutral-50">
            <header className="border-b border-neutral-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
                    <div className="flex items-center gap-6">
                        <a href="/dashboard" className="text-lg font-extrabold text-finbisku-gold-600">FINBISKU</a>
                        <nav className="hidden items-center gap-4 text-sm font-semibold text-neutral-600 md:flex">
                            <a href="/dashboard" className="hover:text-finbisku-gold-600">Dashboard</a>
                            <a href="/react/business" className="hover:text-finbisku-gold-600">Usaha (React)</a>
                            <a href="/react/keuangan" className="hover:text-finbisku-gold-600">Keuangan (React)</a>
                            <a href="/business" className="hover:text-finbisku-gold-600">Usaha (Blade)</a>
                            <a href="/keuangan" className="hover:text-finbisku-gold-600">Keuangan (Blade)</a>
                            {user?.role === 'admin' && <a href="/admin" className="hover:text-finbisku-gold-600">Admin</a>}
                        </nav>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                        <span className="hidden text-neutral-500 sm:inline">{user?.name} · {user?.role}</span>
                        <form method="POST" action="/logout">
                            <input type="hidden" name="_token" value={csrf} />
                            <button type="submit" className="rounded-lg border border-neutral-300 px-3 py-1.5 font-semibold text-neutral-600 hover:bg-neutral-100">Logout</button>
                        </form>
                    </div>
                </div>
            </header>
            <main className="mx-auto max-w-7xl px-4 py-6">
                <h1 className="mb-5 text-xl font-bold text-neutral-800">{title}</h1>
                {children}
            </main>
        </div>
    );
}
