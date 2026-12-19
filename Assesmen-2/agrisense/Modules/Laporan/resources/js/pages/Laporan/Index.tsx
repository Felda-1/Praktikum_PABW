import ConfirmDialog from '@/components/confirm-dialog';
import InputError from '@/components/input-error';
import AgriSenseLayout from '@/layouts/agrisense-layout';
import { csrfToken, showToast } from '@/lib/agrisense';
import { type Laporan, type SensorOption } from '@/types/agrisense';
import { Head } from '@inertiajs/react';
import { ExternalLink, FileText, Loader2, Paperclip, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { ChangeEvent, FormEvent, useState } from 'react';

interface LaporanIndexProps {
    laporans: Laporan[];
    sensors: SensorOption[];
    role: 'admin' | 'petani';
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

export default function LaporanIndex({ laporans, sensors, role }: LaporanIndexProps) {
    const isAdmin = role === 'admin';

    const [reports, setReports] = useState<Laporan[]>(laporans);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Laporan | null>(null);
    const [sensorId, setSensorId] = useState('');
    const [deskripsi, setDeskripsi] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [generalError, setGeneralError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<Laporan | null>(null);
    const [deleting, setDeleting] = useState(false);

    const inputClass =
        'mt-1 block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:disabled:bg-neutral-800';

    const resetForm = () => {
        setSensorId('');
        setDeskripsi('');
        setFile(null);
        setErrors({});
        setGeneralError(null);
        setFileInputKey((key) => key + 1);
    };

    const openCreate = () => {
        setEditing(null);
        resetForm();
        setModalOpen(true);
    };

    const openEdit = (laporan: Laporan) => {
        setEditing(laporan);
        setSensorId(String(laporan.sensor_id));
        setDeskripsi(laporan.deskripsi_laporan);
        setFile(null);
        setErrors({});
        setGeneralError(null);
        setFileInputKey((key) => key + 1);
        setModalOpen(true);
    };

    const closeModal = () => {
        if (submitting) {
            return;
        }

        setModalOpen(false);
        setEditing(null);
        resetForm();
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const selected = event.target.files?.[0] ?? null;

        if (selected) {
            const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];

            if (!allowedTypes.includes(selected.type)) {
                setErrors((current) => ({ ...current, file_bukti: 'File bukti harus berformat JPG, PNG, atau PDF.' }));
                setFile(null);
                event.target.value = '';
                return;
            }

            if (selected.size > 2 * 1024 * 1024) {
                setErrors((current) => ({ ...current, file_bukti: 'Ukuran file bukti maksimal 2 MB.' }));
                setFile(null);
                event.target.value = '';
                return;
            }
        }

        setErrors((current) => {
            const next = { ...current };
            delete next.file_bukti;
            return next;
        });
        setFile(selected);
    };

    const submitForm = async (event: FormEvent) => {
        event.preventDefault();
        setSubmitting(true);
        setErrors({});
        setGeneralError(null);

        const formData = new FormData();
        formData.append('sensor_id', sensorId);
        formData.append('deskripsi_laporan', deskripsi);

        if (file) {
            formData.append('file_bukti', file);
        }

        if (editing) {
            formData.append('_method', 'PUT');
        }

        const url = editing ? `/laporan/${editing.id}` : '/laporan';

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken(),
                },
                credentials: 'same-origin',
                body: formData,
            });

            const payload = await response.json().catch(() => null);

            if (response.status === 422) {
                const validationErrors = (payload?.errors ?? {}) as Record<string, string[] | string>;
                const mappedErrors: Record<string, string> = {};

                Object.entries(validationErrors).forEach(([key, value]) => {
                    mappedErrors[key] = Array.isArray(value) ? String(value[0]) : String(value);
                });

                setErrors(mappedErrors);

                if (!mappedErrors.sensor_id && !mappedErrors.deskripsi_laporan && !mappedErrors.file_bukti) {
                    setGeneralError(payload?.message ?? 'Data yang dikirim tidak valid.');
                }

                return;
            }

            if (!response.ok) {
                setGeneralError(payload?.message ?? 'Gagal menyimpan laporan. Silakan coba lagi.');
                return;
            }

            const saved = payload.laporan as Laporan;

            if (editing) {
                setReports((current) => current.map((item) => (item.id === saved.id ? saved : item)));
            } else {
                setReports((current) => [saved, ...current]);
            }

            showToast(payload.message ?? 'Laporan berhasil disimpan.');
            setModalOpen(false);
            setEditing(null);
            resetForm();
        } catch {
            setGeneralError('Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.');
        } finally {
            setSubmitting(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);

        try {
            const response = await fetch(`/laporan/${deleteTarget.id}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken(),
                },
                credentials: 'same-origin',
            });

            const payload = await response.json().catch(() => null);

            if (!response.ok) {
                showToast(payload?.message ?? 'Gagal menghapus laporan.', 'error');
                return;
            }

            setReports((current) => current.filter((item) => item.id !== deleteTarget.id));
            showToast(payload?.message ?? 'Laporan berhasil dihapus.');
        } catch {
            showToast('Tidak dapat terhubung ke server. Laporan gagal dihapus.', 'error');
        } finally {
            setDeleting(false);
            setDeleteTarget(null);
        }
    };

    return (
        <AgriSenseLayout>
            <Head title="Laporan Kondisi Sensor" />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
                            <FileText className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                            Laporan Kondisi Sensor
                        </h2>
                        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                            {isAdmin
                                ? 'Lihat dan hapus laporan kondisi sensor yang dikirim oleh seluruh petani.'
                                : 'Kirim dan kelola laporan kondisi sensor beserta bukti pendukung tanpa memuat ulang halaman.'}
                        </p>
                    </div>

                    {!isAdmin && (
                        <button
                            type="button"
                            onClick={openCreate}
                            className="inline-flex w-fit items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                        >
                            <Plus className="h-4 w-4" />
                            Buat Laporan
                        </button>
                    )}
                </div>

                {isAdmin && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-950/40 dark:text-amber-200">
                        Anda masuk sebagai admin. Admin dapat melihat seluruh laporan dan menghapus laporan yang tidak valid.
                    </div>
                )}

                <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
                        <div>
                            <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                                {isAdmin ? 'Semua Laporan' : 'Laporan Saya'}
                            </h3>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">{reports.length} laporan</p>
                        </div>
                        <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                            {isAdmin ? 'Admin' : 'Petani'}
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[860px] text-left text-sm">
                            <thead className="bg-neutral-50 text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:bg-neutral-800/60 dark:text-neutral-400">
                                <tr>
                                    <th className="w-14 px-4 py-3">No</th>
                                    {isAdmin && <th className="px-4 py-3">Pelapor</th>}
                                    <th className="px-4 py-3">Sensor</th>
                                    <th className="px-4 py-3">Deskripsi</th>
                                    <th className="px-4 py-3">Bukti</th>
                                    <th className="px-4 py-3">Tanggal</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                {reports.length === 0 ? (
                                    <tr>
                                        <td colSpan={isAdmin ? 7 : 6} className="px-4 py-12 text-center">
                                            <p className="font-medium text-neutral-700 dark:text-neutral-300">
                                                {isAdmin ? 'Belum ada laporan dari petani.' : 'Anda belum mengirim laporan.'}
                                            </p>
                                            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                                                {isAdmin
                                                    ? 'Laporan yang dikirim petani akan tampil di sini.'
                                                    : 'Klik tombol Buat Laporan untuk mengirim laporan kondisi sensor.'}
                                            </p>
                                            {!isAdmin && (
                                                <button
                                                    type="button"
                                                    onClick={openCreate}
                                                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                    Buat Laporan
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    reports.map((laporan, index) => (
                                        <tr key={laporan.id} className="align-top hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                                            <td className="px-4 py-3 text-neutral-500 dark:text-neutral-400">{index + 1}</td>
                                            {isAdmin && (
                                                <td className="px-4 py-3">
                                                    <p className="font-medium text-neutral-900 dark:text-white">{laporan.user?.name ?? '-'}</p>
                                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{laporan.user?.email}</p>
                                                </td>
                                            )}
                                            <td className="px-4 py-3">
                                                <p className="font-medium text-neutral-900 dark:text-white">{laporan.sensor?.nama_sensor ?? '-'}</p>
                                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                                    {laporan.sensor?.jenis_sensor && (
                                                        <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                                                            {laporan.sensor.jenis_sensor}
                                                        </span>
                                                    )}
                                                    <span className="text-xs text-neutral-500 dark:text-neutral-400">{laporan.sensor?.lokasi_lahan}</span>
                                                </div>
                                            </td>
                                            <td className="max-w-xs px-4 py-3 text-neutral-700 dark:text-neutral-300">{laporan.deskripsi_laporan}</td>
                                            <td className="px-4 py-3">
                                                {laporan.file_url ? (
                                                    <a
                                                        href={laporan.file_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 font-medium text-emerald-700 hover:underline dark:text-emerald-300"
                                                    >
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        Lihat Bukti
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-neutral-400">Tanpa bukti</span>
                                                )}
                                                {laporan.nama_file && (
                                                    <p className="mt-1 flex max-w-[180px] items-center gap-1 truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                                                        <Paperclip className="h-3 w-3 shrink-0" />
                                                        <span className="truncate" title={laporan.nama_file}>
                                                            {laporan.nama_file}
                                                        </span>
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-neutral-500 dark:text-neutral-400">
                                                {formatDate(laporan.created_at)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-2">
                                                    {!isAdmin && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openEdit(laporan)}
                                                            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
                                                        >
                                                            <Pencil className="h-3.5 w-3.5" />
                                                            Edit
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteTarget(laporan)}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm sm:items-center">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="laporan-modal-title"
                        className="my-8 w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h2 id="laporan-modal-title" className="text-lg font-bold text-neutral-900 dark:text-white">
                                    {editing ? 'Edit Laporan' : 'Buat Laporan'}
                                </h2>
                                <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">
                                    {editing ? 'Perbarui data laporan kondisi sensor.' : 'Isi kondisi sensor dan unggah bukti bila diperlukan.'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={submitting}
                                aria-label="Tutup form laporan"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 disabled:opacity-50 dark:text-neutral-400 dark:hover:bg-neutral-800"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {generalError && (
                            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300">
                                {generalError}
                            </div>
                        )}

                        <form onSubmit={submitForm} className="mt-5 space-y-4" noValidate>
                            <div>
                                <label htmlFor="sensor_id" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                                    Sensor <span className="text-red-500">*</span>
                                </label>
                                <select
                                    id="sensor_id"
                                    name="sensor_id"
                                    value={sensorId}
                                    onChange={(event) => {
                                        setSensorId(event.target.value);
                                        setErrors((current) => {
                                            const next = { ...current };
                                            delete next.sensor_id;
                                            return next;
                                        });
                                    }}
                                    disabled={submitting}
                                    className={inputClass}
                                >
                                    <option value="">-- Pilih Sensor --</option>
                                    {sensors.map((sensor) => (
                                        <option key={sensor.id} value={sensor.id}>
                                            {sensor.nama_sensor} ({sensor.jenis_sensor}) – {sensor.lokasi_lahan}
                                        </option>
                                    ))}
                                </select>
                                <InputError className="mt-1" message={errors.sensor_id} />
                            </div>

                            <div>
                                <label htmlFor="deskripsi_laporan" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                                    Deskripsi Kondisi <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    id="deskripsi_laporan"
                                    name="deskripsi_laporan"
                                    rows={4}
                                    value={deskripsi}
                                    onChange={(event) => {
                                        setDeskripsi(event.target.value);
                                        setErrors((current) => {
                                            const next = { ...current };
                                            delete next.deskripsi_laporan;
                                            return next;
                                        });
                                    }}
                                    disabled={submitting}
                                    placeholder="Jelaskan kondisi sensor, misalnya pembacaan tidak normal atau sensor rusak."
                                    className={inputClass}
                                />
                                <InputError className="mt-1" message={errors.deskripsi_laporan} />
                            </div>

                            <div>
                                <label htmlFor="file_bukti" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                                    File Bukti
                                </label>
                                <div className="mt-1 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800/40">
                                    <input
                                        key={fileInputKey}
                                        id="file_bukti"
                                        name="file_bukti"
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                                        onChange={handleFileChange}
                                        disabled={submitting}
                                        className="block w-full cursor-pointer text-sm text-neutral-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-emerald-700 dark:text-neutral-300"
                                    />
                                    <p className="mt-2 flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                                        <Upload className="h-3.5 w-3.5" />
                                        Format JPG, PNG, atau PDF. Maksimal 2 MB.
                                    </p>
                                    {file && (
                                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                            <Paperclip className="h-3.5 w-3.5" />
                                            {file.name} ({Math.ceil(file.size / 1024)} KB)
                                        </p>
                                    )}
                                    {editing && editing.nama_file && !file && (
                                        <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                                            File saat ini: {editing.nama_file}. Biarkan kosong jika tidak ingin mengganti file.
                                        </p>
                                    )}
                                </div>
                                <InputError className="mt-1" message={errors.file_bukti} />
                            </div>

                            <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4 dark:border-neutral-800">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={submitting}
                                    className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
                                >
                                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                                    {submitting ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Kirim Laporan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmDialog
                open={deleteTarget !== null}
                title="Hapus laporan?"
                description={
                    deleteTarget
                        ? `Laporan untuk sensor "${deleteTarget.sensor?.nama_sensor ?? '-'}" akan dihapus permanen beserta file buktinya.`
                        : undefined
                }
                confirmLabel="Hapus Laporan"
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </AgriSenseLayout>
    );
}
