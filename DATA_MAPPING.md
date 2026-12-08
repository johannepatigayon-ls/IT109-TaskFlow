# TaskFlow – API Data Mapping

**Application:** TaskFlow (simple task manager)
**API:** JSONPlaceholder, Todos resource – `https://jsonplaceholder.typicode.com/todos`
**Data format:** JSON (request and response bodies), `Content-Type: application/json; charset=UTF-8`

A task in the API looks like this:

```json
{ "userId": 1, "id": 1, "title": "delectus aut autem", "completed": false }
```

---

## 1. Field mapping (app ↔ API)

| App field (what the user sees) | Where it appears in the app | API field | Data type (API → app) | Required? | Rules and notes |
|---|---|---|---|---|---|
| **#** (task number) | Table column "#" | `id` | number → number | Given by the API (not typed by the user) | Read-only. Never sent in POST (the server gives it). Sent in the PUT body and in the URL for PUT, PATCH, DELETE (`/todos/{id}`). New tasks: the API always answers `"id": 201`, so the app gives them its own unique ids 201, 202, 203… |
| **Task title** | Form input "Task title", table column "Task", edit box | `title` | string → string | **Yes** | Spaces at both ends are removed (trim). 3–100 characters. No two tasks with the same title (ignoring upper/lower case). Shown as plain text (`textContent`), so HTML can't run. |
| **User** | Table column "User" (hidden on phones) | `userId` | number → number | **Yes** (filled in by the app) | Not typed by the user. Every new task is sent with `userId: 1`. Shown as "User 1". |
| **Done** checkbox + **Status** badge | Table columns "Done" and "Status", filter tabs | `completed` | boolean → boolean | **Yes** (filled in by the app) | New tasks are sent with `completed: false`. `true` → ticked checkbox, green **Done** badge, title crossed out. `false` → empty checkbox, amber **Pending** badge. |
| "New · this session" badge | Next to the title | *(none: app only)* | – | – | App-only field `isLocal`. `true` for tasks created in this session. Never sent to the API. |

---

## 2. Mapping per CRUD operation

| Operation (app action) | Method and endpoint | Fields sent (request body) | Fields read from the response | How the app checks success |
|---|---|---|---|---|
| **Read** – page opens / "Reload from API" | `GET /todos?_limit=20` | none (query parameter `_limit=20`) | `userId`, `id`, `title`, `completed` for each task | Status `200` and the body is an array |
| **Create** – "Add task" | `POST /todos` | `userId`, `title`, `completed` | `id`, `title`, `userId`, `completed` | Status `201`, `id` is a number, `title` equals the title sent |
| **Update** – edit title, Save | `PUT /todos/{id}` | `userId`, `id`, `title`, `completed` (the whole task) | `id`, `title` | Status `200`, same `id`, `title` equals the new title |
| **Update** – tick/untick Done | `PATCH /todos/{id}` | `completed` only | `completed` | Status `200`, `completed` equals the value sent |
| **Delete** – Delete, then confirm | `DELETE /todos/{id}` | none | none (body is `{}`) | Status `200` |

> **Note on the API:** JSONPlaceholder only *simulates* POST, PUT, PATCH, and DELETE. It answers like a real server but saves nothing. TaskFlow changes the list only after checking the answer above. Tasks created with POST don't exist on the server (`GET /todos/201` → 404, `PUT /todos/201` → 404), so changes to them are made on the page only, with a note.

---

## 3. Format conversions

| From | To | How (in `app.js`) |
|---|---|---|
| JavaScript object | JSON text (request body) | `JSON.stringify(body)` in `apiRequest()` |
| JSON text (response) | JavaScript object | `response.json()` in `apiRequest()` |
| API task | App task | `fromApi()`: `Number(id)`, `Number(userId)`, `String(title)`, `completed === true`, adds `isLocal: false` |
| `completed: true / false` | "Done" / "Pending" | `renderTasks()` → `buildRow()` |
| `userId: 1` | "User 1" | `buildRow()` |
| Filter tab | Which tasks show | All = every task, Pending = `completed: false`, Completed = `completed: true` (filtered on the page, no request) |

---

## 4. Sample requests and responses

**POST /todos** (Create)
```json
// Request body
{ "userId": 1, "title": "Finish the IT 109 slides", "completed": false }

// Response: 201 Created
{ "userId": 1, "title": "Finish the IT 109 slides", "completed": false, "id": 201 }
```

**PUT /todos/1** (Update the whole task)
```json
// Request body
{ "userId": 1, "id": 1, "title": "Buy groceries for the week", "completed": false }

// Response: 200 OK
{ "userId": 1, "id": 1, "title": "Buy groceries for the week", "completed": false }
```

**PATCH /todos/1** (Update one field)
```json
// Request body
{ "completed": true }

// Response: 200 OK
{ "userId": 1, "id": 1, "title": "delectus aut autem", "completed": true }
```

**DELETE /todos/1**
```json
// No request body
// Response: 200 OK
{}
```

---

## 5. Response status → message shown in the app

| Status / problem | Message in TaskFlow |
|---|---|
| `200 OK`, `201 Created` | Green message, e.g. "Task added (POST · 201 Created)." |
| `400 Bad Request` | "The server rejected the data we sent (400 Bad Request)." |
| `404 Not Found` | "That task was not found on the server (404 Not Found)." |
| `500` or higher | "The server had a problem (500). Please try again later." |
| No internet / server unreachable | "Can't reach the server. Please check your internet connection." |
| No answer within 10 seconds | "The server took too long to answer. Please try again." |
| Answer is not valid JSON | "The server sent an answer we could not read." |
| Invalid title (checked before any request) | Red message under the input, e.g. "The title is too short. Use at least 3 characters." |
