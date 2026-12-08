/*
  =====================================================================
  TaskFlow - app.js
  All the logic of the app: talking to the API, checking inputs,
  and drawing the task list on the page.

  API: JSONPlaceholder, Todos resource
       https://jsonplaceholder.typicode.com/todos
  A task from the API looks like this (JSON):
       { "userId": 1, "id": 1, "title": "delectus aut autem", "completed": false }

  Which HTTP method does what:
       READ    GET    /todos?_limit=20   load the task list
       CREATE  POST   /todos             add a task
       UPDATE  PUT    /todos/{id}        replace the whole task (we use it to edit the title)
       UPDATE  PATCH  /todos/{id}        change only some fields (we use it for done/undone)
       DELETE  DELETE /todos/{id}        remove a task

  ---------------------------------------------------------------------
  IMPORTANT: JSONPLACEHOLDER ONLY *SIMULATES* CHANGES
  ---------------------------------------------------------------------
  JSONPlaceholder is a free practice API. For POST, PUT, PATCH, and DELETE
  it sends back a realistic success answer but does NOT really save
  anything on its server. We tested this ourselves:
    - POST /todos      -> 201 Created, but EVERY new task gets id 201,
                          and GET /todos/201 afterwards gives 404 (not saved).
    - PUT  /todos/201  -> 404, because task 201 never existed on the server.
    - Reloading the list from the API brings back the original tasks.

  How TaskFlow deals with this (honestly):
    1. Every action on a task that came from the API is sent to the real API.
    2. We check the API's answer (the status code AND the data it sends back).
    3. Only if the API says it worked do we change the list on the screen.
    4. New tasks get their own unique id in the app (201, 202, 203...) so two
       new tasks never share id 201. They are marked "New - this session".
    5. A new task does not exist on the server, so editing, ticking, or
       deleting it is done on this page only, and a note says so.
  =====================================================================
*/


/* ---------------------------------------------------------------------
   1. SETTINGS
   Values used in many places, kept here so they are easy to change.
--------------------------------------------------------------------- */
const API_URL = "https://jsonplaceholder.typicode.com/todos";
const TASK_LIMIT = 20;            // only load 20 tasks so the page is not overwhelming
const TITLE_MIN = 3;              // shortest allowed task title
const TITLE_MAX = 100;            // longest allowed task title
const DEFAULT_USER_ID = 1;        // every new task belongs to user 1
const REQUEST_TIMEOUT_MS = 10000; // give up on a request after 10 seconds

// Shown when someone changes a task that was created in this session.
const LOCAL_NOTE = "This task was created in this session and JSONPlaceholder doesn't " +
                   "really save new tasks, so there is nothing on the server to change.";


/* ---------------------------------------------------------------------
   2. STATE
   The data the app is currently holding in memory.
--------------------------------------------------------------------- */
let tasks = [];            // the tasks shown on the page (our copy of the API data)
let nextLocalId = 201;     // the id we give the next new task (the API has ids 1-200)
let currentFilter = "all"; // "all", "pending", or "completed"
let editingId = null;      // the id of the task being edited, or null
let editDraft = "";        // what the user has typed in the edit box so far
let busy = false;          // true while a request to the API is running


/* ---------------------------------------------------------------------
   3. PAGE ELEMENTS
   We look up each element once and keep it in a variable.
--------------------------------------------------------------------- */
const addForm = document.getElementById("add-form");
const titleInput = document.getElementById("title-input");
const addButton = document.getElementById("add-button");
const charCount = document.getElementById("char-count");
const titleError = document.getElementById("title-error");

const reloadButton = document.getElementById("reload-button");
const retryButton = document.getElementById("retry-button");
const filterButtons = document.querySelectorAll(".filter-btn");
const countAll = document.getElementById("count-all");
const countPending = document.getElementById("count-pending");
const countCompleted = document.getElementById("count-completed");

const loadingBox = document.getElementById("loading");
const loadingText = document.getElementById("loading-text");
const errorBox = document.getElementById("error-box");
const errorText = document.getElementById("error-text");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const toastArea = document.getElementById("toast-area");

const confirmDialog = document.getElementById("confirm-dialog");
const confirmText = document.getElementById("confirm-text");


