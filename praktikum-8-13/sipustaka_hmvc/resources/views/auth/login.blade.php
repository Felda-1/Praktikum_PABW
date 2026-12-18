@extends('layouts.auth')
@section('title', 'Masuk')
@section('content')
<h2 class="text-xl font-bold text-slate-900">Masuk ke akun</h2>
<p class="mb-6 mt-1 text-sm text-slate-500">Gunakan akun anggota atau administrator.</p>

<form method="POST" action="{{ route('login.store') }}" class="space-y-4">
    @csrf
    <div>
        <label for="email" class="mb-1 block text-sm font-semibold text-slate-700">Email</label>
        <input id="email" name="email" type="email" value="{{ old('email') }}" required autofocus class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100">
        @error('email')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror
    </div>
    <div>
        <label for="password" class="mb-1 block text-sm font-semibold text-slate-700">Kata sandi</label>
        <input id="password" name="password" type="password" required class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100">
        @error('password')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror
    </div>
    <label class="flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" name="remember" class="rounded border-slate-300"> Ingat saya
    </label>
    <button type="submit" class="w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">Masuk</button>
</form>
<p class="mt-5 text-center text-sm text-slate-500">Belum punya akun? <a href="{{ route('register') }}" class="font-semibold text-emerald-700 hover:underline">Daftar sekarang</a></p>
@endsection
