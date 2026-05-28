<?php

namespace Database\Factories;

use App\Models\Client;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $quotationAmount = fake()->randomFloat(2, 1000, 50000);
        $advancePaid = fake()->randomFloat(2, 0, $quotationAmount);

        return [
            'client_id' => Client::factory(),
            'name' => fake()->sentence(3),
            'quotation_amount' => $quotationAmount,
            'advance_paid' => $advancePaid,
            'duration' => fake()->randomElement(['1 month', '3 months', '6 months', '2 weeks']),
            'status' => fake()->randomElement(['Pending', 'In Progress', 'Completed']),
            'description' => fake()->paragraph(),
        ];
    }
}
