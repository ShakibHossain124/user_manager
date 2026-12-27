import Link from "next/link";

export default function HomePage() {
  return (
    <main className="container py-5">
      <div className="text-center">
        <h1 className="mb-3">User Manager</h1>

        <p className="text-muted mb-4">
          Simple user management system
        </p>

        <div className="d-flex justify-content-center gap-2">
          <Link href="/login" className="btn btn-outline-primary">
            Login
          </Link>

          <Link href="/register" className="btn btn-primary">
            Register
          </Link>
        </div>
      </div>
    </main>
  );
}
