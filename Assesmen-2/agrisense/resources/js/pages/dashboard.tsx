import AgriSenseLayout from '@/layouts/agrisense-layout';
import { type DashboardStats, type Laporan } from '@/types/agrisense';
import { Head, Link } from '@inertiajs/react';
import { Activity, ClipboardList, FileText, Gauge, Plus, RadioTower, UsersRound } from 'lucide-react';

interface DashboardProps {
    role: 'admin' | 'petani';
    stats: DashboardStats;
    recent_laporans?: Laporan[];
    laporans?: Laporan[];
}

function formatDate(value: string): string {
    return new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function StatCard({ label, value, icon: Icon, accent }: { label: string; value: number; icon: typeof RadioTower; accent: string }) {
    return (
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition-colors dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{label}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">{value}</p>
                </div>
                <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${accent}`}>
                    <Icon className="h-6 w-6" />
                </span>
            </div>
        </div>
    );
}

export default function Dashboard({ role, stats, recent_laporans = [], laporans = [] }: DashboardProps) {
    const isAdmin = role === 'admin';

    return (
        <AgriSenseLayout>
            <Head title={isAdmin ? 'Dashboard Admin' : 'Dashboard Petani'} />

            <div className="space-y-6">
                <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-sm dark:border-emerald-500/20 dark:from-emerald-950/40 dark:to-neutral-900">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                <Activity className="h-3.5 w-3.5" />
                                {isAdmin ? 'Panel Administrator' : 'Panel Petani'}
                            </p>
                            <h2 className="mt-3 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
                                {isAdmin ? 'Dashboard Admin AgriSense' : 'Dashboard Petani AgriSense'}
                            </h2>
                            <p className="mt-1 max-w-2xl text-sm text-neutral-600 dark:text-neutral-400">
                                {isAdmin
                                    ? 'Pantau jumlah sensor dan laporan kondisi sensor dari seluruh petani di Kabupaten Bandung.'
                                    : 'Pantau sensor pertanian dan kelola laporan kondisi sensor yang Anda kirimkan.'}
                            </p>
                        </div>

                        {isAdmin ? (
                            <div className="flex flex-wrap gap-2">
                                <Link
                                    href="/sensor/create"
                                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                                >
                                    <Plus className="h-4 w-4" />
                                    Tambah Sensor
                                </Link>
                                <Link
                                    href="/laporan"
                                    className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                                >
                                    <FileText className="h-4 w-4" />
                                    Lihat Laporan
                                </Link>
                            </div>
                        ) : (
                            <Link
                                href="/laporan"
                                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                            >
                                <Plus className="h-4 w-4" />
                                Buat Laporan
                            </Link>
                        )}
                    </div>
                </section>

                <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <StatCard
                        label="Jumlah Sensor"
                        value={stats.sensor_count}
                        icon={RadioTower}
                        accent="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                    />
                    <StatCard
                        label={isAdmin ? 'Total Laporan' : 'Laporan Saya'}
                        value={stats.laporan_count}
                        icon={ClipboardList}
                        accent="bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"
                    />
                    {isAdmin ? (
                        <StatCard
                            label="Jumlah Petani"
                            value={stats.petani_count ?? 0}
                            icon={UsersRound}
                            accent="bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                        />
                    ) : (
                        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                            <div className="flex items-center gap-3">
                                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                                    <Gauge className="h-6 w-6" />
                                </span>
                                <div>
                                    <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Status Akses</p>
                                    <p className="mt-1 text-lg font-semibold text-neutral-900 dark:text-white">Petani</p>
                                </div>
                            </div>
                            <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                                Anda dapat melihat daftar sensor dan mengelola laporan milik sendiri.
                            </p>
                        </div>
                    )}
                </section>

                {isAdmin ? (
                    <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
                            <div>
                                <h3 className="text-base font-semibold text-neutral-900 dark:text-white">Laporan Terbaru</h3>
                                <p className="text-xs text-neutral-500 dark:text-neutral-400">5 laporan terakhir dari seluruh petani</p>
                            </div>
                            <Link href="/laporan" className="text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-300">
                                Lihat semua
                            </Link>
                        </div>

                        {recent_laporans.length === 0 ? (
                            <div className="p-8 text-center text-sm text-neutral-500 dark:text-neutral-400">Belum ada laporan yang dikirim petani.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-neutral-50 text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:bg-neutral-800/60 dark:text-neutral-400">
                                        <tr>
                                            <th className="px-5 py-3">Pelapor</th>
                                            <th className="px-5 py-3">Sensor</th>
                                            <th className="px-5 py-3">Deskripsi</th>
                                            <th className="px-5 py-3">Bukti</th>
                                            <th className="px-5 py-3">Tanggal</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                        {recent_laporans.map((laporan) => (
                                            <tr key={laporan.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                                                <td className="px-5 py-3">
                                                    <p className="font-medium text-neutral-900 dark:text-white">{laporan.user?.name ?? '-'}</p>
                                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{laporan.user?.email}</p>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <p className="font-medium text-neutral-900 dark:text-white">{laporan.sensor?.nama_sensor ?? '-'}</p>
                                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{laporan.sensor?.lokasi_lahan}</p>
                                                </td>
                                                <td className="max-w-xs px-5 py-3 text-neutral-600 dark:text-neutral-300">{laporan.deskripsi_laporan}</td>
                                                <td className="px-5 py-3">
                                                    {laporan.file_url ? (
                                                        <a
                                                            href={laporan.file_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="font-medium text-emerald-700 hover:underline dark:text-emerald-300"
                                                        >
                                                            Lihat Bukti
                                                        </a>
                                                    ) : (
                                                        <span className="text-neutral-400">-</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 whitespace-nowrap text-neutral-500 dark:text-neutral-400">{formatDate(laporan.created_at)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                ) : (
                    <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
                            <div>
                                <h3 className="text-base font-semibold text-neutral-900 dark:text-white">Daftar Laporan Saya</h3>
                                <p className="text-xs text-neutral-500 dark:text-neutral-400">Laporan kondisi sensor yang Anda kirimkan</p>
                            </div>
                            <Link href="/laporan" className="text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-300">
                                Kelola laporan
                            </Link>
                        </div>

                        {laporans.length === 0 ? (
                            <div className="p-8 text-center">
                                <p className="text-sm text-neutral-500 dark:text-neutral-400">Anda belum mengirim laporan.</p>
                                <Link
                                    href="/laporan"
                                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                                >
                                    <Plus className="h-4 w-4" />
                                    Buat Laporan Pertama
                                </Link>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-neutral-50 text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:bg-neutral-800/60 dark:text-neutral-400">
                                        <tr>
                                            <th className="px-5 py-3">Sensor</th>
                                            <th className="px-5 py-3">Deskripsi</th>
                                            <th className="px-5 py-3">Bukti</th>
                                            <th className="px-5 py-3">Tanggal</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                        {laporans.map((laporan) => (
                                            <tr key={laporan.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                                                <td className="px-5 py-3">
                                                    <p className="font-medium text-neutral-900 dark:text-white">{laporan.sensor?.nama_sensor ?? '-'}</p>
                                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{laporan.sensor?.lokasi_lahan}</p>
                                                </td>
                                                <td className="max-w-xs px-5 py-3 text-neutral-600 dark:text-neutral-300">{laporan.deskripsi_laporan}</td>
                                                <td className="px-5 py-3">
                                                    {laporan.file_url ? (
                                                        <a
                                                            href={laporan.file_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="font-medium text-emerald-700 hover:underline dark:text-emerald-300"
                                                        >
                                                            Lihat Bukti
                                                        </a>
                                                    ) : (
                                                        <span className="text-neutral-400">-</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 whitespace-nowrap text-neutral-500 dark:text-neutral-400">{formatDate(laporan.created_at)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}
            </div>
        </AgriSenseLayout>
    );
}
