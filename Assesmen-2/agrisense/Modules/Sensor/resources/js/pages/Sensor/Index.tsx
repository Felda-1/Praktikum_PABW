import ConfirmDialog from '@/components/confirm-dialog';
import AgriSenseLayout from '@/layouts/agrisense-layout';
import { type Paginated, type Sensor } from '@/types/agrisense';
import { type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Loader2, Pencil, Plus, RadioTower, Search, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface SensorIndexProps {
    sensors: Paginated<Sensor>;
    filters: {
        search: string;
    };
}

function decodeLabel(label: string): string {
    return label
        .replace(/&laquo;/g, '«')
        .replace(/&raquo;/g, '»')
        .replace(/&amp;/g, '&');
}

export default function SensorIndex({ sensors, filters }: SensorIndexProps) {
    const { role, auth } = usePage<SharedData>().props;
    const effectiveRole = (role ?? auth?.user?.role ?? 'petani') as 'admin' | 'petani';
    const isAdmin = effectiveRole === 'admin';

    const [search, setSearch] = useState(filters.search ?? '');
    const [loading, setLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<Sensor | null>(null);
    const [deleting, setDeleting] = useState(false);

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();

        router.get(
            '/sensor',
            search.trim() !== '' ? { search: search.trim() } : {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };

    const clearSearch = () => {
        setSearch('');
        router.get('/sensor', {}, { preserveState: true, preserveScroll: true, replace: true });
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        router.delete(`/sensor/${deleteTarget.id}`, {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AgriSenseLayout>
            <Head title="Data Sensor" />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
                            <RadioTower className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                            Data Sensor Pertanian
                        </h2>
                        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                            {isAdmin
                                ? 'Kelola data sensor yang terpasang di lahan pertanian Kabupaten Bandung.'
                                : 'Daftar sensor yang terpasang di lahan pertanian Kabupaten Bandung.'}
                        </p>
                    </div>

                    {isAdmin && (
                        <Link
                            href="/sensor/create"
                            className="inline-flex w-fit items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                        >
                            <Plus className="h-4 w-4" />
                            Tambah Sensor
                        </Link>
                    )}
                </div>

                {!isAdmin && (
                    <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800 dark:border-sky-500/20 dark:bg-sky-950/40 dark:text-sky-200">
                        Anda masuk sebagai petani. Daftar sensor hanya dapat dilihat; pengelolaan data sensor dilakukan oleh admin.
                    </div>
                )}

                <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="flex flex-col gap-3 border-b border-neutral-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800">
                        <form onSubmit={submitSearch} className="flex w-full max-w-md items-center gap-2">
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Cari nama, jenis, atau lokasi sensor..."
                                    aria-label="Cari sensor"
                                    className="w-full rounded-lg border border-neutral-300 bg-white py-2 pr-3 pl-9 text-sm text-neutral-900 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
                            >
                                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                                Cari
                            </button>
                            {filters.search && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    aria-label="Hapus pencarian"
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </form>

                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            {sensors.total > 0
                                ? `Menampilkan ${sensors.from}–${sensors.to} dari ${sensors.total} sensor`
                                : 'Tidak ada data sensor'}
                        </p>
                    </div>

                    <div className="relative overflow-x-auto">
                        {loading && (
                            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60 dark:bg-neutral-900/60">
                                <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
                            </div>
                        )}

                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-neutral-50 text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:bg-neutral-800/60 dark:text-neutral-400">
                                <tr>
                                    <th className="w-14 px-4 py-3">No</th>
                                    <th className="px-4 py-3">Nama Sensor</th>
                                    <th className="px-4 py-3">Jenis Sensor</th>
                                    <th className="px-4 py-3">Lokasi Lahan</th>
                                    <th className="px-4 py-3">Ambang Batas</th>
                                    <th className="px-4 py-3">Deskripsi</th>
                                    {isAdmin && <th className="px-4 py-3 text-right">Aksi</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                {sensors.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={isAdmin ? 7 : 6} className="px-4 py-12 text-center text-neutral-500 dark:text-neutral-400">
                                            <p className="font-medium text-neutral-700 dark:text-neutral-300">
                                                {filters.search ? 'Sensor tidak ditemukan.' : 'Belum ada data sensor.'}
                                            </p>
                                            <p className="mt-1 text-xs">
                                                {filters.search
                                                    ? 'Coba gunakan kata kunci lain.'
                                                    : isAdmin
                                                      ? 'Tambahkan sensor pertama melalui tombol Tambah Sensor.'
                                                      : 'Admin belum menambahkan data sensor.'}
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    sensors.data.map((sensor, index) => (
                                        <tr key={sensor.id} className="align-top hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                                            <td className="px-4 py-3 text-neutral-500 dark:text-neutral-400">{(sensors.from ?? 1) + index}</td>
                                            <td className="px-4 py-3 font-medium text-neutral-900 dark:text-white">{sensor.nama_sensor}</td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                                                    {sensor.jenis_sensor}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-neutral-700 dark:text-neutral-300">{sensor.lokasi_lahan}</td>
                                            <td className="px-4 py-3 text-neutral-700 dark:text-neutral-300">
                                                {sensor.ambang_batas !== null ? sensor.ambang_batas : '-'}
                                            </td>
                                            <td className="max-w-xs px-4 py-3 text-neutral-600 dark:text-neutral-400">
                                                {sensor.deskripsi || '-'}
                                            </td>
                                            {isAdmin && (
                                                <td className="px-4 py-3">
                                                    <div className="flex justify-end gap-2">
                                                        <Link
                                                            href={`/sensor/${sensor.id}/edit`}
                                                            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
                                                        >
                                                            <Pencil className="h-3.5 w-3.5" />
                                                            Edit
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeleteTarget(sensor)}
                                                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                            Hapus
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {sensors.last_page > 1 && (
                        <div className="flex flex-col gap-3 border-t border-neutral-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800">
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                Halaman {sensors.current_page} dari {sensors.last_page}
                            </p>
                            <nav aria-label="Pagination sensor" className="flex flex-wrap items-center gap-1">
                                {sensors.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={`${link.label}-${index}`}
                                            href={link.url}
                                            preserveState
                                            preserveScroll
                                            className={`inline-flex min-w-9 items-center justify-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                                link.active
                                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                                    : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800'
                                            }`}
                                        >
                                            {decodeLabel(link.label)}
                                        </Link>
                                    ) : (
                                        <span
                                            key={`${link.label}-${index}`}
                                            className="inline-flex min-w-9 cursor-not-allowed items-center justify-center rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-400 dark:border-neutral-800"
                                        >
                                            {decodeLabel(link.label)}
                                        </span>
                                    ),
                                )}
                            </nav>
                        </div>
                    )}
                </div>
            </div>

            <ConfirmDialog
                open={deleteTarget !== null}
                title="Hapus data sensor?"
                description={
                    deleteTarget
                        ? `Data sensor "${deleteTarget.nama_sensor}" akan dihapus permanen. Laporan yang terkait sensor ini juga akan ikut terhapus.`
                        : undefined
                }
                confirmLabel="Hapus Sensor"
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </AgriSenseLayout>
    );
}
