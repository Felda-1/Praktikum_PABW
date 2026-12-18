<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ config('app.name', 'FINBISKU') }}</title>
    @vite(['resources/css/app.css', 'resources/js/react-app.tsx'])
    <x-inertia::head>
        <title>{{ config('app.name', 'FINBISKU') }}</title>
    </x-inertia::head>
</head>
<body class="bg-neutral-50 text-neutral-800 antialiased">
    <x-inertia::app />
</body>
</html>