/* ---------------------------------------------------------------------
   4. API HELPER
   apiRequest() is the ONLY place where the app talks to the API.
   Every CRUD function calls it, so loading, status checks, and error
   messages work the same way for GET, POST, PUT, PATCH, and DELETE.

   method      - "GET", "POST", "PUT", "PATCH", or "DELETE"
   url         - the full address, e.g. API_URL + "/5"
   body        - the data to send (a JavaScript object), or undefined
   loadingMsg  - the text shown next to the spinner while we wait

   It returns { status, data }: the HTTP status code and the JSON answer.
   If anything goes wrong it THROWS an Error with a friendly message.
--------------------------------------------------------------------- */
async function apiRequest(method, url, body, loadingMsg) {
  showLoading(loadingMsg);

  // AbortController lets us cancel the request if it takes too long.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const options = { method: method, signal: controller.signal };

  // Only requests that carry data (POST, PUT, PATCH) need a body.
  // The Content-Type header tells the server "the body is JSON".
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json; charset=UTF-8" };
    options.body = JSON.stringify(body); // turn the JS object into JSON text
  }

  try {
    const response = await fetch(url, options);

    // response.ok is true for status codes 200-299 (success).
    // Anything else (404, 500...) is a failed request.
    if (!response.ok) {
      throw new Error(messageForStatus(response.status));
    }

    const data = await response.json(); // turn the JSON text back into a JS object
    return { status: response.status, data: data };

  } catch (error) {
    // Turn technical errors into messages a normal user understands.
    if (error.name === "AbortError") {
      throw new Error("The server took too long to answer. Please try again.");
    }
    if (error instanceof TypeError) {
      // fetch() throws a TypeError when it cannot reach the server at all
      // (no internet, server down, or the address is wrong).
      throw new Error("Can't reach the server. Please check your internet connection.");
    }
    if (error instanceof SyntaxError) {
      // response.json() failed: the server did not send valid JSON.
      throw new Error("The server sent an answer we could not read.");
    }
    throw error; // our own messages from messageForStatus()

  } finally {
    // "finally" runs whether the request worked or failed.
    clearTimeout(timer);
    hideLoading();
  }
}

// Gives a plain-English message for a failed HTTP status code.
function messageForStatus(status) {
  if (status === 400) return "The server rejected the data we sent (400 Bad Request).";
  if (status === 404) return "That task was not found on the server (404 Not Found).";
  if (status >= 500) return `The server had a problem (${status}). Please try again later.`;
  return `The request failed (status ${status}).`;
}

// Turns a success code into text for the messages, e.g. 201 -> "201 Created".
function describeStatus(status) {
  if (status === 200) return "200 OK";
  if (status === 201) return "201 Created";
  return String(status);
}


/* ---------------------------------------------------------------------
   5. DATA MAPPING
   fromApi() converts one task from the API's format into the format
   the app uses. It makes sure every field has the right data type,
   so a strange value from the API can't break the page.
   (When we SEND data, we build the object with the API's field names
   directly: see addTask, saveEdit, and toggleDone.)
--------------------------------------------------------------------- */
function fromApi(apiTask) {
  return {
    id: Number(apiTask.id),                 // number
    userId: Number(apiTask.userId),         // number
    title: String(apiTask.title ?? ""),     // text (empty if missing)
    completed: apiTask.completed === true,  // true or false only
    isLocal: false                          // true only for tasks created in this session
  };
}

// Finds a task in our list by its id.
function findTask(id) {
  return tasks.find(task => task.id === id);
}


/* ---------------------------------------------------------------------
   6. READ - load the tasks with GET
   Request:  GET https://jsonplaceholder.typicode.com/todos?_limit=20
   Response: 200 OK + a JSON array of 20 task objects
--------------------------------------------------------------------- */
async function loadTasks() {
  if (busy) return;
  hideListError();
  setBusy(true);

  try {
    // "_limit" is a query parameter JSONPlaceholder understands:
    // it sends back only the first 20 tasks instead of all 200.
    const result = await apiRequest("GET", `${API_URL}?_limit=${TASK_LIMIT}`, undefined,
                                    "Loading tasks from the API...");

    // Check the answer really is a list before we use it.
    if (!Array.isArray(result.data)) {
      throw new Error("The server sent the tasks in an unexpected format.");
    }

    tasks = result.data.map(fromApi); // convert each API task into our format
    editingId = null;
    renderTasks();
    showToast(`Loaded ${tasks.length} tasks (GET · ${describeStatus(result.status)}).`, "success");

  } catch (error) {
    // Show the problem in the list area, with a "Try again" button.
    showListError(`Could not load the tasks. ${error.message}`);

  } finally {
    setBusy(false);
  }
}


