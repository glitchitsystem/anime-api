const express = require("express");
const cors = require("cors");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// ─── Swagger / OpenAPI setup ──────────────────────────────────────────────────

/**
 * @openapi
 * components:
 *   schemas:
 *     Anime:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         title:
 *           type: string
 *           example: "Fullmetal Alchemist: Brotherhood"
 *         genre:
 *           type: string
 *           example: "Action, Adventure"
 *         rating:
 *           type: integer
 *           nullable: true
 *           minimum: 1
 *           maximum: 10
 *           example: 10
 *         status:
 *           type: string
 *           enum: [watching, completed, plan-to-watch, dropped]
 *           example: "completed"
 *         notes:
 *           type: string
 *           example: "Peak fiction."
 *     AnimeInput:
 *       type: object
 *       required:
 *         - title
 *       properties:
 *         title:
 *           type: string
 *           example: "Cowboy Bebop"
 *         genre:
 *           type: string
 *           example: "Action, Sci-Fi"
 *         rating:
 *           type: integer
 *           nullable: true
 *           minimum: 1
 *           maximum: 10
 *           example: 9
 *         status:
 *           type: string
 *           enum: [watching, completed, plan-to-watch, dropped]
 *           default: plan-to-watch
 *           example: "completed"
 *         notes:
 *           type: string
 *           example: "Timeless classic."
 *     AnimePatch:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *           example: "Demon Slayer"
 *         genre:
 *           type: string
 *           example: "Action, Fantasy"
 *         rating:
 *           type: integer
 *           nullable: true
 *           minimum: 1
 *           maximum: 10
 *           example: 9
 *         status:
 *           type: string
 *           enum: [watching, completed, plan-to-watch, dropped]
 *           example: "completed"
 *         notes:
 *           type: string
 *           example: "Finished strong. Animation was outstanding throughout."
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           example: "Anime not found"
 *     DeleteResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: "Anime deleted"
 *         deleted:
 *           $ref: '#/components/schemas/Anime'
 */

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Anime List API",
      version: "1.0.0",
      description:
        "REST API for managing your favorite anime. Supports adding, updating, and deleting entries. Built with Express.js and an in-memory data store.",
      contact: {
        name: "Anime API",
      },
    },
    servers: [
      {
        url: "http://localhost:3001",
        description: "Local development server",
      },
    ],
  },
  apis: ["./server.js"],
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Expose raw OpenAPI JSON for external tooling
app.get("/api-docs.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.json(swaggerSpec);
});

// ─── In-memory data store ─────────────────────────────────────────────────────

let anime = [
  {
    id: 1,
    title: "Fullmetal Alchemist: Brotherhood",
    genre: "Action, Adventure",
    rating: 10,
    status: "completed",
    notes: "Peak fiction.",
  },
  {
    id: 2,
    title: "Attack on Titan",
    genre: "Action, Drama",
    rating: 9,
    status: "completed",
    notes: "Wild ride from start to finish.",
  },
  {
    id: 3,
    title: "Demon Slayer",
    genre: "Action, Fantasy",
    rating: 8,
    status: "watching",
    notes: "Incredible animation.",
  },
];

let nextId = 4;

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * @openapi
 * /anime:
 *   get:
 *     summary: Get all anime
 *     description: Returns the full list of anime entries in the in-memory store.
 *     tags:
 *       - Anime
 *     responses:
 *       200:
 *         description: A list of anime objects.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Anime'
 *             example:
 *               - id: 1
 *                 title: "Fullmetal Alchemist: Brotherhood"
 *                 genre: "Action, Adventure"
 *                 rating: 10
 *                 status: "completed"
 *                 notes: "Peak fiction."
 */
// GET all anime
app.get("/anime", (req, res) => {
  res.json(anime);
});

/**
 * @openapi
 * /anime/{id}:
 *   get:
 *     summary: Get a single anime by ID
 *     description: Returns one anime entry matching the given numeric ID.
 *     tags:
 *       - Anime
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The numeric ID of the anime entry.
 *         example: 1
 *     responses:
 *       200:
 *         description: The requested anime object.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Anime'
 *       404:
 *         description: No anime found with that ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: "Anime not found"
 */
// GET single anime by id
app.get("/anime/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const entry = anime.find((a) => a.id === id);
  if (!entry) return res.status(404).json({ error: "Anime not found" });
  res.json(entry);
});

/**
 * @openapi
 * /anime:
 *   post:
 *     summary: Add a new anime
 *     description: >
 *       Creates a new anime entry. `title` is required. `rating` must be
 *       an integer between 1 and 10. `status` must be one of the four
 *       allowed values. All other fields are optional.
 *     tags:
 *       - Anime
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AnimeInput'
 *           examples:
 *             full:
 *               summary: All fields provided
 *               value:
 *                 title: "Cowboy Bebop"
 *                 genre: "Action, Sci-Fi"
 *                 rating: 9
 *                 status: "completed"
 *                 notes: "Timeless classic."
 *             minimal:
 *               summary: Title only (minimum required)
 *               value:
 *                 title: "One Piece"
 *     responses:
 *       201:
 *         description: Anime created successfully. Returns the new object with its server-assigned ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Anime'
 *       400:
 *         description: Validation error — missing title, invalid rating, or unsupported status.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               missingTitle:
 *                 summary: Title is missing
 *                 value:
 *                   error: "Title is required"
 *               badRating:
 *                 summary: Rating out of range
 *                 value:
 *                   error: "Rating must be a number between 1 and 10"
 *               badStatus:
 *                 summary: Unsupported status value
 *                 value:
 *                   error: "Status must be one of: watching, completed, plan-to-watch, dropped"
 */
