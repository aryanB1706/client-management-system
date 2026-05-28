<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreNoteRequest;
use App\Http\Requests\UpdateNoteRequest;
use App\Models\Note;
use App\Models\Project;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    use ApiResponse;

    /**
     * Display a listing of notes.
     * Filtered to only show notes of projects owned by the authenticated user.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $projectIds = auth()->user()->projects()->pluck('projects.id')->toArray();
        
        $query = Note::whereIn('project_id', $projectIds);

        if ($request->has('project_id')) {
            $projectId = (int) $request->input('project_id');
            if (!in_array($projectId, $projectIds)) {
                return $this->errorResponse('Unauthorized project access.', (object)[], 403);
            }
            $query->where('project_id', $projectId);
        }

        $notes = $query->latest()->paginate($request->input('per_page', 10));

        return $this->successResponse('Notes retrieved successfully.', [
            'items' => $notes->items(),
            'pagination' => [
                'current_page' => $notes->currentPage(),
                'last_page' => $notes->lastPage(),
                'per_page' => $notes->perPage(),
                'total' => $notes->total(),
            ]
        ], 200);
    }

    /**
     * Store a newly created note.
     *
     * @param StoreNoteRequest $request
     * @return JsonResponse
     */
    public function store(StoreNoteRequest $request): JsonResponse
    {
        // Strictly verify project ownership
        $project = auth()->user()->projects()->findOrFail($request->project_id);

        $note = $project->notes()->create($request->validated());

        return $this->successResponse('Note created successfully.', $note, 201);
    }

    /**
     * Display the specified note.
     *
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        $projectIds = auth()->user()->projects()->pluck('projects.id')->toArray();
        $note = Note::whereIn('project_id', $projectIds)->findOrFail($id);

        return $this->successResponse('Note retrieved successfully.', $note, 200);
    }

    /**
     * Update the specified note.
     *
     * @param UpdateNoteRequest $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(UpdateNoteRequest $request, int $id): JsonResponse
    {
        $projectIds = auth()->user()->projects()->pluck('projects.id')->toArray();
        $note = Note::whereIn('project_id', $projectIds)->findOrFail($id);

        $note->update($request->validated());

        return $this->successResponse('Note updated successfully.', $note, 200);
    }

    /**
     * Remove the specified note from storage.
     *
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        $projectIds = auth()->user()->projects()->pluck('projects.id')->toArray();
        $note = Note::whereIn('project_id', $projectIds)->findOrFail($id);

        $note->delete();

        return $this->successResponse('Note deleted successfully.', (object)[], 200);
    }
}
