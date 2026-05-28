<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreClientRequest;
use App\Http\Requests\UpdateClientRequest;
use App\Models\Client;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClientController extends Controller
{
    use ApiResponse;

    /**
     * Display a listing of the authenticated user's clients.
     * Supports search ('q') and pagination.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = auth()->user()->clients();

        if ($request->filled('q')) {
            $search = $request->input('q');
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                  ->orWhere('company_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Standard pagination (10 clients per page)
        $clients = $query->paginate($request->input('per_page', 10));

        return $this->successResponse('Clients retrieved successfully.', [
            'items' => $clients->items(),
            'pagination' => [
                'current_page' => $clients->currentPage(),
                'last_page' => $clients->lastPage(),
                'per_page' => $clients->perPage(),
                'total' => $clients->total(),
            ]
        ], 200);
    }

    /**
     * Store a newly created client.
     *
     * @param StoreClientRequest $request
     * @return JsonResponse
     */
    public function store(StoreClientRequest $request): JsonResponse
    {
        $client = auth()->user()->clients()->create($request->validated());

        return $this->successResponse('Client created successfully.', $client, 201);
    }

    /**
     * Display the specified client.
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        $client = auth()->user()->clients()->findOrFail($id);

        return $this->successResponse('Client retrieved successfully.', $client, 200);
    }

    /**
     * Update the specified client.
     *
     * @param UpdateClientRequest $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(UpdateClientRequest $request, int $id): JsonResponse
    {
        $client = auth()->user()->clients()->findOrFail($id);
        $client->update($request->validated());

        return $this->successResponse('Client updated successfully.', $client, 200);
    }

    /**
     * Remove the specified client from storage.
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        $client = auth()->user()->clients()->findOrFail($id);
        $client->delete();

        return $this->successResponse('Client deleted successfully.', (object)[], 200);
    }
}
