export interface Sensor {
    id: number;
    nama_sensor: string;
    jenis_sensor: string;
    lokasi_lahan: string;
    deskripsi: string | null;
    ambang_batas: number | null;
    created_at: string;
    updated_at: string;
}

export interface SensorOption {
    id: number;
    nama_sensor: string;
    jenis_sensor: string;
    lokasi_lahan: string;
}

export interface LaporanUser {
    id: number;
    name: string;
    email: string;
    role?: string;
}

export interface Laporan {
    id: number;
    user_id: number;
    sensor_id: number;
    deskripsi_laporan: string;
    file_bukti: string | null;
    nama_file: string | null;
    file_url: string | null;
    created_at: string;
    updated_at: string;
    sensor?: SensorOption;
    user?: LaporanUser;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
    prev_page_url: string | null;
    next_page_url: string | null;
}

export interface DashboardStats {
    sensor_count: number;
    laporan_count: number;
    petani_count?: number;
}
