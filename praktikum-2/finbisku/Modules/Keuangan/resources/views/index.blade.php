@extends('layouts.user')
@section('title', 'Keuangan HMVC')
@section('content')
<x-page-header title="Keuangan (HMVC)" subtitle="CRUD transaksi keuangan berbasis AJAX dengan upload bukti.">
    <button id="btn-add" type="button" class="inline-flex items-center gap-2 rounded-btn bg-finbisku-gold-400 px-4 py-2 text-sm font-semibold text-white hover:bg-finbisku-gold-500">+ Tambah Transaksi</button>
</x-page-header>

<div id="alert-success" class="mb-4 hidden rounded-btn border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"></div>

<div class="bg-white border border-neutral-200 rounded-card overflow-x-auto">
    <table class="w-full text-sm">
        <thead class="bg-neutral-50 text-left text-neutral-500">
            <tr>
                <th class="px-4 py-3 font-semibold">Usaha</th>
                <th class="px-4 py-3 font-semibold">Jenis</th>
                <th class="px-4 py-3 font-semibold">Kategori</th>
                <th class="px-4 py-3 font-semibold">Jumlah</th>
                <th class="px-4 py-3 font-semibold">Tanggal</th>
                <th class="px-4 py-3 font-semibold">Bukti</th>
                <th class="px-4 py-3 font-semibold"></th>
            </tr>
        </thead>
        <tbody id="keuangan-body" class="divide-y divide-neutral-100">
            <tr><td colspan="7" class="px-4 py-8 text-center text-neutral-500">Memuat data...</td></tr>
        </tbody>
    </table>
</div>

<div id="modal" class="fixed inset-0 z-[80] hidden items-center justify-center bg-slate-900/50 p-4">
    <div class="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-card bg-white p-6 shadow-2xl">
        <div class="mb-4 flex items-center justify-between">
            <h2 id="modal-title" class="text-lg font-bold text-neutral-800">Tambah Transaksi</h2>
            <button type="button" id="btn-close" class="text-xl text-neutral-400 hover:text-neutral-700">&times;</button>
        </div>
        <form id="keuangan-form" enctype="multipart/form-data" novalidate class="space-y-4">
            @csrf
            <input type="hidden" id="keuangan-id">
            <div>
                <label class="mb-1 block text-sm font-semibold text-neutral-700">Usaha</label>
                <select id="business_id" name="business_id" class="w-full rounded-input border border-neutral-300 px-3 py-2.5 text-sm">
                    @foreach ($businesses as $b)
                        <option value="{{ $b->id }}">{{ $b->nama }}</option>
                    @endforeach
                </select>
                <p class="error mt-1 text-sm font-semibold text-red-600" data-error="business_id"></p>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
                <div>
                    <label class="mb-1 block text-sm font-semibold text-neutral-700">Jenis</label>
                    <select id="jenis" name="jenis" class="w-full rounded-input border border-neutral-300 px-3 py-2.5 text-sm">
                        <option value="pemasukan">Pemasukan</option>
                        <option value="pengeluaran">Pengeluaran</option>
                    </select>
                    <p class="error mt-1 text-sm font-semibold text-red-600" data-error="jenis"></p>
                </div>
                <div>
                    <label class="mb-1 block text-sm font-semibold text-neutral-700">Kategori</label>
                    <input id="kategori" name="kategori" type="text" class="w-full rounded-input border border-neutral-300 px-3 py-2.5 text-sm">
                    <p class="error mt-1 text-sm font-semibold text-red-600" data-error="kategori"></p>
                </div>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
                <div>
                    <label class="mb-1 block text-sm font-semibold text-neutral-700">Jumlah (Rp)</label>
                    <input id="jumlah" name="jumlah" type="number" min="1" class="w-full rounded-input border border-neutral-300 px-3 py-2.5 text-sm">
                    <p class="error mt-1 text-sm font-semibold text-red-600" data-error="jumlah"></p>
                </div>
                <div>
                    <label class="mb-1 block text-sm font-semibold text-neutral-700">Tanggal</label>
                    <input id="tanggal" name="tanggal" type="date" class="w-full rounded-input border border-neutral-300 px-3 py-2.5 text-sm">
                    <p class="error mt-1 text-sm font-semibold text-red-600" data-error="tanggal"></p>
                </div>
            </div>
            <div>
                <label class="mb-1 block text-sm font-semibold text-neutral-700">Keterangan</label>
                <input id="keterangan" name="keterangan" type="text" class="w-full rounded-input border border-neutral-300 px-3 py-2.5 text-sm">
                <p class="error mt-1 text-sm font-semibold text-red-600" data-error="keterangan"></p>
            </div>
            <div>
                <label class="mb-1 block text-sm font-semibold text-neutral-700">Bukti transaksi (JPG/PNG/PDF, maks. 2 MB)</label>
                <input id="bukti" name="bukti" type="file" accept=".jpg,.jpeg,.png,.pdf" class="block w-full rounded-input border border-neutral-300 px-3 py-2 text-sm">
                <p id="bukti-note" class="mt-1 text-xs text-neutral-500">Berkas wajib diunggah saat menambah data.</p>
                <p class="error mt-1 text-sm font-semibold text-red-600" data-error="bukti"></p>
            </div>
            <div class="flex gap-3 pt-2">
                <button type="submit" class="rounded-btn bg-finbisku-gold-400 px-5 py-2.5 text-sm font-semibold text-white hover:bg-finbisku-gold-500">Simpan</button>
                <button type="button" id="btn-cancel" class="rounded-btn border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-600">Batal</button>
            </div>
        </form>
    </div>
