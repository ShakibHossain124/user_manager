import Link from "next/link";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "./dashboard/logout-button";

export const instant = false;

const features = [
  {
    icon: "bi-people",
    title: "User Management",
    description: "View and manage registered user accounts.",
  },
  {
    icon: "bi-shield-check",
    title: "Access Control",
    description: "Block and unblock users to manage account access.",
  },
  {
    icon: "bi-sort-down",
    title: "Organized Records",
    description: "Sort users and perform actions on multiple accounts.",
  },
];

export default async function HomePage() {
  await connection();

  const user = await getCurrentUser();

  return (
    <main className="min-vh-100 d-flex flex-column">
      <nav className="navbar bg-white border-bottom py-3">
        <div className="container">
          <Link href="/" className="navbar-brand fw-bold fs-4">
            <i className="bi bi-grid-1x2-fill text-primary me-2" />
            UserManager
          </Link>

          <div className="d-flex gap-3 align-items-center">
            {user ? (
              <>
                <span className="text-secondary d-none d-sm-inline">
                  Welcome, <span className="fw-medium text-dark">{user.name}</span>
                </span>

                <Link href="/dashboard" className="btn btn-primary">
                  Dashboard
                </Link>

                <LogoutButton />
              </>
            ) : (
              <>
                <Link href="/login" className="text-decoration-none text-dark">
                  Login
                </Link>

                <Link href="/register" className="btn btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <section className="flex-grow-1 d-flex align-items-center py-5">
        <div className="container py-5 text-center">
          <span className="badge bg-primary-subtle text-primary px-3 py-2 mb-4">
            User Management System
          </span>

          <h1 className="display-4 fw-bold mb-3">
            Manage users with ease.
          </h1>

          <p className="lead text-secondary mx-auto mb-4" style={{ maxWidth: 620 }}>
            UserManager provides a simple way to view, organize, and manage
            registered user accounts from one place.
          </p>

          <div className="d-flex justify-content-center gap-3">
            {user ? (
              <Link href="/dashboard" className="btn btn-primary btn-lg px-4">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link href="/register" className="btn btn-primary btn-lg px-4">
                  Get Started
                </Link>

                <Link href="/login" className="btn btn-outline-secondary btn-lg px-4">
                  Sign In
                </Link>
              </>
            )}
          </div>

          <div className="row g-4 mt-5 pt-4 text-start">
            {features.map((feature) => (
              <div className="col-md-4" key={feature.title}>
                <div className="bg-white border rounded-3 p-4 h-100">
                  <i className={`bi ${feature.icon} fs-3 text-primary`} />
                  <h5 className="fw-semibold mt-3">{feature.title}</h5>
                  <p className="text-secondary mb-0">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-white border-top py-3">
        <div className="container text-center">
          <small className="text-secondary">UserManager</small>
        </div>
      </footer>
    </main>
  );
}
