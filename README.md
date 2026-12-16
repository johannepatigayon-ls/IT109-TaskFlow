# TaskFlow – Simple Task Manager

IT 109 – Systems Integration and Architecture, Final Project (A.Y. 2026–2027)

TaskFlow is a small web app for keeping track of tasks. You can **view, add, edit, mark as done/undone, and delete** tasks. All the task data comes from, and every change is sent to, a third-party REST API: **JSONPlaceholder** (from the Postman Public REST APIs collection).

## Features

| Feature | How it works | API request |
|---|---|---|
| View tasks (Read) | 20 tasks load when the page opens; "Reload from API" loads them again | `GET /todos?_limit=20` |
| Add a task (Create) | Form with a title box, checked before sending | `POST /todos` |
| Edit a title (Update) | "Edit" turns the title into a text box with Save / Cancel | `PUT /todos/{id}` |
| Mark done / undone (Update) | "Done" checkbox on each row | `PATCH /todos/{id}` |
| Delete a task (Delete) | "Delete", then confirm in a pop-up box | `DELETE /todos/{id}` |
| Filter | All / Pending / Completed tabs with counts (on the page, no request) | – |
| Feedback | Loading spinner, green success and red error messages, buttons disabled while a request runs | – |
| Validation | Title required, 3–100 characters, no duplicate titles | – |
| Error handling | Status codes checked, `try/catch`, friendly messages for no internet, timeouts, 404, and 500 | – |

## Tech stack

- **HTML, CSS, and plain JavaScript** (no frameworks, no build tools, no backend, no database)
- **`fetch()`** for the HTTP requests
- **JSONPlaceholder** REST API (free, no API key)
- **Postman** for testing the API

## Files

| File | What it is |
|---|---|
| `index.html` | The page layout: form, filter tabs, task table, delete confirmation box |
| `style.css` | The look of the app |
| `app.js` | All the logic, in 15 commented sections (API helper, CRUD functions, validation, drawing the list) |
| `TaskFlow.postman_collection.json` | Postman collection with every request and its tests |
| `DATA_MAPPING.md` | Data mapping table (app fields ↔ API fields) |
| `API_DataMapping.pdf` | The data mapping document in PDF form |
| `TaskFlow_Presentation.pptx` | Slides used in the video presentation |
| `README.md` | This file |

## How to run it on localhost

You need an internet connection, because the data comes from the online API.

**Option A – VS Code Live Server (recommended)**
1. Open the project folder in VS Code.
2. Install the **Live Server** extension (by Ritwick Dey) if you don't have it.
3. Right-click `index.html` → **Open with Live Server**.
4. The app opens at `http://127.0.0.1:5500/index.html`.

**Option B – Python's built-in server**
1. Open a terminal in the project folder.
2. Run `python -m http.server 5500`
3. Open `http://localhost:5500` in your browser. Press `Ctrl+C` in the terminal to stop the server.

If the page looks out of date after a change, press `Ctrl+F5` to reload it fully.

## API endpoints used

Base URL: `https://jsonplaceholder.typicode.com`

| Method | Endpoint | Body sent | Success response |
|---|---|---|---|
| GET | `/todos?_limit=20` | – | `200 OK` + array of 20 tasks |
| GET | `/todos/{id}` | – | `200 OK` + one task (Postman only) |
| POST | `/todos` | `{ "userId": 1, "title": "...", "completed": false }` | `201 Created` + the task with `"id": 201` |
| PUT | `/todos/{id}` | `{ "userId": 1, "id": 1, "title": "...", "completed": false }` | `200 OK` + the updated task |
| PATCH | `/todos/{id}` | `{ "completed": true }` | `200 OK` + the updated task |
| DELETE | `/todos/{id}` | – | `200 OK` + `{}` |

Requests with a body send the header `Content-Type: application/json; charset=UTF-8`. No API key or login is needed.

### Important: JSONPlaceholder only simulates saving

JSONPlaceholder answers POST, PUT, PATCH, and DELETE like a real server, but it **does not save anything**. We tested this: every POST returns `"id": 201`, and `GET /todos/201` afterwards returns `404`. Reloading always brings back the original tasks.

How TaskFlow handles it:
1. Every action on a task from the API is sent to the real API.
2. The app checks the response (the status code **and** the data sent back) before changing the list.
3. New tasks get their own unique ids in the app (201, 202, …) and a "New · this session" badge.
4. New tasks don't exist on the server (`PUT /todos/201` returns `404`), so editing, ticking, or deleting them happens on the page only, and a blue note says so.
5. "Reload from API" shows the original data again, which proves the API doesn't keep changes.

The comment block at the top of `app.js` explains this too.

## How to test the API with Postman

1. Open Postman → **Import** → choose `TaskFlow.postman_collection.json`.
2. Open the collection → **Variables** tab. You'll see `baseUrl` = `https://jsonplaceholder.typicode.com` and `taskId` = `1`. Change `taskId` to try other tasks (1–200).
3. Open a request and look at:
   - **Method** (the drop-down: GET, POST, PUT, PATCH, DELETE) and the **URL** (`{{baseUrl}}/todos/{{taskId}}`)
   - **Params** tab: the `_limit` query parameter on "GET all tasks"
   - **Headers** tab: `Content-Type: application/json` on POST, PUT, and PATCH
   - **Body** tab → raw → JSON: the data being sent
4. Click **Send**, then read the response: the **status** (e.g. `201 Created`), the **time**, the **Body** (the JSON returned), and the response **Headers**.
5. Open the **Test Results** tab to see which tests passed (status code, field types, returned data matches what was sent).
6. To run everything at once: right-click the collection → **Run collection** → **Run**.

The **Error and limitation checks** folder shows a `404` for a task that doesn't exist, and proves that POST is only simulated.

## Test checklist (normal and invalid inputs)

| Test | Expected result |
|---|---|
| Open the page | Spinner, then 20 tasks and "Loaded 20 tasks (GET · 200 OK)." |
| Add with an empty title | "Please enter a task title." (nothing sent) |
| Add "ab" | "The title is too short. Use at least 3 characters." |
| Add a 101+ character title | "The title is too long…" |
| Add a title that already exists | "A task with this title already exists." |
| Add a valid title | Task at the top with a "New · this session" badge, "Task added (POST · 201 Created)." |
| Edit a title and Save | "Title updated (PUT · 200 OK)." |
| Tick a task | Done badge, "Marked as Done (PATCH · 200 OK).", counts update |
| Delete → Cancel | Task stays |
| Delete → Delete | Task removed, "Task deleted (DELETE · 200 OK)." |
| Turn off Wi-Fi and click "Reload from API" | Red box: "Could not load the tasks. Can't reach the server…" with "Try again" |

## Team

| Member | Role |
|---|---|
| Johanne Patigayon | Project Lead & Front-end Developer |
| Achilles Dylan S. Barcelona | API Integration Developer & QA / Documentation |
