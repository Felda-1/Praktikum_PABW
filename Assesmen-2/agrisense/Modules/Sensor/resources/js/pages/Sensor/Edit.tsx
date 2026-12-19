import AgriSenseLayout from '@/layouts/agrisense-layout';
import { type Sensor } from '@/types/agrisense';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { FormEvent } from 'react';
import SensorFormFields, { type SensorFormData } from '../../components/SensorFormFields';

interface SensorEditProps {
    sensor: Sensor;
}

export default function SensorEdit({ sensor }: SensorEditProps) {
    const { data, setData, put, processing, errors } = useForm<SensorFormData>({
        nama_sensor: sensor.nama_sensor,
        jenis_sensor: sensor.jenis_sensor,
        lokasi_lahan: sensor.lokasi_lahan,
        deskripsi: sensor.deskripsi ?? '',
        ambang_batas: sensor.ambang_batas !== null ? String(sensor.ambang_batas) : '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        put(`/sensor/${sensor.id}`, { preserveScroll: true });
    };

    const handleChange = (field: keyof SensorFormData, value: string) => {
        setData((current) => ({ ...current, [field]: value }));
    };

    return (
        <AgriSenseLayout>
            <Head title="Edit Sensor" />

            <div className="mx-auto max-w-3xl space-y-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/sensor"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-600 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                        aria-label="Kembali ke daftar sensor"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">Edit Sensor</h2>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">Perbarui data sensor {sensor.nama_sensor}.</p>
                    </div>
                </div>

                <form onSubmit={submit} className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <SensorFormFields data={data} errors={errors} onChange={handleChange} disabled={processing} />

                    <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-neutral-200 pt-5 dark:border-neutral-800">
                        <Link
                            href="/sensor"
                            className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
                        >
                            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                            {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </AgriSenseLayout>
    );
}
