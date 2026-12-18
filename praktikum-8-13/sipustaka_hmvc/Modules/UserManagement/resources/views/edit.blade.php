@extends('layouts.app')
@section('title', 'Edit User')
@section('content')
<div class="mb-6"><h1 class="text-2xl font-bold text-slate-900">Edit User</h1><p class="mt-1 text-sm text-slate-500">{{ $user->email }}</p></div>
<form action="{{ route('user-management.update', $user) }}" method="POST" class="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    @csrf @method('PUT')
    <div><label class="mb-1 block text-sm font-semibold text-slate-700">Nama</label><input name="name" value="{{ old('name', $user->name) }}" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">@error('name')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror</div>
    <div><label class="mb-1 block text-sm font-semibold text-slate-700">Email</label><input name="email" type="email" value="{{ old('email', $user->email) }}" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">@error('email')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror</div>
    <div><label class="mb-1 block text-sm font-semibold text-slate-700">Role</label><select name="role" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"><option value="user" @selected(old('role', $user->role)==='user')>User</option><option value="admin" @selected(old('role', $user->role)==='admin')>Admin</option></select>@error('role')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror @if ($user->id === auth()->id())<p class="mt-1 text-xs text-slate-500">Role akun sendiri tidak dapat diturunkan dari admin.</p>@endif</div>
    <div class="grid gap-4 sm:grid-cols-2">
        <div><label class="mb-1 block text-sm font-semibold text-slate-700">Kata sandi baru (opsional)</label><input name="password" type="password" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">@error('password')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror</div>
        <div><label class="mb-1 block text-sm font-semibold text-slate-700">Konfirmasi</label><input name="password_confirmation" type="password" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"></div>
    </div>
    <div class="flex gap-3 pt-2"><button class="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">Simpan Perubahan</button><a href="{{ route('user-management.index') }}" class="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600">Batal</a></div>
</form>
@endsection
