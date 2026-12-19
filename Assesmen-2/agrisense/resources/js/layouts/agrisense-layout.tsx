import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    CircleAlert,
    FileText,
    LayoutDashboard,
    Leaf,
    LogOut,
    Menu,
    Moon,
    Plus,
    RadioTower,
    Sun,
    UserRound,
    X,
} from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';
import { useAppearance } from '@/hooks/use-appearance';
import { type ToastType } from '@/lib/agrisense';

interface AgriSenseLayoutProps {
    children: ReactNode;
}

interface ToastState {
    message: string;
    type: ToastType;
}

const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Sensor', href: '/sensor', icon: RadioTower },
    { label: 'Laporan', href: '/laporan', icon: FileText },
    { label: 'Profile', href: '/settings/profile', icon: UserRound },
];

export default function AgriSenseLayout({ children }: AgriSenseLayoutProps) {
    const page = usePage<SharedData>();
    const { auth, role, flash } = page.props;
    const currentPath = page.url.split('?')[0];
    const [mobileOpen, setMobileOpen] = useState(false);
    const [toast, setToast] = useState<ToastState | null>(null);
    const [isDark, setIsDark] = useState(false);
    const { appearance, updateAppearance } = useAppearance();

    const effectiveRole = (role ?? auth?.user?.role ?? 'petani') as 'admin' | 'petani';
    const isAdmin = effectiveRole === 'admin';

    useEffect(() => {
        setIsDark(document.documentElement.classList.contains('dark'));
    }, [appearance]);

    useEffect(() => {
        if (flash?.success) {
            setToast({ message: flash.success, type: 'success' });
        } else if (flash?.error) {
            setToast({ message: flash.error, type: 'error' });
        }
    }, [flash?.success, flash?.error]);

    useEffect(() => {
        const handler = (event: Event) => {
            const detail = (event as CustomEvent<{ message: string; type?: ToastType }>).detail;

            if (detail?.message) {
                setToast({ message: detail.message, type: detail.type ?? 'success' });
            }
        };

        window.addEventListener('agrisense:toast', handler);

        return () => window.removeEventListener('agrisense:toast', handler);
    }, []);

    useEffect(() => {
        if (!toast) {
            return;
        }

        const timer = window.setTimeout(() => setToast(null), 4500);

        return () => window.clearTimeout(timer);
    }, [toast]);

    const toggleTheme = () => {
        const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
        updateAppearance(next);
        setIsDark(next === 'dark');
    };

    const isActive = (href: string) => {
        if (href === '/dashboard' || href === '/settings/profile') {
            return currentPath === href;
        }

        return currentPath === href || currentPath.startsWith(`${href}/`);
    };

    return (
        <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-neutral-100">
            <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/90">
                <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
                    <Link href="/dashboard" className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                            <Leaf className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <h1 className="text-xs leading-snug font-bold text-neutral-900 sm:text-sm dark:text-white">
                                AgriSense – Monitoring Sensor Pertanian Kabupaten Bandung
                            </h1>
                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Platform Pertanian Presisi</p>
                        </div>
                    </Link>

                    <nav aria-label="Navigasi utama" className="hidden shrink-0 items-center gap-0.5 xl:flex">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                                        active
                                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                                            : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white'
                                    }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    {item.label}
                                </Link>
                            );
                        })}

                        {isAdmin && (
                            <Link
                                href="/sensor/create"
                                className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                            >
                                <Plus className="h-4 w-4" />
                                Tambah Sensor
                            </Link>
                        )}

                        <span
                            className={`ml-2 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                isAdmin
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                            }`}
                        >
                            {isAdmin ? 'Admin' : 'Petani'}
                        </span>

                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                            title={isDark ? 'Mode terang' : 'Mode gelap'}
                            className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        >
                            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        </button>

                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                        >
                            <LogOut className="h-4 w-4" />
                            Logout
                        </Link>
                    </nav>

                    <div className="flex shrink-0 items-center gap-1 xl:hidden">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        >
                            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        </button>
                        <button
                            type="button"
                            onClick={() => setMobileOpen((open) => !open)}
                            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
                            aria-expanded={mobileOpen}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-700 transition-colors hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
                        >
                            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </button>
                    </div>
                </div>

                {mobileOpen && (
                    <nav aria-label="Navigasi seluler" className="border-t border-neutral-200 bg-white px-4 py-3 xl:hidden dark:border-neutral-800 dark:bg-neutral-950">
                        <div className="mx-auto flex max-w-7xl flex-col gap-1">
                            <div className="mb-2 flex items-center justify-between px-2 text-xs text-neutral-500 dark:text-neutral-400">
                                <span>{auth?.user?.name}</span>
                                <span className="rounded-full bg-neutral-100 px-2 py-0.5 font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                                    {isAdmin ? 'Admin' : 'Petani'}
                                </span>
                            </div>
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item.href);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                                            active
                                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                                                : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {item.label}
                                    </Link>
                                );
                            })}
                            {isAdmin && (
                                <Link
                                    href="/sensor/create"
                                    onClick={() => setMobileOpen(false)}
                                    className="mt-1 flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white"
                                >
                                    <Plus className="h-4 w-4" />
                                    Tambah Sensor
                                </Link>
                            )}
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                            >
                                <LogOut className="h-4 w-4" />
                                Logout
                            </Link>
                        </div>
                    </nav>
                )}
            </header>

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

            <footer className="border-t border-neutral-200 bg-white py-4 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400">
                © 2025 AgriSense Bandung
            </footer>

            {toast && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`fixed right-4 bottom-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 rounded-xl border p-4 shadow-lg ${
                        toast.type === 'error'
                            ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-950 dark:text-red-200'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950 dark:text-emerald-200'
                    }`}
                >
                    {toast.type === 'error' ? (
                        <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" />
                    ) : (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                    )}
                    <p className="flex-1 text-sm font-medium">{toast.message}</p>
                    <button type="button" onClick={() => setToast(null)} aria-label="Tutup notifikasi" className="rounded p-0.5 hover:bg-black/5">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
