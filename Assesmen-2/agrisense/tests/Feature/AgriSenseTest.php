<?php

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Laporan\Models\Laporan;
use Modules\Sensor\Models\Sensor;

function sensorPayload(array $overrides = []): array
{
    return array_merge([
        'nama_sensor' => 'Sensor Kelembapan Lahan 1',
        'jenis_sensor' => 'Kelembapan Tanah',
        'lokasi_lahan' => 'Desa Cikahuripan, Lembang',
        'deskripsi' => 'Sensor dipasang di blok A.',
        'ambang_batas' => 40,
    ], $overrides);
}

it('registers self-registered users as petani', function () {
    $this->post('/register', [
        'name' => 'Petani Baru',
        'email' => 'petanibaru@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertRedirect('/dashboard');

    expect(User::where('email', 'petanibaru@example.com')->first()->role)->toBe('petani');
});

it('seeds exactly one admin and one petani account', function () {
    $this->seed();

    expect(User::where('role', 'admin')->count())->toBe(1)
        ->and(User::where('role', 'petani')->count())->toBe(1)
        ->and(User::where('email', 'admin@agrisense.test')->first()->role)->toBe('admin')
        ->and(User::where('email', 'petani@agrisense.test')->first()->role)->toBe('petani');
});

it('requires authentication for dashboard, sensor, and laporan pages', function () {
    $this->get('/dashboard')->assertRedirect('/login');
    $this->get('/sensor')->assertRedirect('/login');
    $this->get('/laporan')->assertRedirect('/login');
});

it('shares role and renders role-specific dashboards', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $petani = User::factory()->create(['role' => 'petani']);
    $sensor = Sensor::create(sensorPayload());

    Laporan::create([
        'user_id' => $petani->id,
        'sensor_id' => $sensor->id,
        'deskripsi_laporan' => 'Pembacaan sensor tidak normal.',
    ]);

    $this->actingAs($admin)->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('role', 'admin')
            ->where('stats.sensor_count', 1)
            ->where('stats.laporan_count', 1)
            ->has('recent_laporans', 1));

    $this->actingAs($petani)->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('role', 'petani')
            ->where('stats.laporan_count', 1)
            ->has('laporans', 1));
});

it('allows admin to perform sensor crud and blocks petani with 403', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $petani = User::factory()->create(['role' => 'petani']);

    $this->actingAs($petani)->get('/sensor')->assertOk();
    $this->actingAs($petani)->get('/sensor/create')->assertForbidden();
    $this->actingAs($petani)->post('/sensor', sensorPayload())->assertForbidden();

    $this->actingAs($admin)->get('/sensor/create')->assertOk();

    $this->actingAs($admin)
        ->post('/sensor', sensorPayload())
        ->assertRedirect('/sensor')
        ->assertSessionHas('success');

    $sensor = Sensor::firstOrFail();
    expect($sensor->nama_sensor)->toBe('Sensor Kelembapan Lahan 1');

    $this->actingAs($petani)->get("/sensor/{$sensor->id}/edit")->assertForbidden();
    $this->actingAs($petani)->put("/sensor/{$sensor->id}", sensorPayload())->assertForbidden();
    $this->actingAs($petani)->delete("/sensor/{$sensor->id}")->assertForbidden();

    $this->actingAs($admin)->get("/sensor/{$sensor->id}/edit")->assertOk();
    $this->actingAs($admin)
        ->put("/sensor/{$sensor->id}", sensorPayload(['nama_sensor' => 'Sensor Diperbarui', 'ambang_batas' => 55]))
        ->assertRedirect('/sensor')
        ->assertSessionHas('success');

    expect($sensor->fresh()->nama_sensor)->toBe('Sensor Diperbarui')
        ->and($sensor->fresh()->ambang_batas)->toBe(55);

    $this->actingAs($admin)
        ->delete("/sensor/{$sensor->id}")
        ->assertRedirect('/sensor')
        ->assertSessionHas('success');

    expect(Sensor::find($sensor->id))->toBeNull();
});

