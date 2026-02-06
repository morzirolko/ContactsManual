# ContactsManual

ContactsManual is a simple full-stack ASP.NET Core (MVC + Web API) contacts management app with SQLite persistence. It demonstrates RESTful CRUD endpoints, Entity Framework Core data access, and a minimal Razor/JS frontend.

## Features

- RESTful API for contacts (GET, POST, PUT, DELETE)
- Entity Framework Core with SQLite database
- Async operations for scalable I/O
- MVC structure with Razor views and static assets
- Dependency injection and basic error handling (concurrency)
- Includes EF Core migrations

## Tech Stack

- .NET 9.0 (C#)
- ASP.NET Core MVC & Web API
- Entity Framework Core (SQLite)
- HTML/CSS/JavaScript (wwwroot)

## Quick Start (Windows PowerShell)

Prerequisites: .NET 9 SDK installed. Optional: `dotnet-ef` tool for migrations.

```powershell
# restore and build
dotnet restore
dotnet build

# (optional) install EF Core CLI if not present
dotnet tool install --global dotnet-ef --version 9.*

# apply migrations to create SQLite DB (uses Migrations folder)
dotnet ef database update

# run the app
dotnet run
```

The app runs on https://localhost:5284 (or the port shown in console).

SQLite DB file: `contacts.db` (created in project root / working directory).

## Database / Migrations

- Migrations live in the `Migrations/` folder (existing migration: `20260114204220_InitialCreate`).
- The `ContactsContext` configures SQLite and the `Contact` model includes:
  - `ContactId` (int), `Name` (string), `MobilePhone` (string), `JobTitle` (string?), `BirthDate` (DateTime)

## API Endpoints

Base path: `/api/contacts`

- GET all contacts
  - GET /api/contacts
  - curl:
    ```bash
    curl https://localhost:5001/api/contacts
    ```
- GET single contact
  - GET /api/contacts/{id}
- Create contact
  - POST /api/contacts
  - Body example:
    ```json
    {
      "name": "Jane Doe",
      "mobilePhone": "+123456789",
      "jobTitle": "Engineer",
      "birthDate": "1990-01-01T00:00:00"
    }
    ```
- Update contact
  - PUT /api/contacts/{id}
- Delete contact
  - DELETE /api/contacts/{id}

Responses use standard HTTP status codes (201 Created, 204 No Content, 400 Bad Request, 404 Not Found).

## Frontend

- Razor views in `Views/` (Home/Index)
- Static assets in `wwwroot/` (CSS and JS). The frontend can consume the API endpoints in `ContactsController`.
