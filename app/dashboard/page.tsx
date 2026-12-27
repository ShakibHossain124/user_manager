import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import LogoutButton from "./logout-button";
import { getCurrentUser } from "@/lib/auth";
import UsersTable from "./users-table";

export const instant = false;

export default async function DashboardPage() {
    await connection();

    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    return (
        <main className="min-vh-100 d-flex flex-column">
            <nav className="navbar bg-white border-bottom py-3">
                <div className="container">
                    <Link href="/" className="navbar-brand fw-bold fs-4">
                        <i className="bi bi-grid-1x2-fill text-primary me-2" />
                        UserManager
                    </Link>

                    <div className="d-flex align-items-center gap-3">
                        <span className="text-secondary d-none d-sm-inline">
                            Welcome, <span className="fw-medium text-dark">{user.name}</span>
                        </span>
                        <LogoutButton />
                    </div>
                </div>
            </nav>

            <section className="flex-grow-1 py-5">
                <div className="container">
                    <div className="mb-4">
                        <h1 className="fw-bold mb-2">User Management</h1>
                        <p className="text-secondary mb-0">
                            View and manage registered user accounts.
                        </p>
                    </div>

                    <UsersTable />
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
