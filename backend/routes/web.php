<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// SECRET WEB MIGRATION TRIGGER FOR INFINITYFREE DEPLOYMENT (NO SSH TERMINAL ACCESS)
Route::get('/run-migrations-secret-xyz', function () {
    try {
        \Illuminate\Support\Facades\Artisan::call('migrate:fresh', ['--force' => true]);
        return "Migrations ran successfully! <br><br> Output: <pre>" . \Illuminate\Support\Facades\Artisan::output() . "</pre>";
    } catch (\Exception $e) {
        return "Error running migrations: " . $e->getMessage();
    }
});