it('validates sensor form requests', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)
        ->post('/sensor', [
            'nama_sensor' => '',
            'jenis_sensor' => '',
            'lokasi_lahan' => '',
            'ambang_batas' => 'bukan-angka',
        ])
        ->assertSessionHasErrors(['nama_sensor', 'jenis_sensor', 'lokasi_lahan', 'ambang_batas']);

    expect(Sensor::count())->toBe(0);
});

it('searches sensors and paginates ten per page', function () {
    $petani = User::factory()->create(['role' => 'petani']);

    for ($i = 1; $i <= 12; $i++) {
        Sensor::create(sensorPayload([
            'nama_sensor' => "Sensor Lahan {$i}",
            'lokasi_lahan' => $i === 12 ? 'Lembang Khusus' : 'Bandung',
        ]));
    }

    $this->actingAs($petani)->get('/sensor')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Sensor/Index')
            ->where('sensors.total', 12)
            ->where('sensors.per_page', 10)
            ->has('sensors.data', 10)
            ->where('filters.search', ''));

    $this->actingAs($petani)->get('/sensor?search=Khusus')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Sensor/Index')
            ->where('sensors.total', 1)
            ->where('sensors.data.0.lokasi_lahan', 'Lembang Khusus')
            ->where('filters.search', 'Khusus'));
});

it('lets petani create and update laporan with ajax json and file upload', function () {
    Storage::fake('public');

    $petani = User::factory()->create(['role' => 'petani']);
    $sensor = Sensor::create(sensorPayload());

    $file = UploadedFile::fake()->image('bukti-awal.jpg')->size(512);

    $this->actingAs($petani)
        ->postJson('/laporan', [
            'sensor_id' => $sensor->id,
            'deskripsi_laporan' => 'Sensor mengeluarkan pembacaan tidak wajar.',
            'file_bukti' => $file,
        ])
        ->assertCreated()
        ->assertJsonPath('message', 'Laporan berhasil dikirim.')
        ->assertJsonPath('laporan.nama_file', 'bukti-awal.jpg');

    $laporan = Laporan::firstOrFail();
    expect($laporan->user_id)->toBe($petani->id)
        ->and($laporan->sensor_id)->toBe($sensor->id)
        ->and($laporan->file_bukti)->not->toBeNull()
        ->and($laporan->file_url)->toStartWith('/storage/bukti-laporan/');

    $oldPath = $laporan->file_bukti;
    Storage::disk('public')->assertExists($oldPath);

    $newFile = UploadedFile::fake()->create('bukti-baru.pdf', 100, 'application/pdf');

    $this->actingAs($petani)
        ->post("/laporan/{$laporan->id}", [
            '_method' => 'PUT',
            'sensor_id' => $sensor->id,
            'deskripsi_laporan' => 'Laporan sudah diperbarui.',
            'file_bukti' => $newFile,
        ], ['Accept' => 'application/json'])
        ->assertOk()
        ->assertJsonPath('message', 'Laporan berhasil diperbarui.')
        ->assertJsonPath('laporan.nama_file', 'bukti-baru.pdf')
        ->assertJsonPath('laporan.deskripsi_laporan', 'Laporan sudah diperbarui.');

    $laporan->refresh();
    expect($laporan->file_bukti)->not->toBe($oldPath);

    Storage::disk('public')->assertMissing($oldPath);
    Storage::disk('public')->assertExists($laporan->file_bukti);
});

