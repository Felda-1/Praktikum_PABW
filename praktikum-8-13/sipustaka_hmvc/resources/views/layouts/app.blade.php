<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'SiPustaka') — SiPustaka</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased">
<div class="flex min-h-screen">
    <aside class="hidden w-64 shrink-0 flex-col bg-emerald-950 text-emerald-50 lg:flex">
        <div class="flex items-center gap-3 px-6 py-6">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-lg font-black text-emerald-950">S</span>
            <div>
                <p class="text-lg font-bold leading-tight">SiPustaka</p>
                <p class="text-[11px] text-emerald-300">Sistem Perpustakaan</p>
            </div>
        </div>
        <nav class="flex-1 space-y-1 px-3">
            <a href="{{ route('dashboard') }}" class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold {{ request()->routeIs('dashboard') ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-900' }}">Dashboard</a>
            <a href="{{ route('buku.index') }}" class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold {{ request()->routeIs('buku.*') ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-900' }}">Data Buku</a>
            <a href="{{ route('peminjaman.index') }}" class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold {{ request()->routeIs('peminjaman.*') ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-900' }}">Peminjaman</a>
            @if (auth()->user()?->isAdmin())
                <a href="{{ route('user-management.index') }}" class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold {{ request()->routeIs('user-management.*') ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-900' }}">Kelola User</a>
            @endif
        </nav>
        <div class="border-t border-emerald-900 p-4">
            <p class="truncate text-sm font-semibold">{{ auth()->user()->name }}</p>
            <p class="mb-3 truncate text-xs text-emerald-300">{{ auth()->user()->email }} · {{ ucfirst(auth()->user()->role) }}</p>
            <form method="POST" action="{{ route('logout') }}">
                @csrf
                <button type="submit" class="w-full rounded-lg border border-emerald-700 px-3 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-900">Logout</button>
            </form>
        </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
        <header class="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8">
            <div class="flex items-center gap-3 lg:hidden">
                <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 font-black text-white">S</span>
                <span class="font-bold">SiPustaka</span>
            </div>
            <p class="hidden text-sm text-slate-500 lg:block">Perpustakaan modern, terintegrasi, dan mudah dikelola.</p>
            <div class="flex items-center gap-3">
                <span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{{ auth()->user()->role === 'admin' ? 'Administrator' : 'Anggota' }}</span>
                <span class="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">{{ strtoupper(substr(auth()->user()->name, 0, 1)) }}</span>
            </div>
        </header>

        <main class="mx-auto w-full max-w-7xl flex-1 px-5 py-8 lg:px-8">
            @if (session('status'))
                <div class="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{{ session('status') }}</div>
            @endif
            @if (session('error'))
                <div class="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{{ session('error') }}</div>
            @endif
            @yield('content')
        </main>
    </div>
</div>
@stack('scripts')
</body>
</html>
