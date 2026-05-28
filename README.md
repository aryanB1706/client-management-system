# Client & Project Management Workspace

A comprehensive, secure, and modern workspace platform featuring a **Laravel 13 REST API backend** secured with **Laravel Sanctum** token-based authentication, and a **React Native Expo (SDK 56) mobile frontend** following **Clean Architecture** patterns.

---

## Technical Stack & Architecture

### Backend (Laravel 13 REST API)
- **Database Modeling**: Strict relational mapping (`User -> Clients -> Projects -> Notes`).
- **Dynamic Database Constraints**: Stored generated columns for real-time `remaining_amount` calculations (`quotation_amount - advance_paid`) at the database level.
- **API Token Security**: Laravel Sanctum bearer authentication protecting CRUD endpoints under strict multi-tenant owner checks.
- **Global Error Formatter**: Handled via custom global exception renderers in `bootstrap/app.php` mapping all validation, auth, and model not-found exceptions cleanly as `{ "success": false, "message": "...", "data": {} }`.

### Frontend (React Native Expo SDK 56)
- **Clean Architecture Folders**: Separated into logical boundaries:
  - `src/domain/`: Core entities (`User`, `Client`, `Project`, `Note`) and abstract repository boundaries.
  - `src/data/`: Axios apiClient, request/response interceptors, AsyncStorage adapters, and repository implementations.
  - `src/presentation/`: Global session provider (`AuthContext`), reusable UI primitives (`Input`, `Button`), and screens.
- **Global Interceptors**: An Axios request interceptor automatically attaches the Sanctum token from AsyncStorage to request headers (`Authorization: Bearer <token>`), while the response interceptor evicts credentials immediately upon 401 expiration.
- **Sleek UI Elements**: Created Login, Register, Client Add/Edit, Project Add/Edit (with dynamic reactive calculations and Custom Status Selector Modal), Notes History, and Client Details screens.

---

## 1. Laravel Backend Setup Instructions

### Prerequisites
- **PHP**: version `^8.3`
- **Composer**: version `^2.6+`
- **MySQL / MariaDB**

### Step-by-Step Installation
1. Open your terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install PHP package dependencies using Composer:
   ```bash
   composer install
   ```

3. Configure your Environment file:
   - Duplicate the example template:
     ```bash
     cp .env.example .env
     ```
   - Open `.env` and set up your database credentials (using MySQL as an example):
     ```env
     DB_CONNECTION=mysql
     DB_HOST=localhost
     DB_PORT=3306
     DB_DATABASE=client_management_db
     DB_USERNAME=root
     DB_PASSWORD=your_password
     ```
     Use `DB_HOST=localhost` when MySQL is running through the local Unix socket. Use `DB_HOST=127.0.0.1` only if your MySQL server is listening on TCP port `3306`.

4. Generate the application cryptographic key:
   ```bash
   php artisan key:generate
   ```

5. Run database migrations:
   ```bash
   php artisan migrate
   ```

6. Launch the Laravel development server:
   ```bash
   php artisan serve
   ```
   The backend API will now be running at `http://127.0.0.1:8000`.

### Running Automated Verification Tests
We have built a robust PHPUnit test suite validating all DB migrations, Eloquent relationships, castings, factories, routing paths, and authentication middlewares:
```bash
./vendor/bin/phpunit
```

---

## 2. React Native Expo Frontend Setup Instructions

### Prerequisites
- **Node.js**: version `^20.19.4 || ^22.13.0`
- **NPM**: version `^10.8+`
- **Expo Go App**: Installed on your physical Android or iOS device to run the app.

### Step-by-Step Installation
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install Node package dependencies:
   ```bash
   npm install
   ```

