@extends('layouts.app')
@section('title', 'Peminjaman')
@section('content')
<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
        <h1 class="text-2xl font-bold text-slate-900">Peminjaman Buku</h1>
        <p class="mt-1 text-sm text-slate-500">Kelola peminjaman tanpa reload halaman (AJAX).</p>
    </div>
    <button id="btn-add" type="button" class="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">+ Tambah Peminjaman</button>
</div>

<div id="alert-success" class="mb-4 hidden rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"></div>

<div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
    <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
                <th class="px-4 py-3">Nama Peminjam</th>
                <th class="px-4 py-3">Judul Buku</th>
                <th class="px-4 py-3">Tanggal Pinjam</th>
                <th class="px-4 py-3">Tanggal Kembali</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3">Bukti</th>
                <th class="px-4 py-3"></th>
            </tr>
        </thead>
        <tbody id="peminjaman-body" class="divide-y divide-slate-100">
            <tr><td colspan="7" class="px-4 py-8 text-center text-slate-500">Memuat data...</td></tr>
        </tbody>
    </table>
</div>

<div id="modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-900/50 p-4">
    <div class="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div class="mb-4 flex items-center justify-between">
            <h2 id="modal-title" class="text-lg font-bold text-slate-900">Tambah Peminjaman</h2>
            <button type="button" id="btn-close" class="text-xl text-slate-400 hover:text-slate-700">&times;</button>
        </div>
        <form id="peminjaman-form" enctype="multipart/form-data" novalidate class="space-y-4">
            @csrf
            <input type="hidden" id="peminjaman-id">
            <div>
                <label class="mb-1 block text-sm font-semibold text-slate-700">Nama peminjam</label>
                <input id="nama_peminjam" name="nama_peminjam" type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                <p class="error mt-1 text-sm font-semibold text-red-600" data-error="nama_peminjam"></p>
            </div>
            <div>
                <label class="mb-1 block text-sm font-semibold text-slate-700">Judul buku</label>
                <input id="judul_buku" name="judul_buku" type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                <p class="error mt-1 text-sm font-semibold text-red-600" data-error="judul_buku"></p>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
                <div>
                    <label class="mb-1 block text-sm font-semibold text-slate-700">Tanggal pinjam</label>
                    <input id="tanggal_pinjam" name="tanggal_pinjam" type="date" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                    <p class="error mt-1 text-sm font-semibold text-red-600" data-error="tanggal_pinjam"></p>
                </div>
                <div>
                    <label class="mb-1 block text-sm font-semibold text-slate-700">Tanggal kembali</label>
                    <input id="tanggal_kembali" name="tanggal_kembali" type="date" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                    <p class="error mt-1 text-sm font-semibold text-red-600" data-error="tanggal_kembali"></p>
                </div>
            </div>
            <div>
                <label class="mb-1 block text-sm font-semibold text-slate-700">Status</label>
                <select id="status" name="status" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
                    <option value="Dipinjam">Dipinjam</option>
                    <option value="Dikembalikan">Dikembalikan</option>
                </select>
                <p class="error mt-1 text-sm font-semibold text-red-600" data-error="status"></p>
            </div>
            <div>
                <label class="mb-1 block text-sm font-semibold text-slate-700">Bukti peminjaman (JPG/PNG/PDF, maks. 2 MB)</label>
                <input id="bukti" name="bukti" type="file" accept=".jpg,.jpeg,.png,.pdf" class="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <p id="bukti-note" class="mt-1 text-xs text-slate-500">Kosongkan saat edit jika tidak mengganti berkas.</p>
                <p class="error mt-1 text-sm font-semibold text-red-600" data-error="bukti"></p>
            </div>
            <div class="flex gap-3 pt-2">
                <button type="submit" id="btn-submit" class="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">Simpan</button>
                <button type="button" id="btn-cancel" class="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600">Batal</button>
            </div>
        </form>
    </div>
</div>
@endsection

