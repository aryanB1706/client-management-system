<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProjectRequest extends FormRequest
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
            'client_id' => 'required|integer|exists:clients,id',
            'name' => 'required|string|max:255',
            'quotation_amount' => 'required|numeric|min:0',
            'advance_paid' => 'required|numeric|min:0|lte:quotation_amount',
            'duration' => 'required|string|max:255',
            'status' => 'required|string|in:Pending,In Progress,Completed',
            'description' => 'nullable|string',
        ];
    }
}
