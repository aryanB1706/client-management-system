<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Support\Facades\Route;

class ApiRoutesArchitectureTest extends TestCase
{
    /**
     * Test public routes exist and map to AuthController.
     */
    public function test_public_routes_exist(): void
    {
        $routes = collect(Route::getRoutes()->getRoutes());

        // Check register route
        $registerRoute = $routes->first(fn ($route) => $route->uri() === 'api/register');
        $this->assertNotNull($registerRoute, 'API route api/register is not defined.');
        $this->assertContains('POST', $registerRoute->methods());
        $this->assertEquals('App\Http\Controllers\AuthController@register', $registerRoute->getActionName());

        // Check login route
        $loginRoute = $routes->first(fn ($route) => $route->uri() === 'api/login');
        $this->assertNotNull($loginRoute, 'API route api/login is not defined.');
        $this->assertContains('POST', $loginRoute->methods());
        $this->assertEquals('App\Http\Controllers\AuthController@login', $loginRoute->getActionName());
    }

    /**
     * Test protected routes are defined and require auth:sanctum.
     */
    public function test_protected_auth_routes(): void
    {
        $routes = collect(Route::getRoutes()->getRoutes());

        // Check logout route
        $logoutRoute = $routes->first(fn ($route) => $route->uri() === 'api/logout');
        $this->assertNotNull($logoutRoute, 'API route api/logout is not defined.');
        $this->assertContains('POST', $logoutRoute->methods());
        $this->assertEquals('App\Http\Controllers\AuthController@logout', $logoutRoute->getActionName());
        $this->assertContains('auth:sanctum', $logoutRoute->middleware());

        // Check Clients resource routes
        $hasClientsGet = $routes->contains(fn ($route) => $route->uri() === 'api/clients' && in_array('GET', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasClientsGet, 'Clients GET list route is missing or not protected by auth:sanctum.');

        $hasClientsPost = $routes->contains(fn ($route) => $route->uri() === 'api/clients' && in_array('POST', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasClientsPost, 'Clients POST store route is missing or not protected by auth:sanctum.');

        $hasClientsShow = $routes->contains(fn ($route) => $route->uri() === 'api/clients/{client}' && in_array('GET', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasClientsShow);

        $hasClientsPut = $routes->contains(fn ($route) => $route->uri() === 'api/clients/{client}' && (in_array('PUT', $route->methods()) || in_array('PATCH', $route->methods())) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasClientsPut);

        $hasClientsDelete = $routes->contains(fn ($route) => $route->uri() === 'api/clients/{client}' && in_array('DELETE', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasClientsDelete);

        // Check Projects resource routes
        $hasProjectsGet = $routes->contains(fn ($route) => $route->uri() === 'api/projects' && in_array('GET', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasProjectsGet, 'Projects GET list route is missing or not protected by auth:sanctum.');

        $hasProjectsPost = $routes->contains(fn ($route) => $route->uri() === 'api/projects' && in_array('POST', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasProjectsPost, 'Projects POST store route is missing or not protected by auth:sanctum.');

        $hasProjectsShow = $routes->contains(fn ($route) => $route->uri() === 'api/projects/{project}' && in_array('GET', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasProjectsShow);

        $hasProjectsPut = $routes->contains(fn ($route) => $route->uri() === 'api/projects/{project}' && (in_array('PUT', $route->methods()) || in_array('PATCH', $route->methods())) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasProjectsPut);

        $hasProjectsDelete = $routes->contains(fn ($route) => $route->uri() === 'api/projects/{project}' && in_array('DELETE', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasProjectsDelete);

        // Check Notes resource routes
        $hasNotesGet = $routes->contains(fn ($route) => $route->uri() === 'api/notes' && in_array('GET', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasNotesGet, 'Notes GET list route is missing or not protected by auth:sanctum.');

        $hasNotesPost = $routes->contains(fn ($route) => $route->uri() === 'api/notes' && in_array('POST', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasNotesPost, 'Notes POST store route is missing or not protected by auth:sanctum.');

        $hasNotesShow = $routes->contains(fn ($route) => $route->uri() === 'api/notes/{note}' && in_array('GET', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasNotesShow);

        $hasNotesPut = $routes->contains(fn ($route) => $route->uri() === 'api/notes/{note}' && (in_array('PUT', $route->methods()) || in_array('PATCH', $route->methods())) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasNotesPut);

        $hasNotesDelete = $routes->contains(fn ($route) => $route->uri() === 'api/notes/{note}' && in_array('DELETE', $route->methods()) && in_array('auth:sanctum', $route->middleware()));
        $this->assertTrue($hasNotesDelete);
    }
}
