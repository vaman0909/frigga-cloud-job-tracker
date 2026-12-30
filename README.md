# Smart Job Application Tracker

A full-stack MERN application that helps users manage and track their job applications in one place.

## Features

- User registration and login.
- JWT-based authentication.
- Create, view, update, and delete job applications.
- Track application statuses such as Applied and Interview.
- Dashboard with job application statistics.
- MongoDB database integration.
- React-based frontend with a user-friendly interface.

## Technology Stack

**Frontend**
- React
- Vite
- JavaScript
- Axios
- React Router
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)

## Project Architecture

The application follows a client-server architecture.

1. **Frontend:** React provides the user interface and communicates with backend APIs using Axios.
2. **Backend:** Node.js and Express.js handle API requests, authentication, validation, and application logic.
3. **Database:** MongoDB stores user accounts and job application records.
4. **Authentication:** JWT-based authentication protects application-related API operations.

## Project Structure

```text
frigga-cloud-job-tracker/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── frontend/
│   ├── src/
│   └── package.json
├── screenshots/
│   ├── login.png
│   ├── dashboard.png
│   └── job-applications.png
├── CODE0_USAGE.md
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js and npm
- MongoDB
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/vaman0909/frigga-cloud-job-tracker.git
cd frigga-cloud-job-tracker
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/job_application_tracker
JWT_SECRET=your_secure_secret
```

Use your own secure JWT secret. Do not commit `.env` files.

Start the backend in development mode:

```bash
npm run dev
```

For production:

```bash
npm start
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend at:

http://localhost:5173

The backend API runs at:

http://localhost:5000

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend health |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/jobs` | Retrieve job applications |
| POST | `/api/jobs` | Create a job application |
| GET | `/api/jobs/stats` | Retrieve application statistics |
| PUT | `/api/jobs/:id` | Update a job application |
| DELETE | `/api/jobs/:id` | Delete a job application |

Protected job endpoints require authentication.

## Application Screenshots

### Login Page

![Login Page](screenshots/login.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Job Applications

![Job Applications](screenshots/job-applications.png)

## Testing and Verification

The following checks were completed during development:

- User registration and login.
- Job application creation, editing, and deletion.
- Backend startup and MongoDB connection.
- Backend health endpoint verification.
- Frontend ESLint checks.
- Frontend production build.
- Local production preview.

Run frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

## Known Limitations

- Additional backend automated test coverage is still needed.
- Authentication rate limiting and stricter input validation have been identified as potential improvements.
- Production deployment configuration needs further hardening.
- The application has been verified locally; production hosting is not documented as a completed deployment.

## Code0 Usage and AI Development Experience

Code0 VS Code Extension was used during development to support code understanding, security reviews, frontend analysis, and testing preparation.

Three development activities were completed:

1. Backend security and code-quality review.
2. Frontend code-quality review.
3. Prioritized testing plan generation.

The findings were independently reviewed against the application source code. The identified recommendations were not all implemented, and the proposed testing plan was not represented as a fully executed test suite.

See [CODE0_USAGE.md](CODE0_USAGE.md) for the detailed activities, findings, independent verification, and outcomes.

## Repository

GitHub: https://github.com/vaman0909/frigga-cloud-job-tracker

## License

This project was developed as a software engineering assignment.