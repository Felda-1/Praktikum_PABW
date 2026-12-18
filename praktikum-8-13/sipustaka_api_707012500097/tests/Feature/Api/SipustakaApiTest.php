<?php

namespace Tests\Feature\Api;

use App\Models\Book;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SipustakaApiTest extends TestCase
{
    use RefreshDatabase;

    private function withApiToken(string $token): static
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($token);
    }

    public function test_register_login_logout_memakai_token_sanctum(): void
    {
        $register = $this->postJson('/api/register', [
            'name' => 'Peminjam Uji',
            'email' => 'peminjam@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertCreated()
            ->assertJsonPath('data.token_type', 'Bearer');

        $token = $register->json('data.token');
        $user = User::where('email', 'peminjam@example.com')->firstOrFail();
        $this->assertTrue(Hash::check('password123', $user->password));

        $this->withApiToken($token)->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'peminjam@example.com');

        $this->postJson('/api/login', [
            'email' => 'peminjam@example.com',
            'password' => 'salah',
        ])->assertStatus(401);

        $login = $this->postJson('/api/login', [
            'email' => 'peminjam@example.com',
            'password' => 'password123',
        ])->assertOk();

        $this->withApiToken($login->json('data.token'))->postJson('/api/logout')->assertOk();
        $this->withApiToken($login->json('data.token'))->getJson('/api/me')->assertStatus(401);
    }

    public function test_crud_buku_dengan_cover_privat(): void
    {
        Storage::fake('local');

        $user = User::factory()->create();
        $token = $user->createToken('test')->plainTextToken;

        $this->postJson('/api/books', [
            'judul' => 'Buku Tanpa Token',
            'penulis' => 'A',
            'penerbit' => 'B',
            'tahun_terbit' => 2024,
            'stok' => 1,
        ])->assertStatus(401);

        $create = $this->withApiToken($token)->post('/api/books', [
            'judul' => 'Buku Pertama',
            'penulis' => 'Penulis Satu',
            'penerbit' => 'Penerbit Satu',
            'tahun_terbit' => 2024,
            'stok' => 4,
            'cover' => UploadedFile::fake()->image('cover-pertama.jpg', 100, 100),
        ])->assertCreated()
            ->assertJsonPath('data.judul', 'Buku Pertama');

        $bookId = $create->json('data.id');
        $oldCover = $create->json('data.cover');
        $this->assertStringStartsWith('covers/', $oldCover);
        Storage::disk('local')->assertExists($oldCover);

        $this->getJson("/api/books/{$bookId}")->assertOk()->assertJsonPath('data.judul', 'Buku Pertama');
        $this->getJson("/api/books/{$bookId}/cover")->assertOk();

        $update = $this->withApiToken($token)->put("/api/books/{$bookId}", [
            'judul' => 'Buku Pertama Diperbarui',
            'penulis' => 'Penulis Satu',
            'penerbit' => 'Penerbit Satu',
            'tahun_terbit' => 2024,
            'stok' => 5,
            'cover' => UploadedFile::fake()->image('cover-baru.png', 100, 100),
        ])->assertOk();

        $newCover = $update->json('data.cover');
        $this->assertNotSame($oldCover, $newCover);
        Storage::disk('local')->assertMissing($oldCover);
        Storage::disk('local')->assertExists($newCover);

        $this->withApiToken($token)->put("/api/books/{$bookId}", [
            'judul' => 'Buku Pertama Diperbarui',
            'penulis' => 'Penulis Satu',
            'penerbit' => 'Penerbit Satu',
            'tahun_terbit' => 2024,
            'stok' => 6,
        ])->assertOk();
        Storage::disk('local')->assertExists($newCover);

        $this->withApiToken($token)->delete("/api/books/{$bookId}")->assertOk();
        Storage::disk('local')->assertMissing($newCover);
        $this->assertDatabaseMissing('books', ['id' => $bookId]);
    }

    public function test_validasi_buku_422_dan_cover_tidak_valid(): void
    {
        Storage::fake('local');

        $user = User::factory()->create();
        $token = $user->createToken('test')->plainTextToken;

        $this->withApiToken($token)->postJson('/api/books', [
            'judul' => '',
            'penulis' => '',
            'penerbit' => '',
            'tahun_terbit' => 'bukan-angka',
            'stok' => -1,
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['judul', 'penulis', 'penerbit', 'tahun_terbit', 'stok']);

        $this->withApiToken($token)->post('/api/books', [
            'judul' => 'Buku Cover Salah',
            'penulis' => 'Penulis',
            'penerbit' => 'Penerbit',
            'tahun_terbit' => 2024,
            'stok' => 1,
            'cover' => UploadedFile::fake()->create('cover.pdf', 100, 'application/pdf'),
        ])->assertStatus(422)->assertJsonValidationErrors(['cover']);

        $this->withApiToken($token)->post('/api/books', [
            'judul' => 'Buku Cover Besar',
            'penulis' => 'Penulis',
            'penerbit' => 'Penerbit',
            'tahun_terbit' => 2024,
            'stok' => 1,
            'cover' => UploadedFile::fake()->image('cover-besar.jpg')->size(2049),
        ])->assertStatus(422)->assertJsonValidationErrors(['cover']);
    }

    public function test_crud_peminjaman_dan_otorisasi_kepemilikan(): void
    {
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();
        $token1 = $user1->createToken('test')->plainTextToken;
        $token2 = $user2->createToken('test')->plainTextToken;
        $book = Book::create([
            'judul' => 'Buku Pinjam',
            'penulis' => 'Penulis',
            'penerbit' => 'Penerbit',
            'tahun_terbit' => 2024,
            'stok' => 2,
        ]);

        $create = $this->withApiToken($token1)->postJson('/api/loans', [
            'book_id' => $book->id,
            'tanggal_pinjam' => '2026-12-18',
            'tanggal_kembali' => null,
            'status' => 'Dipinjam',
        ])->assertCreated();

        $loanId = $create->json('data.id');
        $this->assertDatabaseHas('loans', ['id' => $loanId, 'user_id' => $user1->id]);

        $this->withApiToken($token2)->getJson("/api/loans/{$loanId}")->assertStatus(403);
        $this->withApiToken($token2)->putJson("/api/loans/{$loanId}", [
            'book_id' => $book->id,
            'tanggal_pinjam' => '2026-12-18',
            'tanggal_kembali' => '2026-12-20',
            'status' => 'Dikembalikan',
        ])->assertStatus(403);
        $this->withApiToken($token2)->deleteJson("/api/loans/{$loanId}")->assertStatus(403);

        $this->withApiToken($token1)->getJson('/api/loans')->assertOk()->assertJsonCount(1, 'data');
        $this->withApiToken($token2)->getJson('/api/loans')->assertOk()->assertJsonCount(0, 'data');

        $this->withApiToken($token1)->putJson("/api/loans/{$loanId}", [
            'book_id' => $book->id,
            'tanggal_pinjam' => '2026-12-18',
            'tanggal_kembali' => '2026-12-20',
            'status' => 'Dikembalikan',
        ])->assertOk()->assertJsonPath('data.status', 'Dikembalikan');

        $this->withApiToken($token1)->deleteJson("/api/loans/{$loanId}")->assertOk();
        $this->assertDatabaseMissing('loans', ['id' => $loanId]);
    }

    public function test_validasi_peminjaman_422(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test')->plainTextToken;

        $this->withApiToken($token)->postJson('/api/loans', [
            'book_id' => 99999,
            'tanggal_pinjam' => 'bukan-tanggal',
            'status' => 'Dipinjam',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['book_id', 'tanggal_pinjam']);
    }
}
