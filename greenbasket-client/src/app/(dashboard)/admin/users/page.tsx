
"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
    Search,
    Users,
    ShieldCheck,
    Store,
    UserRound,
    ChevronLeft,
    ChevronRight,
    Loader2,
    RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/axios";

type UserRole = "admin" | "manager" | "customer";

interface ManagedUser {
    _id: string;
    name?: string;
    email: string;
    image?: string;
    role: UserRole;
    createdAt?: string;
}

interface Pagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

const roleOptions: UserRole[] = ["customer", "manager", "admin"];

const roleStyles: Record<UserRole, string> = {
    admin: "bg-purple-100 text-purple-700",
    manager: "bg-blue-100 text-blue-700",
    customer: "bg-green-100 text-green-700",
};

export default function AdminUsersPage() {
    const { data: session, isPending } = useSession();

    const [users, setUsers] = useState<ManagedUser[]>([]);
    const [pagination, setPagination] = useState<Pagination>({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    });

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");
    const [loading, setLoading] = useState(true);
    const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

    const isAdmin = session?.user?.role === "admin";

    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);

            const { data } = await api.get("/users", {
                params: {
                    search: search.trim() || undefined,
                    role: roleFilter || undefined,
                    page: pagination.page,
                    limit: pagination.limit,
                },
            });

            setUsers(data.data.users);
            console.log("Users API Response:", data.data.users);
            setPagination(data.data.pagination);
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Failed to load users",
            );
        } finally {
            setLoading(false);
        }
    }, [search, roleFilter, pagination.page, pagination.limit]);

    useEffect(() => {
        if (isAdmin) {
            fetchUsers();
        }
    }, [isAdmin, fetchUsers]);

    useEffect(() => {
        setPagination((previous) => ({
            ...previous,
            page: 1,
        }));
    }, [search, roleFilter]);

    const handleRoleChange = async (

        userId: string,
        newRole: UserRole,
    ) => {

        const previousUser = users.find((user) => user._id === userId);

        if (!previousUser || previousUser.role === newRole) return;

        try {
            setUpdatingUserId(userId);

            const { data } = await api.patch(`/users/${userId}/role`, {
                role: newRole,
            });

            setUsers((previous) =>
                previous.map((user) =>
                    user._id === userId
                        ? { ...user, role: data.data.role }
                        : user,
                ),
            );

            toast.success("User role updated successfully");

            if (roleFilter && roleFilter !== newRole) {
                await fetchUsers();
            }
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Failed to update role",
            );
        } finally {
            setUpdatingUserId(null);
        }
    };

    const formatDate = (date?: string) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-BD", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    if (isPending) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#16852B]" />
            </div>
        );
    }

    if (!isAdmin) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                <ShieldCheck className="mb-4 h-12 w-12 text-red-500" />
                <h2 className="text-xl font-bold text-gray-900">
                    Access Denied
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                    You do not have permission to manage users.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-medium text-[#16852B]">
                        Administration
                    </p>
                    <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
                        User Management
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Manage platform users and control their access roles.
                    </p>
                </div>

                <button
                    onClick={fetchUsers}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                    />
                    Refresh
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        label: "Total Users",
                        value: pagination.total,
                        icon: Users,
                        color: "bg-green-100 text-green-700",
                    },
                    {
                        label: "Customers",
                        value: users.filter((user) => user.role === "customer").length,
                        icon: UserRound,
                        color: "bg-emerald-100 text-emerald-700",
                    },
                    {
                        label: "Managers",
                        value: users.filter((user) => user.role === "manager").length,
                        icon: Store,
                        color: "bg-blue-100 text-blue-700",
                    },
                    {
                        label: "Administrators",
                        value: users.filter((user) => user.role === "admin").length,
                        icon: ShieldCheck,
                        color: "bg-purple-100 text-purple-700",
                    },
                ].map((stat) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">{stat.label}</p>
                                <p className="mt-2 text-2xl font-bold text-gray-900">
                                    {stat.value}
                                </p>
                            </div>
                            <div className={`rounded-xl p-3 ${stat.color}`}>
                                <stat.icon className="h-6 w-6" />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-col gap-3 lg:flex-row">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search by name or email..."
                            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#16852B] focus:ring-2 focus:ring-green-100"
                        />
                    </div>

                    <select
                        value={roleFilter}
                        onChange={(event) => setRoleFilter(event.target.value)}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#16852B]"
                    >
                        <option value="">All Roles</option>
                        <option value="customer">Customer</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                    <div>
                        <h2 className="font-bold text-gray-900">All Users</h2>
                        <p className="mt-1 text-xs text-gray-500">
                            {pagination.total} users found
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="flex min-h-64 items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-[#16852B]" />
                    </div>
                ) : users.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                        <Users className="h-12 w-12 text-gray-300" />
                        <h3 className="mt-4 font-semibold text-gray-800">
                            No users found
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Try changing your search or role filter.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[750px] text-left">
                                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                                    <tr>
                                        <th className="px-5 py-4 font-semibold">User</th>
                                        <th className="px-5 py-4 font-semibold">Role</th>
                                        <th className="px-5 py-4 font-semibold">Joined</th>
                                        <th className="px-5 py-4 font-semibold">Change Role</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {users.map((user) => (
                                        <tr
                                            key={user._id}
                                            className="transition hover:bg-gray-50/70"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    {user.image ? (
                                                        <img
                                                            src={user.image}
                                                            alt={user.name || "User"}
                                                            className="h-10 w-10 rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-[#16852B]">
                                                            {(user.name || user.email)
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </div>
                                                    )}

                                                    <div>
                                                        <p className="font-semibold text-gray-900">
                                                            {user.name || "Unnamed User"}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-gray-500">
                                                            {user.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${roleStyles[user.role]}`}
                                                >
                                                    {user.role}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-600">
                                                {formatDate(user.createdAt)}
                                            </td>

                                            <td className="px-5 py-4">
                                                {user._id === session?.user?.id ? (
                                                    <span className="text-xs font-medium text-gray-400">
                                                        Current account
                                                    </span>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <select
                                                            value={user.role}
                                                            disabled={updatingUserId === user._id}
                                                            onChange={(event) =>
                                                                handleRoleChange(
                                                                    user._id,
                                                                    event.target.value as UserRole,
                                                                )
                                                            }
                                                            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#16852B] disabled:opacity-50"
                                                        >
                                                            {roleOptions.map((role) => (
                                                                <option key={role} value={role}>
                                                                    {role.charAt(0).toUpperCase() + role.slice(1)}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        {updatingUserId === user._id && (
                                                            <Loader2 className="h-4 w-4 animate-spin text-[#16852B]" />
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">
                            <p className="text-xs text-gray-500">
                                Showing{" "}
                                {(pagination.page - 1) * pagination.limit + 1} to{" "}
                                {Math.min(
                                    pagination.page * pagination.limit,
                                    pagination.total,
                                )}{" "}
                                of {pagination.total} users
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    disabled={pagination.page <= 1 || loading}
                                    onClick={() =>
                                        setPagination((previous) => ({
                                            ...previous,
                                            page: previous.page - 1,
                                        }))
                                    }
                                    className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </button>

                                <span className="text-sm font-medium text-gray-700">
                                    {pagination.page} / {Math.max(1, pagination.totalPages)}
                                </span>

                                <button
                                    disabled={
                                        pagination.page >= pagination.totalPages || loading
                                    }
                                    onClick={() =>
                                        setPagination((previous) => ({
                                            ...previous,
                                            page: previous.page + 1,
                                        }))
                                    }
                                    className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
