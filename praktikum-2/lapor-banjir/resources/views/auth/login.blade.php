@extends('layouts.app')

@section('title', 'Login')
@section('judul', 'Login Petugas')

@section('content')

    @if (session('status'))
        <x-alert type="success">{{ session('status') }}</x-alert>
    @endif

    <form action="{{ route('login.store') }}" method="POST" class="card form-card" novalidate>
        @csrf

        <div class="form-group">
            <label for="email">Email</label>
            <input type="email" id="email" name="email" value="{{ old('email') }}" placeholder="petugas@bpbd.go.id">
            @error('email') <small class="error">{{ $message }}</small> @enderror
        </div>

        <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" name="password">
            @error('password') <small class="error">{{ $message }}</small> @enderror
        </div>

        <div class="form-group">
            <label><input type="checkbox" name="remember" style="width:auto"> Ingat saya</label>
        </div>

        <button type="submit" class="btn">Login</button>
    </form>

@endsection