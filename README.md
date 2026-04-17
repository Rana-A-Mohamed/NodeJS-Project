# Online Course Platform

A comprehensive RESTful API and Frontend for an online learning platform where instructors can create courses, and students can enroll, track progress, and participate in discussions.

## Tech Stack
- **Backend**: Node.js, Express, MongoDB (Mongoose)
- **Frontend**: Angular 19+, Vanilla CSS (Stunning Aesthetics)
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator

## Features
- **Roles**: Instructor and Student access levels
- **Courses**: Instructors can create, edit, publish, and delete courses.
- **Lessons**: Courses contain multiple lessons with durations and free-preview support.
- **Enrollments**: Students can enroll in courses, track progress, and rate courses upon completion.
- **Comments/Discussions**: Threaded discussions on lessons for enrolled students.
- **Search & Pagination**: Find courses by category, search text, with structured pagination.
- **Centralized Error Handling**: Standardized error responses and validations.

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- MongoDB running locally or a MongoDB Atlas URI

### 2. Backend Setup
\`\`\`bash
cd backend
npm install
\`\`\`
Copy `.env.example` to `.env`:
\`\`\`bash
cp .env.example .env
\`\`\`
*(Update the MONGO_URI in the `.env` file if necessary)*

### 3. Seed Database (Optional but recommended)
\`\`\`bash
npm run seed
\`\`\`
This populates test Instructor and Student accounts, courses, lessons, and sample enrollments.

### 4. Run the Backend
\`\`\`bash
npm run dev
\`\`\`
*Server will start on `http://localhost:5000`*

### 5. Frontend Setup
\`\`\`bash
cd frontend
npm install
npm start
\`\`\`
*Angular App will run on `http://localhost:4200`*

## Postman Collection
A complete Postman collection is included in the repository root: `postman_collection.json`. 
Import this file into Postman to explore and test all API endpoints seamlessly.
