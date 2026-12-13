# TaskFlow – Video Presentation Script (2 Members, ~10 minutes)

**Subject:** ITE 109 – Systems Integration and Architecture
**Project:** TaskFlow – a CRUD Task Manager using the JSONPlaceholder REST API
**Target length:** about **10½ minutes**, around 5 minutes per member (the requirement is **at least 10 minutes**)
**Deadline:** Tuesday, December 15, 2026
**Slides:** `TaskFlow_Presentation.pptx` (14 slides). The script says when to change slides.

## What to submit on Tuesday

| File | Name it |
|---|---|
| The video (at least 10 minutes) | as your instructor asks |
| The slides | `Groupnumber_Presentation.pptx` (or `.pdf`) |
| The data mapping table | `Groupnumber_API_DataMapping.pdf` |
| The source code | `Groupnumber_SourceCode.link` (or paste the GitHub link) |

> 📝 **Ang video ug ang slides magkauban:** i-record ninyo ang inyong screen samtang nag-present gamit ang slides, dayon mo-switch mo sa Postman ug sa app para sa demo. Ang PPTX file i-submit pud nga separate.

> 📝 **Ngano 10½ ug dili eksakto 10?** Kung mo-target mo og eksakto 10:00, dali ra kaayo mahulog og 9:50 kung paspas mo og sulti. Ang gamay nga extra kay para safe.

---

## The two roles

| Member | Designated role | Parts | Time |
|---|---|---|---|
| **Member 1** – [Name] | **Project Lead & Front-end Developer** | Part 1, 2, 3, 4, 5 | ~5:15 |
| **Member 2** – [Name] | **API Integration Developer & QA / Documentation** | Part 6, 7, 8, 9, 10 | ~5:15 |

> 📝 **Tip:** Ilisi ang `[Name]` sa inyong tinuod nga pangalan. Member 1 mo-una og 5 minutos, dayon Member 2 sa ikaduhang 5 minutos. Sayon ni i-record nga duha ka clip ra.

---

## Before you record (checklist)

- [ ] `TaskFlow_Presentation.pptx` is open in PowerPoint. Press **F5** to start the slideshow when you record.
- [ ] Internet is working (the app needs it to reach JSONPlaceholder).
- [ ] VS Code → right-click `index.html` → **Open with Live Server** → the app opens at `http://127.0.0.1:5500/index.html` with 20 tasks. Press **Ctrl+F5** once.
- [ ] Postman is open with `TaskFlow.postman_collection.json` imported. Send every request once to check.
- [ ] Have these ready: the Postman Public REST APIs collection page (showing JSONPlaceholder), `DATA_MAPPING.md` (or the PDF), and `app.js` in VS Code.
- [ ] Zoom in (Ctrl + `+`) in the browser, VS Code, and Postman so the text is readable.

---

# MEMBER 1 – [Name] *(~5:15)*

## PART 1 – Introduction *(~0:45)*

**[SCREEN]** **Slide 1** (title). Change to **Slide 2** (team and roles) before Member 1's last line.

**MEMBER 1:**
> Good day, Ma'am. This is our ITE 109 Final Project, **TaskFlow**.
>
> I am **[Member 1 Name]**, the **Project Lead and Front-end Developer**. I handled the planning, the user interface, and testing the app.

**MEMBER 2:**
> And I am **[Member 2 Name]**, the **API Integration Developer and QA / Documentation**. I handled connecting the app to the API, testing it in Postman, and the data mapping.

**MEMBER 1:**
> In this video, we'll show the purpose of our app, our tech stack and API, our data mapping, how we implemented and tested the API, and a demo on localhost.

## PART 2 – Purpose, tech stack, and API *(~1:30)*

**[SCREEN]** **Slide 3** (What TaskFlow does). Change to **Slide 4** (Tech stack) at "Our tech stack is…".

**MEMBER 1:**
> TaskFlow is a simple **task manager**. Users can **view**, **add**, **edit**, **mark as done**, and **delete** tasks. That covers all four CRUD operations: **Create, Read, Update, and Delete**. A real-world use is a student tracking assignments, or a small team tracking their work.
>
> Our tech stack is plain **HTML, CSS, and JavaScript**. **index.html** is the page structure, **style.css** is the design, and **app.js** is the logic that checks inputs, calls the API, and shows the tasks. There's no framework and no database, so we can explain every line. We run it on **localhost** using VS Code's **Live Server**.

**[SCREEN]** **Slide 5** (Our API: JSONPlaceholder).

**MEMBER 1:**
> For the API, we chose **JSONPlaceholder** from the **Postman Public REST APIs collection**, using its **todos** resource. We chose it because it's free, needs **no API key**, supports **GET, POST, PUT, PATCH, and DELETE**, and its todo data fits a task manager exactly. Each task has four fields: `userId`, `id`, `title`, and `completed`.