// POST add anime
app.post("/anime", (req, res) => {
  const { title, genre, rating, status, notes } = req.body;

  if (!title || title.trim() === "") {
    return res.status(400).json({ error: "Title is required" });
  }

  const ratingNum = Number(rating);
  if (
    rating !== undefined &&
    (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 10)
  ) {
    return res
      .status(400)
      .json({ error: "Rating must be a number between 1 and 10" });
  }

  const validStatuses = ["watching", "completed", "plan-to-watch", "dropped"];
  if (status && !validStatuses.includes(status)) {
    return res
      .status(400)
      .json({ error: `Status must be one of: ${validStatuses.join(", ")}` });
  }

  const newAnime = {
    id: nextId++,
    title: title.trim(),
    genre: genre?.trim() || "",
    rating: ratingNum || null,
    status: status || "plan-to-watch",
    notes: notes?.trim() || "",
  };

  anime.push(newAnime);
  res.status(201).json(newAnime);
});

/**
 * @openapi
 * /anime/{id}:
 *   put:
 *     summary: Update an anime entry
 *     description: >
 *       Performs a partial update on an existing anime entry. Only the fields
 *       included in the request body are updated — omitted fields retain their
 *       current values. `title` cannot be set to an empty string. `rating`
 *       must remain between 1 and 10 if provided.
 *     tags:
 *       - Anime
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The numeric ID of the anime entry to update.
 *         example: 3
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AnimePatch'
 *           example:
 *             status: "completed"
 *             rating: 9
 *             notes: "Finished strong. Animation was outstanding throughout."
 *     responses:
 *       200:
 *         description: The full updated anime object.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Anime'
 *       400:
 *         description: Validation error — empty title, invalid rating, or unsupported status.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               emptyTitle:
 *                 summary: Title set to empty string
 *                 value:
 *                   error: "Title cannot be empty"
 *               badRating:
 *                 summary: Rating out of range
 *                 value:
 *                   error: "Rating must be a number between 1 and 10"
 *       404:
 *         description: No anime found with that ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: "Anime not found"
 */
// PUT update anime
app.put("/anime/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = anime.findIndex((a) => a.id === id);
  if (index === -1) return res.status(404).json({ error: "Anime not found" });

  const { title, genre, rating, status, notes } = req.body;

  if (title !== undefined && title.trim() === "") {
    return res.status(400).json({ error: "Title cannot be empty" });
  }

  const ratingNum = rating !== undefined ? Number(rating) : anime[index].rating;
  if (
    rating !== undefined &&
    rating !== null &&
    (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 10)
  ) {
    return res
      .status(400)
      .json({ error: "Rating must be a number between 1 and 10" });
  }

  const validStatuses = ["watching", "completed", "plan-to-watch", "dropped"];
  if (status && !validStatuses.includes(status)) {
    return res
      .status(400)
      .json({ error: `Status must be one of: ${validStatuses.join(", ")}` });
  }

  anime[index] = {
    ...anime[index],
    title: title !== undefined ? title.trim() : anime[index].title,
    genre: genre !== undefined ? genre.trim() : anime[index].genre,
    rating: rating !== undefined ? ratingNum : anime[index].rating,
    status: status || anime[index].status,
    notes: notes !== undefined ? notes.trim() : anime[index].notes,
  };

  res.json(anime[index]);
});

/**
 * @openapi
 * /anime/{id}:
 *   delete:
 *     summary: Delete an anime entry
 *     description: >
 *       Removes the anime entry with the given ID. Returns the deleted object
 *       so the client can confirm what was removed. Sending the same request
 *       twice returns 404 on the second call — this is expected idempotent behavior.
 *     tags:
 *       - Anime
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The numeric ID of the anime entry to delete.
 *         example: 4
 *     responses:
 *       200:
 *         description: The entry was deleted. Returns a confirmation message and the deleted object.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeleteResponse'
 *             example:
 *               message: "Anime deleted"
 *               deleted:
 *                 id: 4
 *                 title: "Cowboy Bebop"
 *                 genre: "Action, Sci-Fi"
 *                 rating: 9
 *                 status: "completed"
 *                 notes: "Timeless classic."
 *       404:
 *         description: No anime found with that ID.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: "Anime not found"
 */
// DELETE anime
app.delete("/anime/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = anime.findIndex((a) => a.id === id);
  if (index === -1) return res.status(404).json({ error: "Anime not found" });

  const deleted = anime.splice(index, 1)[0];
  res.json({ message: "Anime deleted", deleted });
});

app.listen(PORT, () => {
  console.log(`Anime API running at http://localhost:${PORT}`);
  console.log(`Swagger UI:        http://localhost:${PORT}/api-docs`);
  console.log(`OpenAPI JSON:      http://localhost:${PORT}/api-docs.json`);
});
