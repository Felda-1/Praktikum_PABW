@extends('layouts.app')

@section('title', 'Profil Petugas')
@section('judul', 'Profil Petugas')

@section('content')
    <div class="card form-card">
        <table class="detail-table">
            <tr>
                <th>Nama</th>
                <td>{{ $user->name }}</td>
            </tr>
            <tr>
                <th>Email</th>
                <td>{{ $user->email }}</td>
            </tr>
            <tr>
                <th>Akun Dibuat</th>
                <td>{{ $user->created_at->timezone('Asia/Jakarta')->format('d-m-Y H:i') }} WIB</td>
            </tr>
        </table>
    </div>
@endsection