/* ---------------------------------------------------------------------
   7. CREATE - add a task with POST
   Request:  POST https://jsonplaceholder.typicode.com/todos
             Header: Content-Type: application/json
             Body:   { "userId": 1, "title": "...", "completed": false }
   Response: 201 Created + the same task with a new "id" (always 201)
--------------------------------------------------------------------- */
async function addTask(event) {
  event.preventDefault(); // stop the browser from reloading the page
  if (busy) return;

  // 1. Check the input first. If it's wrong, don't call the API at all.
  const title = titleInput.value.trim(); // remove spaces at the start and end
  const problem = validateTitle(title);
  if (problem) {
    showFieldError(problem);
    titleInput.focus();
    return;
  }
  clearFieldError();

  // 2. Build the data to send, using the API's field names.
  const newTask = { userId: DEFAULT_USER_ID, title: title, completed: false };

  setBusy(true);
  addButton.textContent = "Adding...";
  try {
    // 3. Send it to the API.
    const result = await apiRequest("POST", API_URL, newTask, "Adding task...");

    // 4. Verify the answer: 201 Created, an id came back,
    //    and the title is the one we sent.
    if (result.status !== 201 || typeof result.data.id !== "number" ||
        result.data.title !== newTask.title) {
      throw new Error("The API answered, but the task it sent back doesn't match what we sent.");
    }

    // 5. The API said it worked, so show the task on the page.
    //    The API gives every new task id 201, so we give it our own unique id.
    const task = fromApi(result.data);
    task.id = nextLocalId;
    task.isLocal = true;
    nextLocalId = nextLocalId + 1;

    tasks.unshift(task); // put it at the top of the list
    renderTasks();

    addForm.reset();
    updateCharCount();
    showToast(`Task added (POST · ${describeStatus(result.status)}).`, "success");

  } catch (error) {
    // Keep what the user typed so they can try again.
    showToast(`Could not add the task. ${error.message}`, "error");

  } finally {
    addButton.textContent = "Add task";
    setBusy(false);
  }
}


/* ---------------------------------------------------------------------
   8. UPDATE (title) - edit a task with PUT
   Request:  PUT https://jsonplaceholder.typicode.com/todos/5
             Header: Content-Type: application/json
             Body:   { "userId": 1, "id": 5, "title": "New title", "completed": false }
   Response: 200 OK + the updated task
   PUT REPLACES the whole task, so we send every field, not only the title.
--------------------------------------------------------------------- */

// Edit button: switch that row into "edit mode" (a text box with Save and Cancel).
function startEdit(id) {
  if (busy) return;
  const task = findTask(id);
  editingId = id;
  editDraft = task.title;
  renderTasks();

  const input = document.getElementById("edit-input");
  input.focus();
  input.select();
}

// Cancel button (or the Escape key): leave edit mode without saving.
function cancelEdit() {
  if (busy) return;
  editingId = null;
  editDraft = "";
  renderTasks();
}

// Save button (or the Enter key).
async function saveEdit(id) {
  if (busy) return;
  const task = findTask(id);
  const newTitle = editDraft.trim();

  // Nothing changed: just close the edit box.
  if (newTitle === task.title) {
    cancelEdit();
    showToast("No changes to save.", "info");
    return;
  }

  // Same rules as the Add form (the task itself doesn't count as a duplicate).
  const problem = validateTitle(newTitle, id);
  if (problem) {
    showEditError(problem);
    return;
  }

  // A task created in this session isn't on the server (PUT would answer 404),
  // so we change it on this page only.
  if (task.isLocal) {
    task.title = newTitle;
    editingId = null;
    renderTasks();
    showToast(`Title changed on this page only. ${LOCAL_NOTE}`, "info");
    return;
  }

  // The full task with the new title, using the API's field names.
  const updatedTask = {
    userId: task.userId,
    id: task.id,
    title: newTitle,
    completed: task.completed
  };

  setBusy(true);
  try {
    const result = await apiRequest("PUT", `${API_URL}/${id}`, updatedTask, "Saving the new title...");

    // Verify: 200 OK, and the API sent back the same id and the new title.
    if (result.status !== 200 || Number(result.data.id) !== id || result.data.title !== newTitle) {
      throw new Error("The API answered, but the task it sent back doesn't match our change.");
    }

    task.title = newTitle;
    editingId = null;
    editDraft = "";
    renderTasks();
    showToast(`Title updated (PUT · ${describeStatus(result.status)}).`, "success");

  } catch (error) {
    // The edit box stays open with what the user typed, so they can try again.
    showToast(`Could not update the title. ${error.message}`, "error");

  } finally {
    setBusy(false);
  }
}