## PART 3 – The API limitation *(~0:45)*

**[SCREEN]** **Slide 6** (The API only simulates saving).

**MEMBER 1:**
> One important thing we found while testing: **JSONPlaceholder only simulates saving.** It answers POST, PUT, PATCH, and DELETE with a success status, but doesn't really save anything. Every new task comes back with the same ID, **201**.
>
> So, as our guidelines say, our app **verifies every API response** first, and only then updates the screen. New tasks get their own unique IDs, 201, 202, 203, and a **"New - this session"** badge.

## PART 4 – Postman: GET and POST *(~1:00)*

**[SCREEN]** Show **Slide 7** for a moment, then switch to Postman → open **1. GET all tasks (Read)**. Show the **Params** tab, then click **Send**.

**MEMBER 1:**
> We tested the API in **Postman** before building the app. This is **GET all tasks**. The method is **GET**, the URL uses our `baseUrl` variable plus `/todos`, and in **Params** we have **`_limit` = 20**, so we only get 20 tasks. I click **Send**, and the response is **200 OK**, with a JSON array of tasks in the body.

**[SCREEN]** Open **3. POST a new task (Create)**. Show the **Headers** tab, then the **Body** tab. Click **Send**.

**MEMBER 1:**
> This is **POST**, to create a task. The **header** `Content-Type: application/json` tells the server our body is JSON. The **body** has `userId`, `title`, and `completed`. I click **Send**, and we get **201 Created**, with the new task and **id 201**.

## PART 5 – App demo: Read, validation, Create *(~1:15)*

**[SCREEN]** Show **Slide 8** for a moment, then switch to the browser at `http://127.0.0.1:5500/index.html`. Refresh the page.

**MEMBER 1:**
> Now the app on **localhost**. When the page opens, it sends a **GET** request. You can see the loading spinner, then 20 tasks, and the message **"Loaded 20 tasks, GET, 200 OK."** The titles are in Latin because JSONPlaceholder is a practice API, and this is its own sample data.

**[SCREEN]** Click **Add task** with an empty box. Then type `ab` → **Add task**.

**MEMBER 1:**
> First, **validation**. An empty title shows **"Please enter a task title,"** and a two-letter title shows **"The title is too short."** These checks happen **before** calling the API, so no request is sent for bad input.

**[SCREEN]** Type `Finish the IT 109 video presentation` → **Add task**.

**MEMBER 1:**
> Now a valid title. The app sends a **POST**, the API answers **201 Created**, our app checks the response, and the task appears at the top with the **"New - this session"** badge. Now I'll pass it to [Member 2 Name] for the API implementation.

---

# MEMBER 2 – [Name] *(~5:15)*

## PART 6 – Data mapping *(~1:00)*

**[SCREEN]** **Slide 9** (Data mapping).

**MEMBER 2:**
> Thank you. To make our app and the API compatible, we made a **data mapping table**.
>
> The **#** column maps to the API's **`id`**, a **number** given by the API. The **Task title** maps to **`title`**, a **string**, which is **required** and must be 3 to 100 characters. The **User** column maps to **`userId`**, a **number**. And the **Done** checkbox and **Status** badge map to **`completed`**, a **boolean**, shown as **"Done"** for true and **"Pending"** for false.
>
> In our code, the function **`fromApi()`** does this mapping and makes sure every field has the correct data type.

## PART 7 – How we implemented the API *(~1:15)*

**[SCREEN]** **Slide 10** (How the app talks to the API). Optional: show `apiRequest()` in `app.js` (around line 113).

**MEMBER 2:**
> Our app talks to the API using JavaScript's built-in **`fetch()`**. The key function is **`apiRequest()`**, the **only** place in our code that calls the API. It works like this:
>
> It shows a **loading spinner**. If we're sending data, it adds the **`Content-Type: application/json`** header and converts our data to JSON. It sends the request with **`await fetch()`**, then checks **`response.ok`**. If the status isn't successful, it shows a clear error, like "404 Not Found." If there's no internet or the server takes more than 10 seconds, it also shows a friendly message.

**[SCREEN]** **Slide 11** (Every CRUD operation, one pattern).

**MEMBER 2:**
> Every CRUD function follows the same pattern: **validate** the input, **send** the request, **verify** the response, and only then **update the screen**. We use **GET** to read, **POST** to create, **PUT** to edit a title, **PATCH** to mark done, and **DELETE** to delete.

## PART 8 – Postman: PUT, PATCH, DELETE, and error check *(~1:15)*

**[SCREEN]** Show **Slide 12** (PUT vs PATCH) for a moment, then switch to Postman → **4. PUT a task**. Show the Body, click **Send**.

**MEMBER 2:**
> Here's **PUT**. The task ID is in the URL as a **path parameter**, `/todos/1`, and we send the **whole task**, because PUT **replaces** the entire task. The response is **200 OK**.

