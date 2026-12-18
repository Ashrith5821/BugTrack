# BugTrack – Software Bug Tracking System

## About the Project
BugTrack is a MERN stack web application used to report, track, manage, and resolve software bugs.

## Technologies Used
- MongoDB – Database
- Express.js – Backend framework
- React.js – Frontend library
- Node.js – Runtime environment
- CSS – Styling
- Axios – API communication

## Features
- Add new bugs
- View all reported bugs
- Edit bug details
- Delete bugs
- Search bugs by title
- Set bug priority (Low, Medium, High, Critical)
- Update bug status (Open, In Progress, Fixed)
- Dashboard with bug statistics

## Project Structure
- backend – Server, API routes, and database models
- frontend – React user interface

## How to Run the Project

### 1. Clone the repository
git clone https://github.com/Ashrith5821/BugTrack.git

### 2. Start the backend
cd BugTrack/backend
npm install

Create a `.env` file and add your MongoDB connection string:

MONGO_URI=your_mongodb_connection_string

Start the backend:

npm run dev

### 3. Start the frontend
Open another terminal:

cd BugTrack/frontend
npm install
npm run dev

Open http://localhost:5173 in your browser.

## Author
Ashrith