3. Configure Backend Connection Link:
   - Open `/src/data/api/apiClient.ts` in your text editor.
   - Locate the `DEFAULT_API_URL` variable:
     *(Note: The repository defaults to the live Render Production API so the provided APK works out of the box. If you wish to test locally, follow the localhost steps below.)*
     - **For Web Browser / iOS Simulator**: Set to `http://localhost:8000/api` or `http://127.0.0.1:8000/api`.
     - **For Android Emulator**: Set to `http://10.0.2.2:8000/api` (Android's internal link to host machine loopback).
     - **For Physical Mobile Device**: Set to your computer's local IP address (e.g. `http://192.168.1.100:8000/api`). Ensure your phone and computer are on the same Wi-Fi network.

4. Start the Expo bundler packager:
   ```bash
   npm run start
   ```

5. Scan and Run:
   - A QR Code will appear in your terminal.
   - Scan it using the camera app (iOS) or the Expo Go App (Android) to download and launch the premium app instantly on your phone!

### Running TypeScript Verification
We have executed strict type-checking across the entire compilation chain to ensure zero type errors:
```bash
npx tsc --noEmit
```

---

## 3. Local Database Schema Export Guide

If you need to export the local database schema structure into a migration-ready `.sql` file:

### Using the Helper Script
We have provided an executable bash script in the backend folder that automates this:
```bash
cd backend
./export-db.sh
```
This will prompt you for your password and save the database structure (tables, types, index keys) into `database_structure.sql`.

### Manual Command
Alternatively, execute the standard `mysqldump` command in your terminal:
```bash
mysqldump -u root -p --no-data client_management_db > database_structure.sql
```
*Note: The `--no-data` flag guarantees that only the schema structure (tables, columns, types, indexes) is exported, keeping data private.*

---

## 4. Postman API Testing & Export

We have provided a fully pre-configured Postman Collection file in the root workspace folder: `postman_collection.json`.

### How to Import
1. Open the Postman Desktop App.
2. Click the **Import** button in the top left.
3. Drag and drop the `postman_collection.json` file.
4. The collection **"Client & Project Management API"** will appear in your workspace containing:
   - Authentication folder (Register, Login, Logout)
   - Clients folder (List, Create, Show, Update, Delete)
   - Projects folder (List, Create, Show, Update, Delete)
   - Notes folder (List, Create, Show, Update, Delete)

### Pre-Configured Automation Features
- **Collection Variables**: Contains pre-set defaults like `{{baseUrl}}` (defaults to `http://127.0.0.1:8000/api`), `{{clientId}}`, `{{projectId}}`, and `{{noteId}}`.
- **Token Capture Script**: The **User Login** request includes a test script that automatically grabs the Sanctum token from the login response and saves it as a collection-wide variable `{{token}}`. All other protected resource requests automatically load this bearer token, enabling immediate, seamless testing out of the box!

---

## 5. Bonus Features Implemented

This project also includes the optional assessment bonus points:

- **Clean Architecture**: Frontend code is split into `domain`, `data`, and `presentation` layers for clear separation of entities, repositories, API implementations, storage, context, components, and screens.
- **Pagination**: Clients, projects, and notes APIs return paginated responses with `current_page`, `last_page`, `per_page`, and `total` metadata.
- **Search & Filters**: Client list supports keyword search by name, company, and email. Project list supports filtering by `client_id` and `status`.
- **Reusable Components**: Shared `Input` and `Button` components are used across forms for consistent UI and loading behavior.
- **Proper Error Handling**: Backend returns consistent JSON responses for validation, authentication, not-found, and success cases. Frontend displays validation/API errors through alerts and inline field messages where applicable.
- **Loading States**: Screens include loading indicators, submit states, pull-to-refresh, and pagination loading states.
- **Environment Configuration**: Backend database configuration is documented through `.env.example`, and frontend API base URL setup is explained for web, Android emulator, iOS simulator, and physical devices.
- **API Documentation**: A complete Postman collection is included with grouped authentication, client, project, and note endpoints.

---

## 6. Assessment Requirement Coverage

- **Authentication**: Register, login, logout, token-based protected routes using Laravel Sanctum.
- **Client Management**: Add, update, delete, list, detail view, and search.
- **Project Management**: Create, update, view details, change status, and auto-calculate remaining amount.
- **Notes Management**: Add notes and view notes history with timestamps.
- **Frontend Screens**: Login, register, dashboard/client list, add/edit client, client details, add/edit project, and notes screen.
- **Database Relationships**: `User -> Clients -> Projects -> Notes`.
- **Validation**: Required fields, email format, numeric fields, status values, and authentication validation.

---

## 7. Production Cloud Deployment (Render & Remote MySQL)

The Laravel backend is fully containerized and deployed in production on **Render** utilizing a **Secure Remote MySQL Database** (e.g., Aiven) to strictly fulfill the assessment's MySQL relational database requirements.

### Architecture Highlights
- **Docker Containerization**: Leverages a highly-optimized `php:8.3-apache` base image containing standard dependencies (`libpq-dev`, `libicu-dev`, `intl`, `gd`, `zip`, etc.) and URL rewriting (`mod_rewrite`) fully active.
- **Robust Build Pipeline**: Configured with `--no-scripts` and `--ignore-platform-reqs` during Docker compile-time to prevent boot crashes, moving Laravel package discovery and config caching safely to runtime.
- **Auto-Migrations at Startup**: When the container boots, it executes `php artisan migrate --force` and caches configurations automatically before launching the Apache web server.
- **Error Reporting**: Configured with `LOG_CHANNEL=stderr` which streams all PHP and Laravel runtime error stack traces directly into Render's logging system for immediate visibility.

### Production Environment Settings on Render
To deploy this setup or verify credentials, the following variables are configured under the **Environment** tab:
- `APP_ENV=production`
- `APP_DEBUG=false`
- `LOG_CHANNEL=stderr`
- `SESSION_DRIVER=cookie` (Stateless and highly available)
- `CACHE_STORE=file`
- `DB_CONNECTION=mysql`
- `DB_HOST=<Remote MySQL Host>`
- `DB_DATABASE=<Remote MySQL Database Name>`
- `DB_USERNAME=<Remote MySQL Username>`
- `DB_PASSWORD=<Remote MySQL Password>`
- `DB_PORT=3306`

