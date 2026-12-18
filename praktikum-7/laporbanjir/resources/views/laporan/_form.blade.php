@php
    $editing = isset($laporan);
@endphp

@if ($errors->any())
    <div class="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
        <p class="font-semibold">Laporan belum dapat disimpan.</p>
        <p class="mt-1">Periksa kembali isian yang ditandai di bawah ini.</p>
    </div>
@endif

<form action="{{ $action }}" method="POST" enctype="multipart/form-data" class="space-y-6" novalidate>
    @csrf
    @if ($method !== 'POST')
        @method($method)
    @endif

    <div class="grid gap-5 sm:grid-cols-2">
        <div>
            <label for="nama_pelapor" class="mb-1.5 block text-sm font-semibold text-slate-700">Nama Pelapor</label>
            <input id="nama_pelapor" name="nama_pelapor" type="text"
                value="{{ old('nama_pelapor', $editing ? $laporan->nama_pelapor : '') }}"
                placeholder="Contoh: Asep Sunandar"
                class="w-full rounded-lg border px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 {{ $errors->has('nama_pelapor') ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200' }}">
            @error('nama_pelapor')<p class="mt-1.5 text-sm font-medium text-red-600">{{ $message }}</p>@enderror
        </div>

        <div>
            <label for="no_hp" class="mb-1.5 block text-sm font-semibold text-slate-700">Nomor HP</label>
            <input id="no_hp" name="no_hp" type="text"
                value="{{ old('no_hp', $editing ? $laporan->no_hp : '') }}"
                placeholder="Contoh: 081234567890"
                class="w-full rounded-lg border px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 {{ $errors->has('no_hp') ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200' }}">
            @error('no_hp')<p class="mt-1.5 text-sm font-medium text-red-600">{{ $message }}</p>@enderror
        </div>

        <div>
            <label for="kecamatan" class="mb-1.5 block text-sm font-semibold text-slate-700">Kecamatan</label>
            <select id="kecamatan" name="kecamatan"
                class="w-full rounded-lg border px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 {{ $errors->has('kecamatan') ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200' }}">
                <option value="">-- Pilih kecamatan --</option>
                @foreach ($daftarKecamatan as $kec)
                    <option value="{{ $kec }}" @selected(old('kecamatan', $editing ? $laporan->kecamatan : '') === $kec)>{{ $kec }}</option>
                @endforeach
            </select>
            @error('kecamatan')<p class="mt-1.5 text-sm font-medium text-red-600">{{ $message }}</p>@enderror
        </div>

        <div>
            <label for="tinggi_air" class="mb-1.5 block text-sm font-semibold text-slate-700">Tinggi Air (cm)</label>
            <input id="tinggi_air" name="tinggi_air" type="number" min="0" max="1000" step="1"
                value="{{ old('tinggi_air', $editing ? $laporan->tinggi_air : '') }}"
                placeholder="Contoh: 50"
                class="w-full rounded-lg border px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 {{ $errors->has('tinggi_air') ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200' }}">
            @error('tinggi_air')<p class="mt-1.5 text-sm font-medium text-red-600">{{ $message }}</p>@enderror
        </div>

        <div class="sm:col-span-2">
            <label for="lokasi" class="mb-1.5 block text-sm font-semibold text-slate-700">Lokasi / Alamat</label>
            <input id="lokasi" name="lokasi" type="text"
                value="{{ old('lokasi', $editing ? $laporan->lokasi : '') }}"
                placeholder="Contoh: Kp. Citeureup, RT 02 RW 05, Desa Dayeuhkolot"
                class="w-full rounded-lg border px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 {{ $errors->has('lokasi') ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200' }}">
            @error('lokasi')<p class="mt-1.5 text-sm font-medium text-red-600">{{ $message }}</p>@enderror
        </div>

        <div class="sm:col-span-2">
            <label for="keterangan" class="mb-1.5 block text-sm font-semibold text-slate-700">Keterangan</label>
            <textarea id="keterangan" name="keterangan" rows="4"
                placeholder="Jelaskan kondisi banjir, dampak, atau kebutuhan bantuan"
                class="w-full rounded-lg border px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 {{ $errors->has('keterangan') ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200' }}">{{ old('keterangan', $editing ? $laporan->keterangan : '') }}</textarea>
            @error('keterangan')<p class="mt-1.5 text-sm font-medium text-red-600">{{ $message }}</p>@enderror
        </div>

        @if ($showStatus)
            <div>
                <label for="status" class="mb-1.5 block text-sm font-semibold text-slate-700">Status Laporan</label>
                <select id="status" name="status"
                    class="w-full rounded-lg border px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 {{ $errors->has('status') ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200' }}">
                    @foreach (['Menunggu', 'Diproses', 'Selesai'] as $status)
                        <option value="{{ $status }}" @selected(old('status', $editing ? $laporan->status : 'Menunggu') === $status)>{{ $status }}</option>
                    @endforeach
                </select>
                @error('status')<p class="mt-1.5 text-sm font-medium text-red-600">{{ $message }}</p>@enderror
            </div>
        @endif

        <div class="{{ $showStatus ? '' : 'sm:col-span-2' }}">
            <label for="foto" class="mb-1.5 block text-sm font-semibold text-slate-700">Foto Lokasi</label>
            <input id="foto" name="foto" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                class="block w-full cursor-pointer rounded-lg border border-slate-300 bg-white text-sm text-slate-700 file:mr-4 file:border-0 file:bg-blue-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100">
            <p class="mt-1.5 text-xs text-slate-500">Format JPG, JPEG, atau PNG. Ukuran maksimal 2 MB.{{ $editing ? ' Biarkan kosong jika tidak mengganti foto.' : '' }}</p>
            @error('foto')<p class="mt-1.5 text-sm font-medium text-red-600">{{ $message }}</p>@enderror

            @if ($editing && $laporan->foto)
                <div class="mt-3">
                    <p class="mb-2 text-xs font-semibold text-slate-500">Foto saat ini</p>
                    <img src="{{ asset('storage/' . $laporan->foto) }}" alt="Foto laporan {{ $laporan->nama_pelapor }}" class="h-36 w-auto rounded-lg border border-slate-200 object-cover">
                </div>
            @endif
        </div>
    </div>

    <div class="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
        <button type="submit" class="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300">{{ $submitLabel }}</button>
        <a href="{{ $backUrl }}" class="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Batal</a>
    </div>
</form>
