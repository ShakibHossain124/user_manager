"use client";

import { useState } from "react";

export default function LogoutButton() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogout() {
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/auth/logout", {
                method: "POST",
                cache: "no-store",
            });

            if (!response.ok) {
                throw new Error("Logout failed.");
            }

            // Important: A full navigation resets the previous page state.
            window.location.replace("/login");
        } catch {
            setError("Unable to log out. Please try again.");
            setLoading(false);
        }
    }

    return (
        <div>
            {error && (
                <div className="alert alert-danger py-2 mb-2" role="alert">
                    {error}
                </div>
            )}

            <button
                type="button"
                className="btn btn-outline-danger"
                onClick={handleLogout}
                disabled={loading}
            >
                {loading ? "Logging out..." : "Logout"}
            </button>
        </div>
    );
}
