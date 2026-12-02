# StudyFlow — Frontend

A responsive student task management and Pomodoro study tracker built with **React**, **Vite**, and **Material UI (MUI)**.

---

## Tech Stack

- **Framework:** React (Vite)
- **UI Library:** Material UI (`@mui/material`, `@mui/icons-material`)
- **Routing:** React Router DOM (`react-router-dom`)
- **State Management:** React Context API (`ThemeContext`, `AppContext`)
- **Persistence (Temporary):** `localStorage` / `sessionStorage` (ready to be swapped with Backend APIs)

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

### Demo Account
You can log in immediately using the pre-loaded demo account or create a new account from `/signup`:
- **Email:** `student@example.com`
- **Password:** `123456`

---

## Features Implemented

- **Authentication:** Login, Sign Up, Remember Me, Forgot Password modal, and Protected Routes (`/dashboard`, `/tasks`, `/pomodoro`, `/profile`).
- **Dashboard:** Live task statistics (Pending / Completed) and upcoming/overdue tasks overview.
- **My Tasks:** Full CRUD (Add, Edit, Delete with confirmation), status toggle via checkbox/chip, overdue detection, search by title, filter by category & due date, and status tabs (All / Pending / Completed).
- **Pomodoro Timer:** Focus, Short Break, and Long Break modes, customizable durations, task linking from `My Tasks`, and automatic logging to Study Sessions.
- **Profile & Achievements:** Edit profile info, change password, and live Daily / Weekly achievement metrics.
- **UI/UX:** Light & Dark mode support, fully responsive for Desktop and Mobile.

---

## Note for Backend & Database Team

All application state and data operations are centralized in **`src/context/AppContext.jsx`**. Currently, it simulates backend persistence using `localStorage`. Once the backend APIs are ready, we will only replace the functions inside `AppContext.jsx` with API requests—no UI changes will be required.

### Key Database Notes
- **`Users` table:** Needs `id`, `full_name`, `email` (unique), `password_hash`, and `created_at` (used for `Member since`).
- **`Tasks` table:** Needs `id`, `user_id`, `title`, `category` (`Assignment` | `Project` | `Report` | `Quiz`), `due_date` (`YYYY-MM-DD`), `status` (`Pending` | `Completed`), and **`completed_at`** (nullable timestamp — required to calculate Daily and Weekly completed tasks).
- **`Study_Sessions` table:** Needs `id`, `user_id`, `name`, `duration_minutes`, and `completed_at`.

---

## API Contract (Expected Endpoints)

> All protected routes expect an `Authorization: Bearer <token>` header (or HTTP-only cookie).

### 1. Authentication

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Register a new student account |
| `POST` | `/api/auth/login` | Authenticate user and return token + user info |
| `POST` | `/api/auth/forgot-password` | Send password reset email |
| `POST` | `/api/auth/logout` | Invalidate session/token |

**`POST /api/auth/signup` — Request:**
```json
{
  "fullName": "Mohamed Saleh",
  "email": "student@example.com",
  "password": "securePassword123"
}
```

**`POST /api/auth/login` — Request:**
```json
{
  "email": "student@example.com",
  "password": "securePassword123"
}
```

**Auth Success Response (`200 OK` / `201 Created`):**
```json
{
  "token": "jwt_access_token_here",
  "user": {
    "id": "1",
    "fullName": "Mohamed Saleh",
    "email": "student@example.com",
    "memberSince": "2026-05-18"
  }
}
```

---

### 2. Tasks Management

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks` | Get all tasks for the logged-in user |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/:id` | Update task details |
| `PATCH` | `/api/tasks/:id/status` | Toggle task status (`Pending` / `Completed`) |
| `DELETE` | `/api/tasks/:id` | Delete a task |

**`POST /api/tasks` & `PUT /api/tasks/:id` — Request:**
```json
{
  "title": "Algorithms Assignment",
  "category": "Assignment",
  "dueDate": "2026-12-05",
  "status": "Pending"
}
```

**Task Object Response:**
```json
{
  "id": 1,
  "title": "Algorithms Assignment",
  "category": "Assignment",
  "dueDate": "2026-12-05",
  "status": "Pending",
  "completedAt": null
}
```

---

### 3. Pomodoro Study Sessions

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/sessions` | Get completed study sessions for the logged-in user |
| `POST` | `/api/sessions` | Log a newly completed focus session |

**`POST /api/sessions` — Request:**
```json
{
  "name": "Algorithms Practice",
  "duration": 25
}
```

**Session Object Response:**
```json
{
  "id": 1,
  "name": "Algorithms Practice",
  "duration": 25,
  "completedAt": "2026-11-30T10:30:00Z"
}
```

---

### 4. Profile & Achievements

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/profile` | Get user info + calculated daily & weekly achievements |
| `PUT` | `/api/profile` | Update `fullName` and `email` |
| `PUT` | `/api/profile/password` | Change account password |

**`GET /api/profile` — Response:**
```json
{
  "user": {
    "id": "1",
    "fullName": "Mohamed Saleh",
    "email": "student@example.com",
    "memberSince": "2026-05-18"
  },
  "achievements": {
    "daily": {
      "tasksCompleted": 2,
      "studyMinutes": 50
    },
    "weekly": {
      "tasksCompleted": 7,
      "studyMinutes": 150
    }
  }
}
```

**`PUT /api/profile/password` — Request:**
```json
{
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword456"
}
```