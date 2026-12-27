"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";

export default function RegisterPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setMessage("");
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    confirmPassword,
                }),
                cache: "no-store",
            });

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                if (response.status === 409) {
                    setError(
                        data?.message ||
                        "An account with this email already exists."
                    );
                } else {
                    setError(data?.message || "Registration failed. Please try again.");
                }

                return;
            }

            setMessage(
                data?.message ||
                "Registration successful. Please check your email."
            );

            setName("");
            setEmail("");
            setPassword("");
            setConfirmPassword("");
        } catch {
            setError("Unable to connect to the server. Please try again.");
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
                                        <i className="bi bi-person-plus text-primary fs-1" />
                                    </div>

                                    <h2 className="fw-bold mb-2">Create Account</h2>

                                    <p className="text-secondary mb-0">
                                        Register for UserManager
                                    </p>
                                </div>

                                {message && (
                                    <div className="alert alert-success" role="status">
                                        {message}
                                    </div>
                                )}

                                {error && (
                                    <div className="alert alert-danger" role="alert">
                                        {error}
                                    </div>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label htmlFor="name" className="form-label fw-medium">
                                            Full Name
                                        </label>

                                        <input
                                            id="name"
                                            type="text"
                                            className="form-control py-2"
                                            placeholder="Enter your full name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                        />
                                    </div>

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

                                    <div className="mb-3">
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

                                    <div className="mb-4">
                                        <label
                                            htmlFor="confirmPassword"
                                            className="form-label fw-medium"
                                        >
                                            Confirm Password
                                        </label>

                                        <input
                                            id="confirmPassword"
                                            type="password"
                                            className="form-control py-2"
                                            placeholder="Confirm your password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-primary w-100 py-2"
                                        disabled={loading}
                                    >
                                        {loading ? "Creating account..." : "Register"}
                                    </button>
                                </form>

                                <p className="text-center text-secondary mt-4 mb-0">
                                    Already have an account?{" "}
                                    <Link
                                        href="/login"
                                        className="text-decoration-none fw-medium"
                                    >
                                        Login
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
