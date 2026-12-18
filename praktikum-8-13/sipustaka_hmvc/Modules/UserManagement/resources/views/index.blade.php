@extends('layouts.app')
@section('title', 'Kelola User')
@section('content')
<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
        <h1 class="text-2xl font-bold text-slate-900">Kelola User</h1>
        <p class="mt-1 text-sm text-slate-500">Hanya administrator yang dapat mengakses halaman ini.</p>
    </div>
    <a href="{{ route('user-management.create') }}" class="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">+ Tambah User</a>
</div>

<form method="GET" class="mb-5 flex flex-wrap gap-3">
    <input name="q" value="{{ $q }}" placeholder="Cari nama atau email..." class="min-w-[240px] flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm">
    <button class="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white">Cari</button>
</form>

<div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
    <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr><th class="px-5 py-3">Nama</th><th class="px-5 py-3">Email</th><th class="px-5 py-3">Role</th><th class="px-5 py-3"></th></tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
            @foreach ($users as $user)
                <tr class="hover:bg-slate-50">
                    <td class="px-5 py-3.5 font-semibold text-slate-900">{{ $user->name }} @if ($user->id === auth()->id())<span class="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">Anda</span>@endif</td>
                    <td class="px-5 py-3.5">{{ $user->email }}</td>
                    <td class="px-5 py-3.5"><span class="rounded-full px-2.5 py-1 text-xs font-bold {{ $user->role === 'admin' ? 'bg-purple-50 text-purple-700' : 'bg-emerald-50 text-emerald-700' }}">{{ ucfirst($user->role) }}</span></td>
                    <td class="px-5 py-3.5">
                        <div class="flex items-center gap-3 text-xs font-semibold">
                            <a href="{{ route('user-management.edit', $user) }}" class="text-slate-600 hover:underline">Edit</a>
                            <form action="{{ route('user-management.destroy', $user) }}" method="POST" onsubmit="return confirm('Hapus pengguna ini?');">
                                @csrf @method('DELETE')
                                <button type="submit" class="text-red-600 hover:underline">Hapus</button>
                            </form>
                        </div>
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>
</div>
<div class="mt-5">{{ $users->links() }}</div>
@endsection
