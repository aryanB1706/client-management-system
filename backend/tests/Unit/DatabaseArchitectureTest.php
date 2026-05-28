<?php

namespace Tests\Unit;

use Tests\TestCase;
use App\Models\User;
use App\Models\Client;
use App\Models\Project;
use App\Models\Note;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Database\Factories\ClientFactory;
use Database\Factories\ProjectFactory;
use Database\Factories\NoteFactory;

class DatabaseArchitectureTest extends TestCase
{
    /**
     * Test User model relationships.
     */
    public function test_user_relationships(): void
    {
        $user = new User();
        
        $this->assertTrue(method_exists($user, 'clients'), 'User model is missing clients() relationship method.');
        $relation = $user->clients();
        $this->assertInstanceOf(HasMany::class, $relation);
        $this->assertInstanceOf(Client::class, $relation->getRelated());
    }

    /**
     * Test Client model relationships and attributes.
     */
    public function test_client_relationships_and_attributes(): void
    {
        $client = new Client();
        
        // Relationships
        $this->assertTrue(method_exists($client, 'user'), 'Client model is missing user() relationship method.');
        $userRelation = $client->user();
        $this->assertInstanceOf(BelongsTo::class, $userRelation);
        $this->assertInstanceOf(User::class, $userRelation->getRelated());

        $this->assertTrue(method_exists($client, 'projects'), 'Client model is missing projects() relationship method.');
        $projectRelation = $client->projects();
        $this->assertInstanceOf(HasMany::class, $projectRelation);
        $this->assertInstanceOf(Project::class, $projectRelation->getRelated());
        
        // Fillable
        $fillable = $client->getFillable();
        $this->assertContains('user_id', $fillable);
        $this->assertContains('full_name', $fillable);
        $this->assertContains('phone_number', $fillable);
        $this->assertContains('email', $fillable);
        $this->assertContains('company_name', $fillable);
        $this->assertContains('address', $fillable);
    }

    /**
     * Test Project model relationships, attributes, and casts.
     */
    public function test_project_relationships_attributes_and_casts(): void
    {
        $project = new Project();
        
        // Relationships
        $this->assertTrue(method_exists($project, 'client'), 'Project model is missing client() relationship method.');
        $clientRelation = $project->client();
        $this->assertInstanceOf(BelongsTo::class, $clientRelation);
        $this->assertInstanceOf(Client::class, $clientRelation->getRelated());

        $this->assertTrue(method_exists($project, 'notes'), 'Project model is missing notes() relationship method.');
        $notesRelation = $project->notes();
        $this->assertInstanceOf(HasMany::class, $notesRelation);
        $this->assertInstanceOf(Note::class, $notesRelation->getRelated());
        
        // Fillable
        $fillable = $project->getFillable();
        $this->assertContains('client_id', $fillable);
        $this->assertContains('name', $fillable);
        $this->assertContains('quotation_amount', $fillable);
        $this->assertContains('advance_paid', $fillable);
        $this->assertContains('duration', $fillable);
        $this->assertContains('status', $fillable);
        $this->assertContains('description', $fillable);

        // Casts
        $casts = $project->getCasts();
        $this->assertEquals('decimal:2', $casts['quotation_amount'] ?? null);
        $this->assertEquals('decimal:2', $casts['advance_paid'] ?? null);
        $this->assertEquals('decimal:2', $casts['remaining_amount'] ?? null);
    }

    /**
     * Test Note model relationships and attributes.
     */
    public function test_note_relationships_and_attributes(): void
    {
        $note = new Note();
        
        // Relationships
        $this->assertTrue(method_exists($note, 'project'), 'Note model is missing project() relationship method.');
        $projectRelation = $note->project();
        $this->assertInstanceOf(BelongsTo::class, $projectRelation);
        $this->assertInstanceOf(Project::class, $projectRelation->getRelated());
        
        // Fillable
        $fillable = $note->getFillable();
        $this->assertContains('project_id', $fillable);
        $this->assertContains('text', $fillable);
    }

    /**
     * Test Factories are properly configured.
     */
    public function test_factories_exist(): void
    {
        $clientFactory = Client::factory();
        $this->assertInstanceOf(ClientFactory::class, $clientFactory);

        $projectFactory = Project::factory();
        $this->assertInstanceOf(ProjectFactory::class, $projectFactory);

        $noteFactory = Note::factory();
        $this->assertInstanceOf(NoteFactory::class, $noteFactory);
    }
}
