"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";

type User = {
    id: string;
    name: string;
    email: string;
    lastLoginAt: string | null;
    status: "UNVERIFIED" | "ACTIVE" | "BLOCKED";
};

type Action =
    | "BLOCK"
    | "UNBLOCK"
    | "DELETE"
    | "DELETE_UNVERIFIED";

type SortColumn = "name" | "email" | "lastLoginAt" | "status";

export default function UsersTable() {
    const [users, setUsers] = useState<User[]>([]);
    const [selected, setSelected] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [sortColumn, setSortColumn] = useState<SortColumn>("name");
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

    const pathname = usePathname();

    // Clear previous messages when navigating between routes.
    useEffect(() => {
        setMessage("");
        setError("");
    }, [pathname]);

    const loadUsers = useCallback(async () => {
        try {
            const response = await fetch("/api/users", {
                cache: "no-store",
            });

            if (response.status === 401) {
                window.location.replace("/login");
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load users.");
            }

            setUsers(data);
            setSelected([]);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const sortedUsers = useMemo(() => {
        return [...users].sort((a, b) => {
            let result = 0;

            if (sortColumn === "name" || sortColumn === "email") {
                result = a[sortColumn].localeCompare(b[sortColumn], undefined, {
                    sensitivity: "base",
                });
            } else if (sortColumn === "status") {
                result = a.status.localeCompare(b.status);
            } else {
                // Users who have never logged in stay at the bottom.
                if (!a.lastLoginAt && !b.lastLoginAt) return 0;
                if (!a.lastLoginAt) return 1;
                if (!b.lastLoginAt) return -1;

                result =
                    new Date(a.lastLoginAt).getTime() -
                    new Date(b.lastLoginAt).getTime();
            }

            return sortDirection === "asc" ? result : -result;
        });
    }, [users, sortColumn, sortDirection]);

    const allSelected =
        users.length > 0 && selected.length === users.length;

    const selectedUsers = users.filter((user) =>
        selected.includes(user.id)
    );

    const hasBlockedUsers = selectedUsers.some(
        (user) => user.status === "BLOCKED"
    );

    const hasUnblockedUsers = selectedUsers.some(
        (user) => user.status !== "BLOCKED"
    );

    function handleSort(column: SortColumn) {
        if (sortColumn === column) {
            setSortDirection((current) =>
                current === "asc" ? "desc" : "asc"
            );
        } else {
            setSortColumn(column);
            setSortDirection("asc");
        }
    }

    function getSortIndicator(column: SortColumn) {
        if (sortColumn !== column) {
            return <i className="bi bi-arrow-down-up ms-1 text-muted" />;
        }

        return (
            <i
                className={`bi ${sortDirection === "asc"
                        ? "bi-sort-up"
                        : "bi-sort-down"
                    } ms-1`}
            />
        );
    }

    function toggleUser(id: string) {
        setSelected((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id]
        );
    }

    function toggleAll() {
        setSelected(allSelected ? [] : users.map((user) => user.id));
    }

    async function performAction(action: Action) {
        setError("");
        setMessage("");
        setProcessing(true);

        try {
            const response = await fetch("/api/users", {
                method: "POST",
                cache: "no-store",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    action,
                    ...(action !== "DELETE_UNVERIFIED" && { ids: selected }),
                }),
            });

            if (response.status === 401) {
                window.location.replace("/login");
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Action failed.");
            }

            setMessage(data.message);
            await loadUsers();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setProcessing(false);
        }
    }

    function getStatusBadge(status: User["status"]) {
        const classes = {
            UNVERIFIED: "bg-warning text-dark",
            ACTIVE: "bg-success",
            BLOCKED: "bg-danger",
        };

        return (
            <span className={`badge ${classes[status]}`}>
                {status}
            </span>
        );
    }

    return (
        <>
            {message && (
                <div className="alert alert-success py-2" role="status">
                    {message}
                </div>
            )}

            {error && (
                <div className="alert alert-danger py-2" role="alert">
                    {error}
                </div>
            )}

            {/* Toolbar */}
            <div className="bg-white border rounded-3 p-3 mb-3">
                <div className="d-flex flex-wrap align-items-center gap-2">
                    <button
                        type="button"
                        className="btn btn-danger"
                        disabled={
                            processing ||
                            selected.length === 0 ||
                            !hasUnblockedUsers
                        }
                        onClick={() => performAction("BLOCK")}
                    >
                        <i className="bi bi-lock-fill me-1" />
                        Block
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-success"
                        title="Unblock selected users"
                        aria-label="Unblock selected users"
                        disabled={processing || !hasBlockedUsers}
                        onClick={() => performAction("UNBLOCK")}
                    >
                        <i className="bi bi-unlock-fill" />
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-danger"
                        title="Delete selected users"
                        aria-label="Delete selected users"
                        disabled={processing || selected.length === 0}
                        onClick={() => performAction("DELETE")}
                    >
                        <i className="bi bi-trash" />
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        title="Delete all unverified users"
                        aria-label="Delete all unverified users"
                        disabled={processing}
                        onClick={() => performAction("DELETE_UNVERIFIED")}
                    >
                        <i className="bi bi-person-x" />
                    </button>

                    {processing && (
                        <span className="text-secondary small ms-2">
                            Processing...
                        </span>
                    )}
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white border rounded-3 overflow-hidden">
                <div className="table-responsive">
                    <table
                        className="table table-hover align-middle mb-0"
                        style={{ minWidth: "700px" }}
                    >
                        <thead className="table-light">
                            <tr>
                                <th
                                    className="text-center"
                                    style={{ width: "50px" }}
                                >
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        checked={allSelected}
                                        onChange={toggleAll}
                                        aria-label="Select all users"
                                        disabled={
                                            loading ||
                                            users.length === 0 ||
                                            processing
                                        }
                                    />
                                </th>

                                <th>
                                    <button
                                        type="button"
                                        className="btn btn-link p-0 text-dark text-decoration-none fw-semibold"
                                        onClick={() => handleSort("name")}
                                    >
                                        Name {getSortIndicator("name")}
                                    </button>
                                </th>

                                <th>
                                    <button
                                        type="button"
                                        className="btn btn-link p-0 text-dark text-decoration-none fw-semibold"
                                        onClick={() => handleSort("email")}
                                    >
                                        Email {getSortIndicator("email")}
                                    </button>
                                </th>

                                <th>
                                    <button
                                        type="button"
                                        className="btn btn-link p-0 text-dark text-decoration-none fw-semibold"
                                        onClick={() => handleSort("lastLoginAt")}
                                    >
                                        Last Login {getSortIndicator("lastLoginAt")}
                                    </button>
                                </th>

                                <th>
                                    <button
                                        type="button"
                                        className="btn btn-link p-0 text-dark text-decoration-none fw-semibold"
                                        onClick={() => handleSort("status")}
                                    >
                                        Status {getSortIndicator("status")}
                                    </button>
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="text-center text-secondary py-5"
                                    >
                                        Loading users...
                                    </td>
                                </tr>
                            ) : sortedUsers.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="text-center text-secondary py-5"
                                    >
                                        No users found.
                                    </td>
                                </tr>
                            ) : (
                                sortedUsers.map((user) => (
                                    <tr key={user.id}>
                                        <td className="text-center">
                                            <input
                                                type="checkbox"
                                                className="form-check-input"
                                                checked={selected.includes(user.id)}
                                                onChange={() => toggleUser(user.id)}
                                                aria-label={`Select ${user.name}`}
                                                disabled={processing}
                                            />
                                        </td>

                                        <td className="fw-medium">
                                            {user.name}
                                        </td>

                                        <td>{user.email}</td>

                                        <td className="text-secondary">
                                            {user.lastLoginAt
                                                ? new Date(
                                                    user.lastLoginAt
                                                ).toLocaleString()
                                                : "Never"}
                                        </td>

                                        <td>
                                            {getStatusBadge(user.status)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-top px-3 py-3">
                    <small className="text-secondary">
                        {selected.length} of {users.length} users selected
                    </small>
                </div>
            </div>
        </>
    );
}
