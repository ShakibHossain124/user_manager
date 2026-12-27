"use client";

import { useState, FormEvent, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function LoginForm() {
    const searchParams = useSearchParams();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                cache: "no-store",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Login failed.");
                return;
            }

            window.location.replace("/dashboard");
        } catch {
            setError("Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-vh-100 d-flex flex-column">
            <nav className="navbar bg-white border-bottom py-3">
                <div className="container">
                    <Link href="/" className="navbar-brand fw-bold fs-4">
                        <i className="bi bi-grid-1x2-fill text-primary me-2" />
                        UserManager
                    </Link>

                    <div className="d-flex gap-3 align-items-center">
                        <Link href="/login" className="text-decoration-none text-dark">
                            Login
                        </Link>
                        <Link href="/register" className="btn btn-primary">
                            Register
                        </Link>
                    </div>
                </div>
            </nav>

            <section className="flex-grow-1 d-flex align-items-center py-5">
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-12 col-sm-10 col-md-7 col-lg-5">
                            <div className="bg-white border rounded-3 p-4 p-md-5">
                                <div className="text-center mb-4">
                                    <div className="mb-3">
                                        <i className="bi bi-person-circle text-primary fs-1" />
                                    </div>

                                    <h2 className="fw-bold mb-2">Welcome Back</h2>

                                    <p className="text-secondary mb-0">
                                        Sign in to your UserManager account
                                    </p>
                                </div>

                                {searchParams.get("verified") === "true" && (
                                    <div className="alert alert-success" role="alert">
                                        Email verified successfully. You can now log in.
                                    </div>
                                )}

                                {searchParams.get("error") && (
                                    <div className="alert alert-danger" role="alert">
                                        Verification link is invalid or has expired.
                                    </div>
                                )}

                                {error && (
                                    <div className="alert alert-danger" role="alert">
                                        {error}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label htmlFor="email" className="form-label fw-medium">
                                            Email Address
                                        </label>

                                        <input
                                            id="email"
                                            type="email"
                                            className="form-control py-2"
                                            placeholder="Enter your email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <label htmlFor="password" className="form-label fw-medium">
                                            Password
                                        </label>

                                        <input
                                            id="password"
                                            type="password"
                                            className="form-control py-2"
                                            placeholder="Enter your password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-primary w-100 py-2"
                                        disabled={loading}
                                    >
                                        {loading ? "Signing in..." : "Login"}
                                    </button>
                                </form>

                                <p className="text-center text-secondary mt-4 mb-0">
                                    Don't have an account?{" "}
                                    <Link href="/register" className="text-decoration-none fw-medium">
                                        Register
                                    </Link>
                                </p>
                            </div>
                        </div>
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

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <main className="min-vh-100 d-flex align-items-center justify-content-center">
                    <p className="text-secondary mb-0">Loading login page...</p>
                </main>
            }
        >
            <LoginForm />
        </Suspense>
    );
}