it('validates laporan upload type and size', function () {
    Storage::fake('public');

    $petani = User::factory()->create(['role' => 'petani']);
    $sensor = Sensor::create(sensorPayload());

    $this->actingAs($petani)
        ->postJson('/laporan', [
            'sensor_id' => $sensor->id,
            'deskripsi_laporan' => 'Bukti salah format.',
            'file_bukti' => UploadedFile::fake()->create('virus.exe', 10, 'application/x-msdownload'),
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('file_bukti');

    $this->actingAs($petani)
        ->postJson('/laporan', [
            'sensor_id' => $sensor->id,
            'deskripsi_laporan' => 'Bukti terlalu besar.',
            'file_bukti' => UploadedFile::fake()->image('besar.jpg')->size(3000),
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('file_bukti');

    $this->actingAs($petani)
        ->postJson('/laporan', [
            'sensor_id' => 99999,
            'deskripsi_laporan' => '',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['sensor_id', 'deskripsi_laporan']);

    expect(Laporan::count())->toBe(0);
});

it('limits petani to own laporan while admin can view and delete all', function () {
    Storage::fake('public');

    $admin = User::factory()->create(['role' => 'admin']);
    $petani = User::factory()->create(['role' => 'petani']);
    $petaniLain = User::factory()->create(['role' => 'petani']);
    $sensor = Sensor::create(sensorPayload());

    Storage::disk('public')->put('bukti-laporan/milik-petani.jpg', 'file');
    Storage::disk('public')->put('bukti-laporan/milik-lain.jpg', 'file');

    $own = Laporan::create([
        'user_id' => $petani->id,
        'sensor_id' => $sensor->id,
        'deskripsi_laporan' => 'Laporan milik petani.',
        'file_bukti' => 'bukti-laporan/milik-petani.jpg',
        'nama_file' => 'milik-petani.jpg',
    ]);

    $other = Laporan::create([
        'user_id' => $petaniLain->id,
        'sensor_id' => $sensor->id,
        'deskripsi_laporan' => 'Laporan petani lain.',
        'file_bukti' => 'bukti-laporan/milik-lain.jpg',
        'nama_file' => 'milik-lain.jpg',
    ]);

    $this->actingAs($petani)->get('/laporan')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Laporan/Index')
            ->where('role', 'petani')
            ->has('laporans', 1)
            ->where('laporans.0.id', $own->id));

    $this->actingAs($admin)->get('/laporan')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Laporan/Index')
            ->where('role', 'admin')
            ->has('laporans', 2));

    $this->actingAs($admin)
        ->postJson('/laporan', [
            'sensor_id' => $sensor->id,
            'deskripsi_laporan' => 'Admin tidak boleh membuat laporan.',
        ])
        ->assertForbidden();

    $this->actingAs($petani)
        ->post("/laporan/{$other->id}", [
            '_method' => 'PUT',
            'sensor_id' => $sensor->id,
            'deskripsi_laporan' => 'Mencoba mengubah laporan orang lain.',
        ], ['Accept' => 'application/json'])
        ->assertForbidden();

    $this->actingAs($petani)->deleteJson("/laporan/{$other->id}")->assertForbidden();

    $this->actingAs($admin)->deleteJson("/laporan/{$other->id}")
        ->assertOk()
        ->assertJsonPath('message', 'Laporan berhasil dihapus.');

    expect(Laporan::find($other->id))->toBeNull();
    Storage::disk('public')->assertMissing('bukti-laporan/milik-lain.jpg');
    Storage::disk('public')->assertExists('bukti-laporan/milik-petani.jpg');

    $this->actingAs($petani)->deleteJson("/laporan/{$own->id}")->assertOk();
    expect(Laporan::find($own->id))->toBeNull();
    Storage::disk('public')->assertMissing('bukti-laporan/milik-petani.jpg');
});

it('defines sensor and laporan relationships', function () {
    $petani = User::factory()->create(['role' => 'petani']);
    $sensor = Sensor::create(sensorPayload());

    $laporan = Laporan::create([
        'user_id' => $petani->id,
        'sensor_id' => $sensor->id,
        'deskripsi_laporan' => 'Relasi database.',
    ]);

    expect($laporan->sensor->id)->toBe($sensor->id)
        ->and($laporan->user->id)->toBe($petani->id)
        ->and($sensor->laporans()->count())->toBe(1);
});
