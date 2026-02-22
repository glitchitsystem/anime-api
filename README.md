# Anime API + React Client

A full-stack app for managing your favorite anime. Built with Express.js (REST API) and React + Vite (frontend).

## Project Structure

```
App/
  api/        Express REST API (port 3001)
  client/     React frontend (port 5173)
```

---

## Setup

### Requirements

- Node.js 18+

### 1. Install API dependencies

```bash
cd App/api
npm install
```

### 2. Install client dependencies

```bash
cd App/client
npm install
```

---

## Running the App

You need two terminals running at the same time.

### Terminal 1 — Start the API

```bash
cd App/api
npm run dev
```

API is available at `http://localhost:3001`

For production (no auto-reload):

```bash
npm start
```

### Terminal 2 — Start the React client

```bash
cd App/client
npm run dev
```

Open `http://localhost:5173` in a browser.

---

## Swagger UI

Interactive API documentation is built into the server. Once the API is running, open:

```
http://localhost:3001/api-docs
```

From there you can read every endpoint's description, see the full request/response schemas, and execute live requests directly in the browser — no Postman required for quick checks.

The raw OpenAPI 3.0 JSON spec is also available at:

```
http://localhost:3001/api-docs.json
```

Use this URL to import the spec into Postman, Insomnia, or any other tool that accepts an OpenAPI file.

---

## API Reference

Base URL: `http://localhost:3001`

### Anime Object

```json
{
  "id": 1,
  "title": "Fullmetal Alchemist: Brotherhood",
  "genre": "Action, Adventure",
  "rating": 10,
  "status": "completed",
  "notes": "Peak fiction."
}
```

Valid status values: `watching`, `completed`, `plan-to-watch`, `dropped`

Rating: integer 1–10

---

### Endpoints

| Method | Route      | Description        |
| ------ | ---------- | ------------------ |
| GET    | /anime     | Get all anime      |
| GET    | /anime/:id | Get anime by ID    |
| POST   | /anime     | Add new anime      |
| PUT    | /anime/:id | Update anime by ID |
| DELETE | /anime/:id | Delete anime by ID |

---

### GET /anime

```bash
curl http://localhost:3001/anime
```

Response: array of anime objects.

---

### GET /anime/:id

```bash
curl http://localhost:3001/anime/1
```

---

### POST /anime

```bash
curl -X POST http://localhost:3001/anime \
  -H "Content-Type: application/json" \
  -d '{"title":"Naruto","genre":"Action, Shonen","rating":8,"status":"completed","notes":"Classic."}'
```

Required field: `title`

---

### PUT /anime/:id

```bash
curl -X PUT http://localhost:3001/anime/1 \
  -H "Content-Type: application/json" \
  -d '{"rating":9,"status":"completed"}'
```

Only include fields you want to update.

---

### DELETE /anime/:id

```bash
curl -X DELETE http://localhost:3001/anime/1
```

---

## Notes

- Data is stored in memory. Restarting the API resets it to the three default entries.
- The React client uses Vite's proxy to forward `/anime` requests to the API on port 3001, so no CORS issues in the browser.
- To persist data, replace the in-memory array in `api/server.js` with a database or a JSON file.
