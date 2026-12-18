<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreBookRequest;
use App\Http\Requests\Api\UpdateBookRequest;
use App\Http\Resources\BookResource;
use App\Models\Book;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class BookController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));

        $books = Book::query()
            ->when($q !== '', function ($query) use ($q) {
                $query->where(function ($sub) use ($q) {
                    $sub->where('judul', 'like', "%{$q}%")
                        ->orWhere('penulis', 'like', "%{$q}%")
                        ->orWhere('penerbit', 'like', "%{$q}%");
                });
            })
            ->latest()
            ->paginate(10);

        return BookResource::collection($books)->response();
    }

    public function store(StoreBookRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('cover')) {
            $data['cover'] = $request->file('cover')->store('covers', 'local');
        }

        $book = Book::create($data);

        return response()->json([
            'message' => 'Buku berhasil ditambahkan.',
            'data' => new BookResource($book),
        ], 201);
    }

    public function show(Book $book): JsonResponse
    {
        return response()->json([
            'message' => 'Detail buku berhasil diambil.',
            'data' => new BookResource($book),
        ]);
    }

    public function update(UpdateBookRequest $request, Book $book): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('cover')) {
            if ($book->cover) {
                Storage::disk('local')->delete($book->cover);
            }
            $data['cover'] = $request->file('cover')->store('covers', 'local');
        } else {
            unset($data['cover']);
        }

        $book->update($data);

        return response()->json([
            'message' => 'Buku berhasil diperbarui.',
            'data' => new BookResource($book->fresh()),
        ]);
    }

    public function destroy(Book $book): JsonResponse
    {
        if ($book->cover) {
            Storage::disk('local')->delete($book->cover);
        }

        $book->delete();

        return response()->json(['message' => 'Buku berhasil dihapus.']);
    }

    public function cover(Book $book): StreamedResponse
    {
        abort_if(! $book->cover || ! Storage::disk('local')->exists($book->cover), 404, 'Cover tidak ditemukan.');

        return Storage::disk('local')->response($book->cover);
    }
}