/* ---------------------------------------------------------------------
   9. UPDATE (status) - mark done / undone with PATCH
   Request:  PATCH https://jsonplaceholder.typicode.com/todos/5
             Header: Content-Type: application/json
             Body:   { "completed": true }
   Response: 200 OK + the task with the new "completed" value
   PATCH changes ONLY the fields we send, so the body is just one field.
--------------------------------------------------------------------- */
async function toggleDone(id) {
  if (busy) return;
  const task = findTask(id);
  const newValue = !task.completed;      // flip true <-> false
  const label = newValue ? "Done" : "Pending";

  if (task.isLocal) {
    task.completed = newValue;
    renderTasks();
    showToast(`Marked as ${label} on this page only. ${LOCAL_NOTE}`, "info");
    return;
  }

  setBusy(true);
  try {
    const result = await apiRequest("PATCH", `${API_URL}/${id}`, { completed: newValue },
                                    `Marking as ${label.toLowerCase()}...`);

    // Verify: 200 OK, and the API sent back the new value.
    if (result.status !== 200 || result.data.completed !== newValue) {
      throw new Error("The API answered, but the status it sent back doesn't match our change.");
    }

    task.completed = newValue;
    showToast(`Marked as ${label} (PATCH · ${describeStatus(result.status)}).`, "success");

  } catch (error) {
    showToast(`Could not change the status. ${error.message}`, "error");

  } finally {
    // Redraw in both cases. If the request failed, this puts the
    // checkbox back the way it was, because task.completed didn't change.
    renderTasks();
    setBusy(false);
  }
}


/* ---------------------------------------------------------------------
   10. DELETE - remove a task with DELETE
   Request:  DELETE https://jsonplaceholder.typicode.com/todos/5
             (no body)
   Response: 200 OK + an empty object {}
   Note: JSONPlaceholder answers 200 even for an id that doesn't exist,
   so the status code is the only thing we can check here.
--------------------------------------------------------------------- */
async function deleteTask(id) {
  if (busy) return;
  const task = findTask(id);

  // Ask first. Nothing is sent if the user clicks Cancel.
  const confirmed = await askToConfirm(task);
  if (!confirmed) return;

  if (task.isLocal) {
    removeTask(id);
    showToast(`Task removed from this page only. ${LOCAL_NOTE}`, "info");
    return;
  }

  setBusy(true);
  try {
    const result = await apiRequest("DELETE", `${API_URL}/${id}`, undefined, "Deleting task...");

    if (result.status !== 200) {
      throw new Error("The API did not confirm the delete.");
    }

    removeTask(id);
    showToast(`Task deleted (DELETE · ${describeStatus(result.status)}).`, "success");

  } catch (error) {
    showToast(`Could not delete the task. ${error.message}`, "error");

  } finally {
    setBusy(false);
  }
}

// Takes the task out of our list and redraws the table.
function removeTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  if (editingId === id) editingId = null;
  renderTasks();
}

// Opens the confirmation box and waits for the user's answer.
// Returns a Promise: true if they clicked Delete, false for Cancel or Escape.
function askToConfirm(task) {
  if (confirmDialog.open) return Promise.resolve(false); // already asking: don't open it twice

  confirmText.textContent = `"${task.title}" will be removed from the list.`;
  confirmDialog.returnValue = "";
  confirmDialog.showModal();

  return new Promise(resolve => {
    // The "close" event fires when a button is clicked or Escape is pressed.
    // returnValue is the value of the clicked button ("delete" or "cancel").
    confirmDialog.addEventListener("close", () => {
      resolve(confirmDialog.returnValue === "delete");
    }, { once: true });
  });
}


/* ---------------------------------------------------------------------
   11. FILTER - All / Pending / Completed
   This only filters the list already on the page; it sends no request.
   If we asked the API again, it would send back the original data and
   the changes made in this session would disappear.
--------------------------------------------------------------------- */
function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach(button => {
    // aria-pressed="true" marks the selected tab (the CSS colors it blue)
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  });
  renderTasks();
}

// Returns only the tasks that match the selected filter.
function visibleTasks() {
  if (currentFilter === "pending") return tasks.filter(task => !task.completed);
  if (currentFilter === "completed") return tasks.filter(task => task.completed);
  return tasks;
}


