# BugTrack – Development Activities Report

## 1. Project Overview

**Project Name:** BugTrack – Software Bug Tracking System

**Technology Stack:** MongoDB, Express.js, React.js, Node.js (MERN)

**GitHub Repository:** https://github.com/Ashrith5821/BugTrack

BugTrack is a web-based application developed to report, track, update, and manage software bugs. It uses React for the frontend, Node.js and Express.js for the backend, and MongoDB for database storage.

## 2. Development Activities

### Activity 1: Database Schema Creation

**File:** `backend/models/Bug.js`

**Objective:** Create a database structure to store bug information.

**Work Completed:**
- Created a Mongoose schema named Bug.
- Added fields for title, description, priority, status, and assigned developer.
- Made title and description mandatory.
- Added priority options: Low, Medium, High, and Critical.
- Added status options: Open, In Progress, and Fixed.
- Set default priority to Medium.
- Set default status to Open.
- Set the assigned developer default to Unassigned.
- Added automatic creation and update timestamps.

**Outcome:** Created a structured database model for storing bug reports.

### Activity 2: Backend API Development

**Files:**
- `backend/server.js`
- `backend/routes/bugRoutes.js`
- `backend/package.json`

**Objective:** Develop backend services to manage bug records.

**Work Completed:**
- Created an Express server on port 5000.
- Connected the backend to MongoDB using Mongoose.
- Configured CORS and JSON request handling.
- Created REST API routes for bug management.
- Implemented CRUD operations:
  - Create bugs using POST.
  - Retrieve bugs using GET.
  - Update bugs using PUT.
  - Delete bugs using DELETE.
- Mounted the bug routes at `/api/bugs`.
- Retrieved all bugs in newest-first order using the `createdAt` timestamp.
- Added `404` responses for bug IDs that do not match an existing record.
- Added Mongoose schema validation for required fields and allowed priority and status values.
- Enabled update validation with `runValidators: true`.
- Added JSON error responses for validation failures, invalid IDs, missing records, and database errors.

**API Endpoints:**

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/bugs` | Add a new bug |
| GET | `/api/bugs` | Get all bugs |
| GET | `/api/bugs/:id` | Get one bug |
| PUT | `/api/bugs/:id` | Update a bug |
| DELETE | `/api/bugs/:id` | Delete a bug |

**Outcome:** Developed backend APIs to perform bug management operations.

### Activity 3: React Frontend Development

**Files:**
- `frontend/src/App.jsx`
- `frontend/src/App.css`
- `frontend/src/index.css`
- `frontend/src/main.jsx`

**Objective:** Develop a simple and user-friendly dashboard.

**Work Completed:**
- Created a React-based dashboard.
- Developed a form to add and edit bugs.
- Added fields for title, description, priority, status, and assigned developer.
- Created a table to display bug records.
- Added case-insensitive search functionality to find bugs by title.
- Added Edit and Delete buttons.
- Added a Cancel Edit action to restore the new-bug form.
- Added a browser confirmation prompt before deleting a bug.
- Created dashboard cards to display total bugs and bug status counts.
- Designed the interface using CSS.
- Added loading, empty, and error displays.
- Added responsive styles for tablet and mobile screen sizes.

**Outcome:** Developed a user-friendly interface to manage and track software bugs.

### Activity 4: Frontend and Backend Integration

**Files:**
- `frontend/src/App.jsx`
- `backend/server.js`
- `backend/routes/bugRoutes.js`
- `backend/models/Bug.js`

**Objective:** Connect the React frontend with the backend API.

**Work Completed:**
- Integrated Axios for HTTP communication.
- Connected the frontend to `http://localhost:5000/api/bugs`.
- Implemented the Axios calls directly in `frontend/src/App.jsx`; there is no separate API service module or separate Axios configuration file.
- Used GET requests to retrieve bug records.
- Used POST requests to create bug reports.
- Used PUT requests to update bug information.
- Used DELETE requests to remove bug records.
- Used React state to update the interface.
- Refreshed the displayed bug records after operations.

**Outcome:** Successfully connected the frontend and backend, allowing users to manage bug records through the application.

### Activity 5: Application Testing and Validation

**Objective:** Verify that the main application features work correctly.

**Manual Testing Performed:**

The following tests were performed using the application in the browser:

1. **Add Bug:** Created a bug titled "Login button is not working" with High priority, Open status, and Developer 1 assignment.
2. **Edit Bug:** Clicked Edit and verified that the update form displayed the existing bug details.
3. **Update Status:** Changed the status from Open to In Progress and verified the updated status in the table.
4. **Delete Confirmation:** Clicked Delete and verified that a confirmation message appeared. Selected Cancel and confirmed that the bug remained.
5. **Search:** Searched for "Login" and verified that the matching bug appeared.
6. **Dashboard Validation:** Checked the total bug count and status counts.
7. **Fixed Status Validation:** Changed the bug status to Fixed and verified that the dashboard displayed the updated Fixed count.

**Automated Testing Status:**
- No dedicated automated test suite was configured.
- Jest, Vitest, React Testing Library, and Supertest test files were not present.
- Frontend lint and build scripts are available, but their execution has not been documented as completed.

**Outcome:** The main bug management features were manually tested in the browser and their expected behavior was verified.

These tests were performed by the user. Test logs and screenshots are not stored in this repository, so there are no repository artifacts that provide automated verification or execution records for the manual test results.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| MongoDB | Database storage |
| Express.js | Backend API development |
| React.js | Frontend development |
| Node.js | Server-side JavaScript |
| Mongoose | MongoDB object modeling |
| Axios | Frontend-backend communication |
| HTML and CSS | Structure and styling |
| Git and GitHub | Version control |

## 4. Conclusion

The BugTrack project was developed using the MERN stack. The development activities included database schema creation, backend API development, React frontend development, frontend-backend integration, and application testing.

The application supports creating, viewing, editing, searching, and deleting bug reports.

This project demonstrates the practical implementation of full-stack web development concepts to build a software bug tracking system.