</div>
@endsection

@push('scripts')
<script>
(function () {
    const csrf = document.querySelector('meta[name="csrf-token"]').content;
    const tbody = document.getElementById('keuangan-body');
    const modal = document.getElementById('modal');
    const form = document.getElementById('keuangan-form');
    const idInput = document.getElementById('keuangan-id');
    const alertBox = document.getElementById('alert-success');
    const base = '{{ url('/keuangan') }}';

    function clearErrors() { document.querySelectorAll('[data-error]').forEach(el => el.textContent = ''); }
    function showErrors(errors) {
        clearErrors();
        Object.entries(errors).forEach(([key, messages]) => {
            const el = document.querySelector('[data-error="' + key + '"]');
            if (el) el.textContent = messages[0];
        });
    }
    function showSuccess(message) {
        alertBox.textContent = message;
        alertBox.classList.remove('hidden');
        setTimeout(() => alertBox.classList.add('hidden'), 4000);
    }
    function rupiah(n) { return 'Rp ' + Number(n).toLocaleString('id-ID'); }

    async function loadData() {
        const res = await fetch(base + '/data', { headers: { 'Accept': 'application/json' } });
        const json = await res.json();
        if (!json.data.length) {
            tbody.innerHTML = '<tr><td colspan="7" class="px-4 py-8 text-center text-neutral-500">Belum ada transaksi.</td></tr>';
            return;
        }
        tbody.innerHTML = json.data.map(k => `
            <tr class="hover:bg-neutral-50">
                <td class="px-4 py-3 font-semibold text-neutral-800">${k.business_nama}</td>
                <td class="px-4 py-3"><span class="rounded-full px-2.5 py-1 text-xs font-bold ${k.jenis === 'pemasukan' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}">${k.jenis}</span></td>
                <td class="px-4 py-3">${k.kategori}</td>
                <td class="px-4 py-3 font-semibold">${rupiah(k.jumlah)}</td>
                <td class="px-4 py-3">${k.tanggal ?? '-'}</td>
                <td class="px-4 py-3">${k.bukti_url ? `<a href="${k.bukti_url}" target="_blank" class="font-semibold text-finbisku-gold-600 hover:underline">Lihat berkas</a>` : '-'}</td>
                <td class="px-4 py-3">
                    <div class="flex items-center gap-3 text-xs font-semibold">
                        <button type="button" class="text-neutral-600 hover:underline" onclick='editData(${JSON.stringify(k)})'>Edit</button>
                        <button type="button" class="text-red-600 hover:underline" onclick="hapusData(${k.id})">Hapus</button>
                    </div>
                </td>
            </tr>`).join('');
    }

    function openModal(title) {
        document.getElementById('modal-title').textContent = title;
        modal.classList.remove('hidden'); modal.classList.add('flex');
    }
    function closeModal() {
        modal.classList.add('hidden'); modal.classList.remove('flex');
        form.reset(); clearErrors(); idInput.value = '';
    }

    document.getElementById('btn-add').addEventListener('click', () => {
        form.reset(); clearErrors(); idInput.value = '';
        document.getElementById('bukti-note').textContent = 'Berkas wajib diunggah saat menambah data.';
        openModal('Tambah Transaksi');
    });
    document.getElementById('btn-close').addEventListener('click', closeModal);
    document.getElementById('btn-cancel').addEventListener('click', closeModal);

    window.editData = function (k) {
        clearErrors(); idInput.value = k.id;
        document.getElementById('business_id').value = k.business_id;
        document.getElementById('jenis').value = k.jenis;
        document.getElementById('kategori').value = k.kategori;
        document.getElementById('jumlah').value = k.jumlah;
        document.getElementById('tanggal').value = k.tanggal ?? '';
        document.getElementById('keterangan').value = k.keterangan ?? '';
        document.getElementById('bukti').value = '';
        document.getElementById('bukti-note').textContent = 'Kosongkan jika tidak mengganti berkas.';
        openModal('Edit Transaksi');
    };

    window.hapusData = async function (id) {
        if (!confirm('Hapus transaksi ini?')) return;
        const res = await fetch(base + '/' + id, {
            method: 'DELETE', headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf }
        });
        const json = await res.json();
        if (res.ok) { showSuccess(json.message); loadData(); }
    };

    form.addEventListener('submit', async function (e) {
        e.preventDefault(); clearErrors();
        const id = idInput.value;
        const fd = new FormData(form);
        if (id) fd.append('_method', 'PUT');
        const url = id ? base + '/' + id : base;
        const res = await fetch(url, {
            method: 'POST', headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf }, body: fd
        });
        const json = await res.json().catch(() => ({}));
        if (res.status === 422) { showErrors(json.errors || {}); return; }
        if (!res.ok) { alert(json.message || 'Terjadi kesalahan.'); return; }
        showSuccess(json.message); closeModal(); loadData();
    });

    loadData();
})();
</script>
@endpush