/* ---------------------------------------------------------------------
   12. VALIDATION
   validateTitle() returns a message if the title is wrong,
   or an empty string "" if the title is OK.
   ignoreId: when editing, the task being edited is not a "duplicate" of itself.
--------------------------------------------------------------------- */
function validateTitle(title, ignoreId) {
  if (title === "") {
    return "Please enter a task title.";
  }
  if (title.length < TITLE_MIN) {
    return `The title is too short. Use at least ${TITLE_MIN} characters.`;
  }
  if (title.length > TITLE_MAX) {
    return `The title is too long. Use at most ${TITLE_MAX} characters (you have ${title.length}).`;
  }
  // No two tasks with the same title (ignoring upper/lower case).
  const sameTitle = tasks.some(task =>
    task.id !== ignoreId && task.title.toLowerCase() === title.toLowerCase());
  if (sameTitle) {
    return "A task with this title already exists.";
  }
  return "";
}

// Shows the error message under the Add form's title box and marks the box red.
function showFieldError(message) {
  titleError.textContent = message;
  titleError.hidden = false;
  titleInput.setAttribute("aria-invalid", "true");
}

function clearFieldError() {
  titleError.textContent = "";
  titleError.hidden = true;
  titleInput.removeAttribute("aria-invalid");
}

// The same, for the edit box inside a table row.
function showEditError(message) {
  const input = document.getElementById("edit-input");
  const error = document.getElementById("edit-error");
  error.textContent = message;
  error.hidden = false;
  input.setAttribute("aria-invalid", "true");
  input.focus();
}

function clearEditError() {
  const input = document.getElementById("edit-input");
  const error = document.getElementById("edit-error");
  error.hidden = true;
  input.removeAttribute("aria-invalid");
}

// Updates the "12 / 100" counter under the title box while typing.
function updateCharCount() {
  const length = titleInput.value.trim().length;
  charCount.textContent = `${length} / ${TITLE_MAX}`;
  charCount.classList.toggle("over", length > TITLE_MAX);
}


/* ---------------------------------------------------------------------
   13. DRAWING THE TASK LIST
   renderTasks() rebuilds the table from the "tasks" array.
   We use textContent (not innerHTML) so a title like "<b>hi</b>"
   is shown as plain text and can't run code on the page.
--------------------------------------------------------------------- */
function renderTasks() {
  // Update the numbers on the filter tabs.
  const doneCount = tasks.filter(task => task.completed).length;
  countAll.textContent = tasks.length;
  countPending.textContent = tasks.length - doneCount;
  countCompleted.textContent = doneCount;

  // Rebuild the rows for the tasks that match the filter.
  taskList.innerHTML = "";
  const shown = visibleTasks();
  shown.forEach(task => taskList.appendChild(buildRow(task)));

  // A friendly message when there is nothing to show.
  if (shown.length === 0) {
    if (tasks.length === 0) emptyMessage.textContent = "No tasks to show.";
    else if (currentFilter === "pending") emptyMessage.textContent = "No pending tasks. Nice work!";
    else emptyMessage.textContent = "No completed tasks yet.";
  }
  emptyMessage.hidden = shown.length > 0;
}

// Builds one table row (<tr>) for one task.
function buildRow(task) {
  const row = document.createElement("tr");
  if (task.completed) row.classList.add("is-done");

  // Column 1: the "Done" checkbox (sends a PATCH when clicked)
  const checkCell = makeCell("cell-check");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.disabled = busy;
  checkbox.setAttribute("aria-label", `Mark "${task.title}" as ${task.completed ? "pending" : "done"}`);
  checkbox.addEventListener("change", () => toggleDone(task.id));
  checkCell.appendChild(checkbox);

  // Column 2: id
  const idCell = makeCell("cell-id", task.id);

  // Column 3: title, or the edit box if this task is being edited
  const titleCell = makeCell("cell-title");
  if (task.id === editingId) {
    titleCell.appendChild(buildEditBox(task));
  } else {
    const titleText = document.createElement("span");
    titleText.className = "task-title";
    titleText.textContent = task.title;
    titleCell.appendChild(titleText);

    if (task.isLocal) {
      const newBadge = document.createElement("span");
      newBadge.className = "badge badge-new";
      newBadge.textContent = "New - this session";
      newBadge.title = "Created in this session. JSONPlaceholder does not really save new tasks.";
      titleCell.appendChild(newBadge);
    }
  }

  // Column 4: user
  const userCell = makeCell("cell-user", `User ${task.userId}`);

  // Column 5: status. completed true/false is shown as "Done" / "Pending".
  const statusCell = makeCell("cell-status");
  const statusBadge = document.createElement("span");
  statusBadge.className = task.completed ? "badge badge-done" : "badge badge-pending";
  statusBadge.textContent = task.completed ? "Done" : "Pending";
  statusCell.appendChild(statusBadge);

  // Column 6: Edit and Delete buttons (hidden while this row is being edited)
  const actionsCell = makeCell("cell-actions");
  if (task.id !== editingId) {
    actionsCell.append(
      makeButton("Edit", "btn btn-secondary btn-small", () => startEdit(task.id),
                 `Edit "${task.title}"`),
      makeButton("Delete", "btn btn-danger-outline btn-small", () => deleteTask(task.id),
                 `Delete "${task.title}"`)
    );
  }

  row.append(checkCell, idCell, titleCell, userCell, statusCell, actionsCell);
  return row;
}

