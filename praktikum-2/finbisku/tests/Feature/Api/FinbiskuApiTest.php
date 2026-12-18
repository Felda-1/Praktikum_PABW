<?php

namespace Tests\Feature\Api;

use App\Models\Business;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Modules\Keuangan\Models\Keuangan;
use Tests\TestCase;

class FinbiskuApiTest extends TestCase
{
    use RefreshDatabase;

    private function withApiToken(string $token): static
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($token);
    }

    public function test_register_login_logout_dan_role_user(): void
    {
        $register = $this->postJson('/api/register', [
            'name' => 'Pengguna API',
            'email' => 'api@finbisku.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertCreated()
            ->assertJsonPath('data.user.role', 'user');

        $token = $register->json('data.token');

        $this->withApiToken($token)->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'api@finbisku.test');

        $this->postJson('/api/login', [
            'email' => 'api@finbisku.test',
            'password' => 'password123',
        ])->assertOk();

        $this->withApiToken($token)->postJson('/api/logout')->assertOk();
        $this->withApiToken($token)->getJson('/api/me')->assertStatus(401);
    }

    public function test_crud_business_dengan_upload_dan_otorisasi(): void
    {
        Storage::fake('public');

        $owner = User::factory()->create(['role' => 'user']);
        $other = User::factory()->create(['role' => 'user']);
        $admin = User::factory()->create(['role' => 'admin']);
        $ownerToken = $owner->createToken('test')->plainTextToken;
        $otherToken = $other->createToken('test')->plainTextToken;
        $adminToken = $admin->createToken('test')->plainTextToken;

        $create = $this->withApiToken($ownerToken)->post('/api/v1/businesses', [
            'nama' => 'Usaha API',
            'jenis' => 'Kuliner',
            'kota' => 'Bandung',
            'alamat' => 'Jl. Uji No. 1',
            'no_telepon' => '08123456789',
            'email' => 'usaha.api@finbisku.test',
            'deskripsi' => 'Usaha untuk pengujian API.',
            'foto' => UploadedFile::fake()->image('usaha.jpg', 100, 100),
        ])->assertCreated()
            ->assertJsonPath('data.nama', 'Usaha API');

        $businessId = $create->json('data.id');
        $oldFoto = $create->json('data.foto');
        $this->assertStringStartsWith('businesses/', $oldFoto);
        Storage::disk('public')->assertExists($oldFoto);

        $this->withApiToken($ownerToken)->getJson('/api/v1/businesses')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->withApiToken($otherToken)->getJson("/api/v1/businesses/{$businessId}")->assertStatus(403);
        $this->withApiToken($otherToken)->deleteJson("/api/v1/businesses/{$businessId}")->assertStatus(403);

        $this->withApiToken($adminToken)->getJson("/api/v1/businesses/{$businessId}")->assertOk();

        $update = $this->withApiToken($ownerToken)->put("/api/v1/businesses/{$businessId}", [
            'nama' => 'Usaha API Diperbarui',
            'jenis' => 'Jasa',
            'kota' => 'Bandung',
            'foto' => UploadedFile::fake()->image('usaha-baru.png', 100, 100),
        ])->assertOk();

        $newFoto = $update->json('data.foto');
        Storage::disk('public')->assertMissing($oldFoto);
        Storage::disk('public')->assertExists($newFoto);

        $this->withApiToken($ownerToken)->put("/api/v1/businesses/{$businessId}", [
            'nama' => 'Usaha API Diperbarui',
            'jenis' => 'Jasa',
            'kota' => 'Bandung',
        ])->assertOk();
        Storage::disk('public')->assertExists($newFoto);

        $this->withApiToken($ownerToken)->deleteJson("/api/v1/businesses/{$businessId}")->assertOk();
        Storage::disk('public')->assertMissing($newFoto);
        $this->assertDatabaseMissing('businesses', ['id' => $businessId]);
    }

    public function test_validasi_business_422(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test')->plainTextToken;

        $this->withApiToken($token)->postJson('/api/v1/businesses', [
            'nama' => '',
            'jenis' => 'Tidak Ada',
            'kota' => '',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['nama', 'jenis', 'kota', 'foto']);
    }

    public function test_crud_keuangan_dengan_upload_dan_otorisasi(): void
    {
        Storage::fake('public');

        $owner = User::factory()->create(['role' => 'user']);
        $other = User::factory()->create(['role' => 'user']);
        $ownerToken = $owner->createToken('test')->plainTextToken;
        $otherToken = $other->createToken('test')->plainTextToken;

        $business = Business::create([
            'user_id' => $owner->id,
            'nama' => 'Usaha Pemilik',
            'jenis' => 'Kuliner',
            'kota' => 'Bandung',
            'foto' => 'businesses/usaha.jpg',
        ]);

        $create = $this->withApiToken($ownerToken)->post('/api/v1/keuangans', [
            'business_id' => $business->id,
            'jenis' => 'pemasukan',
            'kategori' => 'Penjualan',
            'jumlah' => 150000,
            'tanggal' => '2026-12-18',
            'keterangan' => 'Penjualan harian',
            'bukti' => UploadedFile::fake()->create('bukti.pdf', 100, 'application/pdf'),
        ])->assertCreated()
            ->assertJsonPath('data.business_id', $business->id);

        $keuanganId = $create->json('data.id');
        $oldBukti = $create->json('data.bukti');
        $this->assertStringStartsWith('keuangan/', $oldBukti);
        Storage::disk('public')->assertExists($oldBukti);

        $this->withApiToken($ownerToken)->getJson('/api/v1/keuangans')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->withApiToken($otherToken)->getJson("/api/v1/keuangans/{$keuanganId}")->assertStatus(403);
        $this->withApiToken($otherToken)->deleteJson("/api/v1/keuangans/{$keuanganId}")->assertStatus(403);
        $this->withApiToken($otherToken)->getJson('/api/v1/keuangans')->assertOk()->assertJsonCount(0, 'data');

        $update = $this->withApiToken($ownerToken)->put("/api/v1/keuangans/{$keuanganId}", [
            'business_id' => $business->id,
            'jenis' => 'pengeluaran',
            'kategori' => 'Bahan baku',
            'jumlah' => 50000,
            'tanggal' => '2026-12-18',
            'bukti' => UploadedFile::fake()->image('bukti-baru.png', 100, 100),
        ])->assertOk();

        $newBukti = $update->json('data.bukti');
        Storage::disk('public')->assertMissing($oldBukti);
        Storage::disk('public')->assertExists($newBukti);

        $this->withApiToken($ownerToken)->deleteJson("/api/v1/keuangans/{$keuanganId}")->assertOk();
        Storage::disk('public')->assertMissing($newBukti);
        $this->assertDatabaseMissing('transactions', ['id' => $keuanganId]);
    }

    public function test_validasi_keuangan_422(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test')->plainTextToken;

        $this->withApiToken($token)->postJson('/api/v1/keuangans', [
            'business_id' => 99999,
            'jenis' => 'salah',
            'kategori' => '',
            'jumlah' => 0,
            'tanggal' => 'bukan-tanggal',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['business_id', 'jenis', 'kategori', 'jumlah', 'tanggal', 'bukti']);
    }
}
