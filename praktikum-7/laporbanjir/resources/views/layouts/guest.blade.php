<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title>{{ config('app.name', 'LaporBanjir BPBD') }}</title>

        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700&display=swap" rel="stylesheet" />

        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body class="font-sans text-slate-800 antialiased">
        <div class="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 px-4 py-10">
            <a href="{{ route('home') }}" class="mb-6 flex items-center gap-3">
                <span class="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">LB</span>
                <span class="text-left">
                    <span class="block text-lg font-bold leading-tight text-slate-900">LaporBanjir</span>
                    <span class="block text-xs text-slate-500">BPBD Kabupaten Bandung</span>
                </span>
            </a>

            <div class="w-full overflow-hidden rounded-2xl border border-slate-100 bg-white px-6 py-6 shadow-xl sm:max-w-md">
                {{ $slot }}
            </div>

            <a href="{{ route('home') }}" class="mt-5 text-xs font-semibold text-slate-500 hover:text-blue-600">&larr; Kembali ke form pelaporan warga</a>
        </div>
    </body>
</html>