**[SCREEN]** Open **5. PATCH a task**. Show the Body, click **Send**.

**MEMBER 2:**
> **PATCH** is different: it changes **only the fields we send**. So the body is just `completed: true`. The response is **200 OK**.

**[SCREEN]** Open **6. DELETE a task**, click **Send**. Then click the **Test Results** tab.

**MEMBER 2:**
> **DELETE** has no body, and the response is **200 OK**. Each request also has **tests** that check the status code and data, and they pass.

**[SCREEN]** Open **8. GET the task we just POSTed**, click **Send** (expect **404**).

**MEMBER 2:**
> And this request tries to GET task 201, the one we created with POST. We get **404 Not Found**, which proves the API only simulates saving.

## PART 9 – App demo: Update, filter, Delete *(~1:15)*

**[SCREEN]** Show **Slide 13** for a moment, then switch to the browser. Click **Edit** on task #1, change the title, **Save**.

**MEMBER 2:**
> Back to the app. When I click **Edit** and **Save**, the app sends a **PUT** request. The API answers **200 OK**, the app checks the returned title, and the row updates.

**[SCREEN]** Tick the **Done** checkbox of task #1, then click the **Completed** tab, then **All**.

**MEMBER 2:**
> Ticking this checkbox sends a **PATCH** with `completed: true`, and the badge changes to **Done**. These filter tabs show only pending or completed tasks.

**[SCREEN]** Click **Delete** on a task → **Delete**. Then click **Reload from API**.

**MEMBER 2:**
> For **Delete**, the app asks for confirmation first, then sends a **DELETE** request, and the task is removed after the API answers **200 OK**. And when I click **Reload from API**, the original tasks come back, again because the API doesn't really save changes.

## PART 10 – Closing *(~0:30)*

**[SCREEN]** **Slide 14** (Summary and thank you).

**MEMBER 2:**
> To summarize, TaskFlow is a CRUD web app running on localhost that uses the **JSONPlaceholder** REST API with **GET, POST, PUT, PATCH, and DELETE**. It validates inputs, verifies every response, and gives the user clear feedback. My part was the API integration, the Postman testing, and the data mapping, while [Member 1 Name] handled the planning, the interface, and testing the app.
>
> Thank you for watching, Ma'am!

---

## Timing summary

| Part | Speaker | Time |
|---|---|---|
| 1. Introduction | Member 1 (+ Member 2's one-line intro) | 0:45 |
| 2. Purpose, tech stack, and API | Member 1 | 1:30 |
| 3. API limitation | Member 1 | 0:45 |
| 4. Postman: GET and POST | Member 1 | 1:00 |
| 5. App demo: Read, validation, Create | Member 1 | 1:15 |
| **Member 1 total** | | **~5:15** |
| 6. Data mapping | Member 2 | 1:00 |
| 7. How we implemented the API | Member 2 | 1:15 |
| 8. Postman: PUT, PATCH, DELETE, 404 | Member 2 | 1:15 |
| 9. App demo: Update, filter, Delete | Member 2 | 1:15 |
| 10. Closing | Member 2 | 0:30 |
| **Member 2 total** | | **~5:15** |
| **Total** | | **~10:30** |

> 📝 **Kung mubo ra (ubos sa 10:00):** hinay-hinaya ang pag-click sa demo, ug pause og 2–3 segundos aron makita ang response sa Postman ug ang green messages sa app. Pwede pud i-add ang duplicate title test: i-type ang same title balik ug ipakita ang "A task with this title already exists."
>
> 📝 **Postman tip:** Naa'y test nga "Response time is under 3 seconds." Kung hinay ang internet, basin mo-fail kini. I-send lang usab.

---

## Recording tips

1. **Two clips are enough:** Member 1 records Parts 1–5, Member 2 records Parts 6–10. Join them in **CapCut** or **Clipchamp** (built into Windows). Record Member 2's one-line intro in Part 1 together, or add it as a short clip.
2. **Speak slowly and clearly**, and **say your role**. The rubric checks both.
3. **Check the final video is at least 10:00** before submitting.

---

## Practice tips (para dili ka kulbaan)

1. **Basaha og kusog (out loud)** 3 to 5 times, not just in your head. Mas mo-relax imong baba ug dila sa English words.
2. **Practice with the app and Postman open**, para kabalo ka kanus-a mo-click samtang nagsulti.
3. **Use a timer.** Target about 5 minutes for your part. Kung paspas kaayo, hinayi.
4. **Mark this paper with a pen:** circle the words that are hard to say, and draw a line ( / ) where you want to pause and breathe.
5. **Practice the handoff together once:** the end of Part 5, when Member 1 passes it to Member 2.
6. **It's okay to make mistakes.** You're recording, not presenting live. If you make a mistake, just stop and record that part again.
7. **Don't memorize it word for word.** Understand what each part means, then say it in your own words. Mas natural ug dili ka ma-blangko.
