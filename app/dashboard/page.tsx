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
        <main className="container py-5">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h1 className="mb-1">User Management</h1>
                    <p className="text-muted mb-0">
                        Welcome, {user.name}
                    </p>
                </div>

                <LogoutButton />
            </div>

            <UsersTable />
        </main>
    );
}
