import { Link } from '@inertiajs/react';
import { Leaf } from 'lucide-react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-neutral-50 p-6 text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-neutral-100 md:p-10">
            <div className="w-full max-w-sm">
                <div className="flex flex-col gap-7">
                    <div className="flex flex-col items-center gap-4">
                        <Link href="/" className="flex items-center gap-2 font-semibold">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                                <Leaf className="h-5 w-5" />
                            </span>
                            <span className="text-xl font-bold tracking-tight">AgriSense</span>
                        </Link>

                        <div className="space-y-2 text-center">
                            <h1 className="text-xl font-bold tracking-tight">{title}</h1>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">{description}</p>
                        </div>
                    </div>
                    <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                        {children}
                    </div>
                    <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
                        AgriSense – Monitoring Sensor Pertanian Kabupaten Bandung
                    </p>
                </div>
            </div>
        </div>
    );
}
