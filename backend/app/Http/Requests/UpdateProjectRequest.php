<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProjectRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'client_id' => 'sometimes|required|integer|exists:clients,id',
            'name' => 'sometimes|required|string|max:255',
            'quotation_amount' => 'sometimes|required|numeric|min:0',
            'advance_paid' => 'sometimes|required|numeric|min:0',
            'duration' => 'sometimes|required|string|max:255',
            'status' => 'sometimes|required|string|in:Pending,In Progress,Completed',
            'description' => 'nullable|string',
        ];
    }
}
