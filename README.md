# PwaniPath

PwaniPath is an online-first youth opportunity platform designed for Kilifi County, Kenya.

The platform aims to connect young people with verified opportunities such as employment, internships, apprenticeships, skills training, scholarships, mentorship, entrepreneurship and volunteering.

## Project Status

PwaniPath is currently under active development as a capstone project.

The repository currently contains:

- A React and TypeScript frontend built with Vite.
- A NestJS and TypeScript backend foundation.
- Prisma configured as the planned ORM for PostgreSQL integration.
- An initial project structure designed to support authentication, user roles and opportunity management.
- An architecture intended to support future offline-first functionality.

## Project Architecture

```text
pwani-path/
├── api/                  # NestJS backend
│   ├── src/
│   ├── test/
│   ├── prisma.config.ts
│   └── package.json
│
├── client/               # React frontend
│   ├── public/
│   ├── src/
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- Tailwind CSS
- Lucide React
- Oxlint

### Backend

- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL (planned database integration)
- JWT authentication (planned)
- Role-based access control (planned)

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd pwani-path
```

### 2. Set up the frontend

```bash
cd client
npm install
npm run dev
```

To build the frontend:

```bash
npm run build
```

### 3. Set up the backend

Open another terminal from the project root:

```bash
cd api
npm install
npm run start:dev
```

To build the backend:

```bash
npm run build
```

## Environment Variables

Environment files containing secrets are excluded from version control.

Use the provided frontend example file as a reference:

`client/.env.example`

Never commit actual database credentials, JWT secrets, API keys or other sensitive configuration.

Backend environment configuration and database integration will be documented as development progresses.

## Development Roadmap

### Phase 1: Online Platform

- User registration and authentication.
- Youth profiles.
- Organization profiles.
- Mentor profiles.
- Opportunity publishing.
- Opportunity verification.
- Opportunity search and filtering.
- Applications and application tracking.
- Saved opportunities.
- Mentorship requests.
- Notifications.
- Administrative management.

### Phase 2: Offline-First Capabilities

- Progressive Web App (PWA).
- Cached opportunity data.
- Offline access to essential pages.
- Offline application drafts.
- Data synchronization when connectivity returns.
- Low-data usage improvements.

### Phase 3: Community Access

Subject to research and technical feasibility:

- SMS notifications.
- USSD access.
- Community-based support channels.

## Core Principle

PwaniPath prioritizes verified opportunities and practical pathways that help young people move from skills development towards employment and sustainable livelihoods.

The platform is being developed as a modular monolith to keep the initial implementation maintainable while allowing future expansion.

## License

This project is currently being developed as an academic capstone project.