@push('scripts')
<script>
(function () {
    const csrf = document.querySelector('meta[name="csrf-token"]').content;
    const tbody = document.getElementById('peminjaman-body');
    const modal = document.getElementById('modal');
    const form = document.getElementById('peminjaman-form');
    const idInput = document.getElementById('peminjaman-id');
    const alertBox = document.getElementById('alert-success');
    const base = '{{ url('/peminjaman') }}';

    const fields = ['nama_peminjam', 'judul_buku', 'tanggal_pinjam', 'tanggal_kembali', 'status', 'bukti'];

    function clearErrors() {
        document.querySelectorAll('[data-error]').forEach(el => el.textContent = '');
    }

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

    async function loadData() {
        const res = await fetch(base + '/data', { headers: { 'Accept': 'application/json' } });
        const json = await res.json();
        if (!json.data.length) {
            tbody.innerHTML = '<tr><td colspan="7" class="px-4 py-8 text-center text-slate-500">Belum ada data peminjaman.</td></tr>';
            return;
        }
        tbody.innerHTML = json.data.map(p => `
            <tr class="hover:bg-slate-50">
                <td class="px-4 py-3 font-semibold text-slate-900">${p.nama_peminjam}</td>
                <td class="px-4 py-3">${p.judul_buku}</td>
                <td class="px-4 py-3">${p.tanggal_pinjam ?? '-'}</td>
                <td class="px-4 py-3">${p.tanggal_kembali ?? '-'}</td>
                <td class="px-4 py-3"><span class="rounded-full px-2.5 py-1 text-xs font-bold ${p.status === 'Dipinjam' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}">${p.status}</span></td>
                <td class="px-4 py-3"><a href="${p.bukti_url}" target="_blank" class="font-semibold text-blue-600 hover:underline">Lihat berkas</a></td>
                <td class="px-4 py-3">
                    <div class="flex items-center gap-3 text-xs font-semibold">
                        <button type="button" class="text-slate-600 hover:underline" onclick='editData(${JSON.stringify(p)})'>Edit</button>
                        <button type="button" class="text-red-600 hover:underline" onclick="hapusData(${p.id})">Hapus</button>
                    </div>
                </td>
            </tr>`).join('');
    }

    function openModal(title) {
        document.getElementById('modal-title').textContent = title;
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    function closeModal() {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        form.reset();
        clearErrors();
        idInput.value = '';
    }

    document.getElementById('btn-add').addEventListener('click', () => {
        form.reset();
        clearErrors();
        idInput.value = '';
        document.getElementById('bukti-note').textContent = 'Berkas wajib diunggah saat menambah data.';
        openModal('Tambah Peminjaman');
    });
    document.getElementById('btn-close').addEventListener('click', closeModal);
    document.getElementById('btn-cancel').addEventListener('click', closeModal);

    window.editData = function (p) {
        clearErrors();
        idInput.value = p.id;
        document.getElementById('nama_peminjam').value = p.nama_peminjam;
        document.getElementById('judul_buku').value = p.judul_buku;
        document.getElementById('tanggal_pinjam').value = p.tanggal_pinjam ?? '';
        document.getElementById('tanggal_kembali').value = p.tanggal_kembali ?? '';
        document.getElementById('status').value = p.status;
        document.getElementById('bukti').value = '';
        document.getElementById('bukti-note').textContent = 'Kosongkan jika tidak mengganti berkas.';
        openModal('Edit Peminjaman');
    };

    window.hapusData = async function (id) {
        if (!confirm('Hapus data peminjaman ini?')) return;
        const res = await fetch(base + '/' + id, {
            method: 'DELETE',
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf }
        });
        const json = await res.json();
        if (res.ok) {
            showSuccess(json.message);
            loadData();
        }
    };

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        clearErrors();
        const id = idInput.value;
        const fd = new FormData(form);
        if (id) fd.append('_method', 'PUT');
        const url = id ? base + '/' + id : base;
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf },
            body: fd
        });
        const json = await res.json().catch(() => ({}));
        if (res.status === 422) {
            showErrors(json.errors || {});
            return;
        }
        if (!res.ok) {
            alert(json.message || 'Terjadi kesalahan.');
            return;
        }
        showSuccess(json.message);
        closeModal();
        loadData();
    });

    loadData();
})();
</script>
@endpush
