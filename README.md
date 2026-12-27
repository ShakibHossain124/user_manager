# UserManager

A simple user management web application built with Next.js. It allows registered users to manage accounts through a clean, responsive dashboard.

**Live Demo:** [https://usersmanager-ten.vercel.app/](https://usersmanager-ten.vercel.app/)

## Features

- User registration and login
- Email verification
- User authentication and session management
- View all registered users and their account statuses
- Sort users by name, email, last login, and status
- Select individual users or select all
- Block and unblock users
- Delete selected users or all unverified users
- Responsive dashboard for desktop, tablet, and mobile

## Tech Stack

- **Frontend & Backend:** Next.js, React, TypeScript
- **Database:** PostgreSQL (Neon)
- **ORM:** Prisma
- **Styling:** Bootstrap
- **Authentication:** Database-backed sessions
- **Email:** Resend

## Getting Started

Clone the repository:

```bash
git clone <https://github.com/ShakibHossain124/user_manager>
cd UserManager
npm install
```

Configure the required environment variables in a `.env` file, then run:

```bash
npx prisma generate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use the application.

---
