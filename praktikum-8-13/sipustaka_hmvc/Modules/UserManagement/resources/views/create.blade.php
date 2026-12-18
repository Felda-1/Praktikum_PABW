@extends('layouts.app')
@section('title', 'Tambah User')
@section('content')
<div class="mb-6"><h1 class="text-2xl font-bold text-slate-900">Tambah User</h1><p class="mt-1 text-sm text-slate-500">Buat akun baru dan tentukan role-nya.</p></div>
<form action="{{ route('user-management.store') }}" method="POST" class="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    @csrf
    <div><label class="mb-1 block text-sm font-semibold text-slate-700">Nama</label><input name="name" value="{{ old('name') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">@error('name')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror</div>
    <div><label class="mb-1 block text-sm font-semibold text-slate-700">Email</label><input name="email" type="email" value="{{ old('email') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">@error('email')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror</div>
    <div><label class="mb-1 block text-sm font-semibold text-slate-700">Role</label><select name="role" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"><option value="user" @selected(old('role')==='user')>User</option><option value="admin" @selected(old('role')==='admin')>Admin</option></select>@error('role')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror</div>
    <div class="grid gap-4 sm:grid-cols-2">
        <div><label class="mb-1 block text-sm font-semibold text-slate-700">Kata sandi</label><input name="password" type="password" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">@error('password')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror</div>
        <div><label class="mb-1 block text-sm font-semibold text-slate-700">Konfirmasi</label><input name="password_confirmation" type="password" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"></div>
    </div>
    <div class="flex gap-3 pt-2"><button class="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">Simpan</button><a href="{{ route('user-management.index') }}" class="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600">Batal</a></div>
</form>
@endsection