// The text box with Save and Cancel that replaces the title while editing.
function buildEditBox(task) {
  const wrapper = document.createElement("div");

  const editRow = document.createElement("div");
  editRow.className = "edit-row";

  const input = document.createElement("input");
  input.type = "text";
  input.id = "edit-input";
  input.value = editDraft;
  input.disabled = busy;
  input.setAttribute("aria-label", "New task title");
  input.setAttribute("aria-describedby", "edit-error");
  input.addEventListener("input", () => {
    editDraft = input.value; // remember what was typed
    clearEditError();
  });
  input.addEventListener("keydown", event => {
    if (event.key === "Enter") saveEdit(task.id);
    if (event.key === "Escape") cancelEdit();
  });

  editRow.append(
    input,
    makeButton("Save", "btn btn-primary btn-small", () => saveEdit(task.id)),
    makeButton("Cancel", "btn btn-secondary btn-small", cancelEdit)
  );

  const error = document.createElement("p");
  error.id = "edit-error";
  error.className = "field-error";
  error.hidden = true;

  wrapper.append(editRow, error);
  return wrapper;
}

// Small helpers so buildRow() stays short.
function makeCell(className, text) {
  const cell = document.createElement("td");
  cell.className = className;
  if (text !== undefined) cell.textContent = text;
  return cell;
}

function makeButton(label, className, onClick, ariaLabel) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.disabled = busy;
  if (ariaLabel) button.setAttribute("aria-label", ariaLabel);
  button.addEventListener("click", onClick);
  return button;
}


/* ---------------------------------------------------------------------
   14. USER FEEDBACK
   Loading indicator, busy state, toast messages, and the list error box.
--------------------------------------------------------------------- */
function showLoading(message) {
  loadingText.textContent = message || "Loading...";
  loadingBox.hidden = false;
}

function hideLoading() {
  loadingBox.hidden = true;
}

// While a request runs, disable the buttons so the user can't click twice
// or start a second change before the first one is confirmed.
function setBusy(isBusy) {
  busy = isBusy;
  const controls = document.querySelectorAll(
    "#add-button, #reload-button, #retry-button, #task-list button, #task-list input");
  controls.forEach(control => { control.disabled = isBusy; });
}

// Shows a small message in the bottom-right corner.
// type is "success", "error", or "info". Click it to close it early.
function showToast(message, type) {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.setAttribute("role", type === "error" ? "alert" : "status");
  toast.textContent = message;
  toast.addEventListener("click", () => toast.remove());
  toastArea.appendChild(toast);

  // Errors and notes stay longer so there is time to read them.
  const seconds = type === "success" ? 4 : 7;
  setTimeout(() => toast.remove(), seconds * 1000);
}

function showListError(message) {
  errorText.textContent = message;
  errorBox.hidden = false;
}

function hideListError() {
  errorBox.hidden = true;
}


/* ---------------------------------------------------------------------
   15. START THE APP
   Connect the buttons and the form to their functions,
   then load the tasks as soon as the page opens.
--------------------------------------------------------------------- */
addForm.addEventListener("submit", addTask);
reloadButton.addEventListener("click", loadTasks);
retryButton.addEventListener("click", loadTasks);
filterButtons.forEach(button => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});
titleInput.addEventListener("input", () => {
  updateCharCount();
  clearFieldError(); // hide the old error as soon as the user starts fixing it
});

loadTasks();
