<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Models\Project;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    use ApiResponse;

    /**
     * Display a listing of the authenticated user's projects.
     * Scoped through their clients.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = auth()->user()->projects();

        if ($request->has('client_id')) {
            $query->where('client_id', $request->input('client_id'));
        }

        if ($request->has('status')) {
            $query->where('status', $request->input('status'));
        }

        $projects = $query->paginate($request->input('per_page', 10));

        return $this->successResponse('Projects retrieved successfully.', [
            'items' => $projects->items(),
            'pagination' => [
                'current_page' => $projects->currentPage(),
                'last_page' => $projects->lastPage(),
                'per_page' => $projects->perPage(),
                'total' => $projects->total(),
            ]
        ], 200);
    }

    /**
     * Store a newly created project.
     * Validates client ownership dynamically.
     *
     * @param StoreProjectRequest $request
     * @return JsonResponse
     */
    public function store(StoreProjectRequest $request): JsonResponse
    {
        // Strictly verify that the Client belongs to the authenticated User
        $client = auth()->user()->clients()->findOrFail($request->client_id);

        $project = $client->projects()->create($request->validated());

        // Refresh model to get calculated database attributes like remaining_amount
        $project->refresh();

        return $this->successResponse('Project created successfully.', $project, 201);
    }

    /**
     * Display the specified project.
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        $project = auth()->user()->projects()->findOrFail($id);

        return $this->successResponse('Project retrieved successfully.', $project, 200);
    }

    /**
     * Update the specified project.
     *
     * @param UpdateProjectRequest $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(UpdateProjectRequest $request, int $id): JsonResponse
    {
        $project = auth()->user()->projects()->findOrFail($id);
        
        $data = $request->validated();

        // If client_id is being changed, verify ownership of the new client
        if (isset($data['client_id'])) {
            auth()->user()->clients()->findOrFail($data['client_id']);
        }

        // Perform custom math verification to ensure advance_paid <= quotation_amount
        $quotationAmount = $request->input('quotation_amount', $project->quotation_amount);
        $advancePaid = $request->input('advance_paid', $project->advance_paid);

        if ($advancePaid > $quotationAmount) {
            return $this->errorResponse('Validation Error.', [
                'advance_paid' => ['The advance paid cannot be greater than the quotation amount.']
            ], 422);
        }

        $project->update($data);
        $project->refresh();

        return $this->successResponse('Project updated successfully.', $project, 200);
    }

    /**
     * Remove the specified project from storage.
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        $project = auth()->user()->projects()->findOrFail($id);
        $project->delete();

        return $this->successResponse('Project deleted successfully.', (object)[], 200);
    }
}
