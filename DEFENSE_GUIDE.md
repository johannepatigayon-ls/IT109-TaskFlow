# TaskFlow – Defense and Presentation Guide

This guide is for the team, to study before the presentation. It explains **how the project was built**, **how the code works**, **what to show in the demo**, and **how to answer questions**.

**Contents**
1. [The project in 30 seconds](#1-the-project-in-30-seconds)
2. [How we built it (step by step)](#2-how-we-built-it-step-by-step)
3. [How the system is put together](#3-how-the-system-is-put-together)
4. [Code walkthrough](#4-code-walkthrough)
5. [Request and response flow for each CRUD operation](#5-request-and-response-flow-for-each-crud-operation)
6. [The API limitation and how we handled it](#6-the-api-limitation-and-how-we-handled-it)
7. [Validation and error handling](#7-validation-and-error-handling)
8. [Live demo script (the app)](#8-live-demo-script-the-app)
9. [Postman demo script](#9-postman-demo-script)
10. [Suggested presentation outline and roles](#10-suggested-presentation-outline-and-roles)
11. [Likely questions and answers](#11-likely-questions-and-answers)
12. [Key terms](#12-key-terms)
13. [Checklist for presentation day](#13-checklist-for-presentation-day)

---

## 1. The project in 30 seconds

> **TaskFlow** is a simple task manager. You can view, add, edit, mark as done or pending, and delete tasks. It doesn't have its own database: **all the data comes from a third-party REST API, JSONPlaceholder**, and every action sends a real HTTP request to it. **GET** reads, **POST** creates, **PUT** and **PATCH** update, and **DELETE** deletes. It's built with plain HTML, CSS, and JavaScript, runs on localhost, and we tested the API in Postman.

**Real-world use:** anyone who needs a simple to-do list: students tracking assignments, a small team tracking work.

**Why JSONPlaceholder?** It's in the Postman Public REST APIs collection, it's free, it needs no API key, it supports all five methods, and its "todos" data fits a task manager exactly.

**Why plain HTML, CSS, and JavaScript?** No setup or install is needed, and every line can be explained. The activity lets us choose our own tech stack.

---

## 2. How we built it (step by step)

| Step | What we did | Result |
|---|---|---|
| 1. Chose the use case and API | Picked a task manager and the JSONPlaceholder `/todos` resource | Fields: `userId`, `id`, `title`, `completed` |
| 2. Tested the API first | Sent real GET, POST, PUT, PATCH, and DELETE requests and studied the answers | Found that the API only **simulates** saving (see section 6) |
| 3. Planned the files | `index.html` (layout), `style.css` (look), `app.js` (logic) | Simple structure with no build tools |
| 4. Built **Read** and **Create** | Loaded 20 tasks with GET; added the form with POST and title validation | Checkpoint 2, tested in the browser |
| 5. Built **Update** and **Delete** | Edit title (PUT), Done checkbox (PATCH), Delete with a confirmation box (DELETE) | Checkpoint 3 |
| 6. Polished the UI | Filter tabs with counts, loading spinner, success and error messages, phone layout | Clean, clear feedback |
| 7. Tested everything | Normal inputs, invalid inputs, no internet, server errors (404), phone screen size | Every case shows a clear message |
| 8. Made the Postman collection | 9 requests with tests, using `{{baseUrl}}` and `{{taskId}}` variables | `TaskFlow.postman_collection.json` |
| 9. Wrote the documents | Data mapping table, README, this guide | `DATA_MAPPING.md`, `README.md` |
| 10. Put it on GitHub | Git repository, pushed to GitHub | Link for the submission |

---

## 3. How the system is put together

```
┌──────────────────────────────── Browser (localhost:5500) ────────────────────────────────┐
│                                                                                           │
│   index.html  →  the page (form, filter tabs, table, delete box)                           │
│   style.css   →  how it looks                                                              │
│   app.js      →  the logic: reacts to clicks, checks inputs, calls the API, draws the list  │
│                                                                                           │
└───────────────────────────────────────────┬───────────────────────────────────────────────┘
                                            │  fetch()  over HTTPS
                                            │  Request:  method + URL + headers + JSON body
                                            │  Response: status code + JSON body
                                            ▼
                       ┌─────────────────────────────────────────────┐
                       │  JSONPlaceholder REST API (third party)      │
                       │  https://jsonplaceholder.typicode.com/todos  │
                       └─────────────────────────────────────────────┘
```

- **Localhost** (Live Server, or `python -m http.server 5500`) only **serves our three files** to the browser. It has no logic and no database.
- **The browser talks to the API directly** with `fetch()`. This works because JSONPlaceholder allows requests from other websites (CORS is enabled).
- **The data lives in the API.** The app keeps a copy in memory, the `tasks` array, to draw the table.

---

## 4. Code walkthrough

### index.html – the page

| Part | What it is |
|---|---|
| Header | App name and subtitle |
| "Add a task" card | `<form id="add-form">` with the title box, the Add button, the "0 / 100" counter, and a spot for the error message |
| "Tasks" card | "Reload from API" button, filter tabs (All / Pending / Completed), loading spinner, error box with "Try again", and the table. Its `<tbody id="task-list">` is filled in by `app.js` |
| `<dialog id="confirm-dialog">` | The "Delete this task?" box (built into HTML, no library) |
| `<div id="toast-area">` | Where the green and red messages pop up |
| `<script src="app.js">` | Loads the logic, at the end so the page exists first |

### app.js – the logic (15 numbered sections)

| # | Section | Main functions | What it does (in one line) |
|---|---|---|---|
| 1 | Settings | – | `API_URL`, `TASK_LIMIT = 20`, title limits 3–100, `userId` 1, 10-second timeout |
| 2 | State | – | `tasks` (the list), `nextLocalId` (201, 202…), `currentFilter`, `editingId`, `busy` |
| 3 | Page elements | – | Finds each HTML element once with `getElementById` |
| 4 | **API helper** | `apiRequest()`, `messageForStatus()`, `describeStatus()` | **The only place that calls the API.** Spinner, headers, JSON, status check, friendly errors |
| 5 | Data mapping | `fromApi()`, `findTask()` | Converts an API task into the app's format with the right data types |
| 6 | **Read** | `loadTasks()` | GET 20 tasks and draw them |
| 7 | **Create** | `addTask()` | Validate, then POST, verify, add to the top |
| 8 | **Update (title)** | `startEdit()`, `cancelEdit()`, `saveEdit()` | Edit box, then PUT, verify, update the row |
| 9 | **Update (status)** | `toggleDone()` | PATCH `completed`, verify, update the badge |
| 10 | **Delete** | `deleteTask()`, `askToConfirm()`, `removeTask()` | Confirm box, then DELETE, verify, remove the row |
| 11 | Filter | `setFilter()`, `visibleTasks()` | All / Pending / Completed, on the page only |
| 12 | Validation | `validateTitle()` + show/clear error functions | Title rules and the red messages |
| 13 | Drawing | `renderTasks()`, `buildRow()`, `buildEditBox()` | Rebuilds the table from the `tasks` array |
| 14 | Feedback | `showLoading()`, `setBusy()`, `showToast()`, `showListError()` | Spinner, disabling buttons, messages |
| 15 | Start | – | Connects buttons to functions, then calls `loadTasks()` |

**The most important function to explain: `apiRequest(method, url, body, loadingMsg)`**
1. Shows the spinner.
2. Starts a 10-second timer (`AbortController`) so a slow request doesn't hang forever.
3. If there's a body, adds the header `Content-Type: application/json` and turns the object into JSON text (`JSON.stringify`).
4. Sends the request with `await fetch(url, options)`.
5. Checks `response.ok` (true for status 200–299). If it isn't OK, it throws an error with a friendly message (404 → "not found", 500 → "server problem").
6. Turns the JSON answer into an object (`response.json()`) and returns `{ status, data }`.
7. The `catch` turns technical errors into plain messages. The `finally` always hides the spinner.

**Pattern every CRUD function follows:**
```
validate input (if any)  →  setBusy(true)  →  apiRequest(...)  →  verify the response
   →  update the tasks array  →  renderTasks()  →  showToast(success)
   (if anything fails: showToast(error) and leave the list unchanged)  →  setBusy(false)
```

### style.css – the look

- Colors in one place (`:root` variables). White cards, thin borders, one blue accent.
- Green "Done" and amber "Pending" badges, a spinner animation, and toast messages.
- On phones (`@media (max-width: 560px)`): the form stacks, and the # and User columns hide so the table fits.

---

## 5. Request and response flow for each CRUD operation

### READ – loading the list (GET)
1. The page opens → `loadTasks()` runs.
2. **Request:** `GET https://jsonplaceholder.typicode.com/todos?_limit=20`. `_limit=20` is a **query parameter**: "only send 20". There's no body.
3. **Response:** `200 OK` + a JSON **array** of 20 tasks.
4. The app checks it's an array, converts each task with `fromApi()`, saves them in `tasks`, and draws the table.
5. A message says "Loaded 20 tasks (GET · 200 OK)."

### CREATE – adding a task (POST)
1. The user types a title and clicks **Add task** → `addTask()`.
2. **Validation first:** empty, too short, too long, or duplicate → a red message, and **no request is sent**.
3. **Request:** `POST /todos`, header `Content-Type: application/json`, body `{"userId":1,"title":"Finish the IT 109 slides","completed":false}`.
4. **Response:** `201 Created` + `{"userId":1,"title":"Finish the IT 109 slides","completed":false,"id":201}`.
5. **Verify:** the status is 201, there's an id, and the title equals what we sent.
6. The app gives the task its own unique id (201, 202…), adds it to the top with a "New · this session" badge, and clears the form.

### UPDATE – editing a title (PUT)
1. **Edit** → the title becomes a text box (`startEdit()`). **Save** or Enter → `saveEdit()`.
2. Same validation as Create. If nothing changed, the box just closes.
3. **Request:** `PUT /todos/1` (the id is a **path parameter**), body = **the whole task**: `{"userId":1,"id":1,"title":"Buy groceries for the week","completed":false}`.
4. **Response:** `200 OK` + the updated task.
5. **Verify:** status 200, the same id, and the new title. Then the row updates.

### UPDATE – marking done or pending (PATCH)
1. The user ticks the **Done** checkbox → `toggleDone()`.
2. **Request:** `PATCH /todos/1`, body = **only the changed field**: `{"completed": true}`.
3. **Response:** `200 OK` + the task with `"completed": true`.
4. **Verify:** the returned `completed` equals what we sent. Then the badge changes to "Done" and the filter counts update.
5. If it fails, the checkbox goes back, because the list only changes after the API confirms.

### DELETE – removing a task (DELETE)
1. **Delete** → the "Delete this task?" box opens (`askToConfirm()`). Cancel or Esc → nothing is sent.
2. **Request:** `DELETE /todos/1`. There's no body.
3. **Response:** `200 OK` + `{}`.
4. **Verify:** status 200. Then the row is removed.

---

## 6. The API limitation and how we handled it

**The problem (we tested it ourselves):** JSONPlaceholder is a practice API. It **answers** POST, PUT, PATCH, and DELETE like a real server, but **saves nothing**.
- Every POST answers `"id": 201`, even two POSTs in a row.
- `GET /todos/201` right after a POST → `404`, so the new task was never saved.
- `PUT /todos/201` → `404`, because there's no task 201 to update.
- Reloading always brings back the original data.

**What the activity design says:** "verify the API's response and make sure the change is correctly reflected in your application." This is exactly what we do:
1. Every change to a task from the API is **sent to the real API**.
2. We **verify the response**: the status code **and** the data sent back.
3. Only then do we **update the list on the screen**.
4. New tasks get **unique ids** in the app (201, 202…), so two new tasks never collide.
5. New tasks don't exist on the server, so editing, ticking, or deleting them is done **on the page only**, with a blue note explaining why. We don't send a request we know is meaningless.
6. "Reload from API" shows the original data again, which is honest proof that the API doesn't keep changes.

**How to say it in one sentence:** *"The API only simulates saving, so our app checks every response before changing the screen, and we're open about which changes exist only on the page."*

---

## 7. Validation and error handling

| Situation | What the user sees | Where in the code |
|---|---|---|
| Empty title | "Please enter a task title." | `validateTitle()` |
| Fewer than 3 characters | "The title is too short. Use at least 3 characters." | `validateTitle()` |
| More than 100 characters | "The title is too long…" (the counter turns red) | `validateTitle()`, `updateCharCount()` |
| Duplicate title | "A task with this title already exists." | `validateTitle()` |
| 404 Not Found | "That task was not found on the server (404 Not Found)." | `messageForStatus()` |
| 500 or higher | "The server had a problem (500). Please try again later." | `messageForStatus()` |
| No internet | "Can't reach the server. Please check your internet connection." | `catch` in `apiRequest()` (`TypeError`) |
| No answer in 10 seconds | "The server took too long to answer. Please try again." | `AbortController` in `apiRequest()` |
| List won't load | Red box with a **Try again** button | `showListError()` |
| Clicking twice quickly | Buttons are disabled while a request runs | `setBusy()` |

---

## 8. Live demo script (the app)

Open the app on localhost **before** you start, with the browser's DevTools → **Network** tab ready if you want to show the real requests.

| # | Do this | Say this |
|---|---|---|
| 1 | Open `http://127.0.0.1:5500` | "When the page opens, it sends **GET** /todos?_limit=20. The spinner shows, and the 20 tasks come from the API." |
| 2 | Point at the green message and the filter counts | "The message shows the method and status: GET, 200 OK." |
| 3 | Click **Add task** with an empty box, then type "ab" | "We check the input **before** calling the API, so no request is sent." |
| 4 | Type "Finish the IT 109 slides" → **Add task** | "This sends a **POST** with a JSON body. The API answers **201 Created**. We check the answer, then show the task." |
| 5 | Click **Edit** on task 1, change the title, **Save** | "Edit uses **PUT**, which sends the whole task. The API answers 200, and we check the returned title." |
| 6 | Tick task 1's **Done** checkbox | "Done uses **PATCH**, which sends only `completed: true`." |
| 7 | Click the **Pending** / **Completed** tabs | "The filter works on the list already on the page, so it doesn't need a request." |
| 8 | **Delete** a task → **Cancel**, then **Delete** → **Delete** | "We confirm first. Then **DELETE** is sent and the API answers 200." |
| 9 | Click **Reload from API** | "The original data comes back. JSONPlaceholder only simulates saving, which is why we verify every response." |
| 10 | (Optional) Turn off Wi-Fi → **Reload from API** → turn it on → **Try again** | "When the request fails, the user gets a clear message and a way to retry." |

---

## 9. Postman demo script

**Every member must be able to do this.** Import `TaskFlow.postman_collection.json` before the presentation.

1. **Variables:** click the collection → **Variables** tab. `baseUrl` = `https://jsonplaceholder.typicode.com`, `taskId` = `1`. *"Variables let us change the address or task once instead of in every request."*
2. **GET all tasks:** show the **method** (GET), the **URL** (`{{baseUrl}}/todos?_limit=20`), and the **Params** tab (`_limit` = 20). Click **Send**. Read the **status** (200 OK), the **time**, and the **Body** (a JSON array).
3. **POST:** show the **Headers** tab (`Content-Type: application/json`) and the **Body** tab (raw → JSON). Click Send and read **201 Created** and `"id": 201`.
4. **PUT vs PATCH:** compare the bodies. PUT has all four fields; PATCH has only `{"completed": true}`. Send both and read the 200 responses.
5. **DELETE:** no body. Send it and read 200 and `{}`.
6. **Test Results tab:** *"Each request has tests that check the status code and the returned data."* Show the green PASS lines.
7. **Error and limitation folder:** GET `/todos/999` → **404**. GET `/todos/201` after the POST → **404**, which proves POST isn't really saved.
8. **Run collection:** right-click the collection → **Run collection** → **Run**. All the tests run at once.

**Reading a response:** status code (top right), time, size, **Body** (Pretty view), **Headers** (e.g. `Content-Type: application/json; charset=utf-8`), and **Test Results**.

---

## 10. Suggested presentation outline and roles

The activity requires **3 to 4 members, each with a designated role that is stated in the presentation**, and every member must know Postman and the whole project. These roles are only a suggestion; change them to fit your group.

| Role (suggestion) | Presents |
|---|---|
| Project Lead / System Analyst | Purpose and real-world use, tech stack, why JSONPlaceholder, team roles |
| Front-end Developer | Interface: layout, form, table, filter, feedback messages; live demo of the app |
| API Integration Developer | `apiRequest()`, the request and response flow for each CRUD operation, the API limitation |
| QA Tester / Documentation | Postman demo and tests, data mapping table, validation and error handling tests |

**Suggested order (about 10–15 minutes):**
1. Introduction: team, roles, the project in 30 seconds (section 1)
2. Tech stack and the chosen API
3. Data mapping table (`DATA_MAPPING.md`)
4. How the API is implemented: endpoints, methods, request and response flow (sections 4–5)
5. The simulated-saving limitation and how we handled it (section 6)
6. Postman demo (section 9)
7. Live demo of the app on localhost (section 8)
8. Questions and answers (section 11)

---

## 11. Likely questions and answers

### About the API
1. **What is a REST API?** A way for programs to talk over the web using URLs and HTTP methods. Each URL is a "resource" (like `/todos`), and the method says what to do with it (GET = read, POST = create, etc.). Data is usually sent as JSON.
2. **Why JSONPlaceholder?** It's in the Postman Public REST APIs collection, it's free, it needs no API key, it supports all CRUD methods, and its todos fit a task manager.
3. **Does your app really save data?** No. JSONPlaceholder only simulates saving. We verify every response before updating the screen, and "Reload from API" shows the original data. We proved it in Postman: `GET /todos/201` after a POST returns 404.
4. **Why do new tasks get ids 201, 202…?** The API answers id 201 for every new task. If we used it directly, two new tasks would have the same id, so we give each one its own.
5. **Why aren't edits to new tasks sent to the API?** They were never saved on the server, and `PUT /todos/201` returns 404. Sending would be meaningless, so we change them on the page and show a note.
6. **Does the API need authentication or an API key?** No. JSONPlaceholder is public, so there are no auth headers.

### About HTTP
7. **What's the difference between PUT and PATCH?** PUT replaces the **whole** resource, so we send every field. PATCH changes **only** the fields you send, so we send just `completed`.
8. **What do 200, 201, 404, and 500 mean?** 200 OK = success. 201 Created = a new resource was made. 404 Not Found = that resource doesn't exist. 500 = an error on the server.
9. **What's the `Content-Type` header for?** It tells the server the body is JSON. We send it only with POST, PUT, and PATCH, the requests that have a body.
10. **What's the difference between a query parameter and a path parameter?** Query: after `?`, like `?_limit=20` (an option). Path: part of the address, like `/todos/1` (which task).

### About the code
11. **What do `async` and `await` do?** A request takes time. `await` waits for the answer **without freezing the page**, and `async` marks a function that uses `await`.
12. **What does `fetch()` return?** A Promise that becomes a `Response`. We check `response.ok` and `response.status`, then call `response.json()` to read the body.
13. **How do you handle errors?** `try/catch` around every request, a status code check with `response.ok`, friendly messages for 404, 500, no internet, and timeouts, and the list only changes after success.
14. **Why is there only one function that calls the API?** So loading, headers, status checks, and error messages work the same way for all five methods, and there's one place to fix or explain.
15. **Why `textContent` instead of `innerHTML`?** It shows titles as plain text. A title like `<script>` can't run as code, which prevents XSS (cross-site scripting).
16. **What does `fromApi()` do?** It's the data mapping in code. It converts each API task into our format and makes sure the types are right (`id` and `userId` are numbers, `title` is text, `completed` is true or false).
17. **Why doesn't the filter call the API?** The API would return the original data and the session's changes would disappear. Filtering on the page is instant and consistent.
18. **What happens if you click a button twice quickly?** `setBusy(true)` disables the buttons while a request runs, so it can't be sent twice.

### About the project setup
19. **Why is there no backend or database?** The API **is** our data source. The browser calls it directly with `fetch()`, which works because JSONPlaceholder allows cross-origin requests (CORS).
20. **Why run it on localhost instead of double-clicking the file?** The project requires localhost, and a local server behaves like a real website.
21. **How is your data mapped?** See `DATA_MAPPING.md`: # ↔ `id` (number), Task ↔ `title` (string, required, 3–100 characters), User ↔ `userId` (number), Done/Status ↔ `completed` (boolean, shown as "Done" or "Pending").

---

## 12. Key terms

| Term | Simple meaning |
|---|---|
| **API** | A way for one program to use another program's data or features |
| **REST** | A style of API that uses URLs for resources and HTTP methods for actions |
| **Endpoint** | A specific URL of the API, e.g. `/todos/1` |
| **HTTP method** | The action: GET (read), POST (create), PUT/PATCH (update), DELETE (delete) |
| **Status code** | The number in the response that says what happened (200, 201, 404, 500) |
| **Header** | Extra information sent with a request or response, e.g. `Content-Type` |
| **Body** | The data sent with a request (POST/PUT/PATCH) or returned in a response |
| **JSON** | A text format for data: `{ "key": "value" }` |
| **CRUD** | Create, Read, Update, Delete |
| **fetch()** | The built-in JavaScript function that sends HTTP requests |
| **Promise / async / await** | How JavaScript waits for slow things (like a request) without freezing |
| **CORS** | A browser rule that decides whether a page may call another website's API. JSONPlaceholder allows it |
| **Localhost** | Your own computer acting as a web server (`127.0.0.1`) |
| **Postman** | An app for sending and testing API requests without writing code |

---

## 13. Checklist for presentation day

- [ ] Internet works on the presenting laptop (bring a phone hotspot as a backup)
- [ ] Open the project in VS Code → **Open with Live Server** → the app loads 20 tasks
- [ ] Press **Ctrl+F5** once so the browser shows the latest version
- [ ] Postman is open with `TaskFlow.postman_collection.json` imported, and every request has been sent once
- [ ] The data mapping table is exported as `Groupnumber_API_DataMapping.pdf`
- [ ] The slides are ready (`Groupnumber_Presentation.pdf` or `.pptx`)
- [ ] The GitHub link is submitted: https://github.com/johannepatigayon-ls/IT109-TaskFlow
- [ ] Every member has practiced the Postman demo and can explain `apiRequest()` and one CRUD flow
