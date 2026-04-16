Profiles API — HNG Stage 1
A REST API that accepts a name, enriches it using three external APIs (Genderize, Agify, Nationalize), classifies the result, and persists it in PostgreSQL.
Stack

Runtime: Node.js + TypeScript
Framework: Express
ORM: TypeORM
Database: PostgreSQL


Local Setup
1. Clone and install
git bash clone <repo-url>
cd profiles-api
npm install
2. Configure environment
bashcp .env.example .env
Fill in your PostgreSQL credentials in .env:
envPORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=yourpassword
DB_NAME=profiles_db
NODE_ENV=development
3. Create the database
sqlCREATE DATABASE profiles_db;
4. Run in development
bashnpm run dev
The server starts at http://localhost:3000.
TypeORM will auto-sync the schema in development (synchronize: true).

API Endpoints
POST /api/profiles
Creates a new profile by enriching a name via external APIs.
Request body:
json{ "name": "ella" }
Success (201):
json{
  "status": "success",
  "data": {
    "id": "...",
    "name": "ella",
    "gender": "female",
    "gender_probability": 0.99,
    "sample_size": 1234,
    "age": 46,
    "age_group": "adult",
    "country_id": "DRC",
    "country_probability": 0.85,
    "created_at": "2026-04-01T12:00:00.000Z"
  }
}
If name already exists (200):
json{
  "status": "success",
  "message": "Profile already exists",
  "data": { ... }
}

GET /api/profiles
Returns all profiles. Supports optional filters (case-insensitive):

gender — e.g. ?gender=male
country_id — e.g. ?country_id=NG
age_group — e.g. ?age_group=adult

Response (200):
json{
  "status": "success",
  "count": 2,
  "data": [ ... ]
}

GET /api/profiles/:id
Returns a single profile by UUID.

DELETE /api/profiles/:id
Deletes a profile. Returns 204 No Content.

Classification Rules
Age RangeGroup0–12child13–19teenager20–59adult60+senior
Nationality is the country with the highest probability from the Nationalize API.

Error Responses
json{ "status": "error", "message": "<description>" }
CodeMeaning400Missing or empty name404Profile not found422Invalid type (name not a string)502External API returned invalid data500Internal server error

Deployment (Railway)

Push code to GitHub
Create a new Railway project → Deploy from GitHub repo
Add a PostgreSQL plugin in Railway
Set environment variables (Railway auto-injects DATABASE_URL — or set individual DB_* vars)
Set NODE_ENV=production