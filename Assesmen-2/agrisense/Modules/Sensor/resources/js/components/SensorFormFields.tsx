import InputError from '@/components/input-error';

export type SensorFormData = {
    nama_sensor: string;
    jenis_sensor: string;
    lokasi_lahan: string;
    deskripsi: string;
    ambang_batas: string;
};

interface SensorFormFieldsProps {
    data: SensorFormData;
    errors: Partial<Record<keyof SensorFormData, string>>;
    onChange: (field: keyof SensorFormData, value: string) => void;
    disabled?: boolean;
}

const inputClass =
    'mt-1 block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:disabled:bg-neutral-800';

export default function SensorFormFields({ data, errors, onChange, disabled = false }: SensorFormFieldsProps) {
    return (
        <div className="grid gap-5">
            <div>
                <label htmlFor="nama_sensor" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                    Nama Sensor <span className="text-red-500">*</span>
                </label>
                <input
                    id="nama_sensor"
                    name="nama_sensor"
                    type="text"
                    value={data.nama_sensor}
                    onChange={(event) => onChange('nama_sensor', event.target.value)}
                    disabled={disabled}
                    placeholder="Contoh: Sensor Kelembapan Lahan 1"
                    className={inputClass}
                />
                <InputError className="mt-1" message={errors.nama_sensor} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="jenis_sensor" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                        Jenis Sensor <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="jenis_sensor"
                        name="jenis_sensor"
                        type="text"
                        list="jenis-sensor-options"
                        value={data.jenis_sensor}
                        onChange={(event) => onChange('jenis_sensor', event.target.value)}
                        disabled={disabled}
                        placeholder="Pilih atau ketik jenis sensor"
                        className={inputClass}
                    />
                    <datalist id="jenis-sensor-options">
                        <option value="Kelembapan Tanah" />
                        <option value="Suhu" />
                        <option value="pH" />
                        <option value="Curah Hujan" />
                    </datalist>
                    <InputError className="mt-1" message={errors.jenis_sensor} />
                </div>

                <div>
                    <label htmlFor="ambang_batas" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                        Ambang Batas
                    </label>
                    <input
                        id="ambang_batas"
                        name="ambang_batas"
                        type="number"
                        min="0"
                        step="1"
                        value={data.ambang_batas}
                        onChange={(event) => onChange('ambang_batas', event.target.value)}
                        disabled={disabled}
                        placeholder="Contoh: 40"
                        className={inputClass}
                    />
                    <InputError className="mt-1" message={errors.ambang_batas} />
                </div>
            </div>

            <div>
                <label htmlFor="lokasi_lahan" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                    Lokasi Lahan <span className="text-red-500">*</span>
                </label>
                <input
                    id="lokasi_lahan"
                    name="lokasi_lahan"
                    type="text"
                    value={data.lokasi_lahan}
                    onChange={(event) => onChange('lokasi_lahan', event.target.value)}
                    disabled={disabled}
                    placeholder="Contoh: Desa Cikahuripan, Lembang"
                    className={inputClass}
                />
                <InputError className="mt-1" message={errors.lokasi_lahan} />
            </div>

            <div>
                <label htmlFor="deskripsi" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                    Deskripsi
                </label>
                <textarea
                    id="deskripsi"
                    name="deskripsi"
                    rows={4}
                    value={data.deskripsi}
                    onChange={(event) => onChange('deskripsi', event.target.value)}
                    disabled={disabled}
                    placeholder="Keterangan tambahan mengenai sensor (opsional)"
                    className={inputClass}
                />
                <InputError className="mt-1" message={errors.deskripsi} />
            </div>
        </div>
    );
}
