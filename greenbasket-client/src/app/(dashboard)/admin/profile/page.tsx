
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  ShieldCheck,
  Camera,
  Save,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { useSession } from "@/lib/auth-client";

interface AdminProfile {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "customer";
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function AdminProfilePage() {
  const { data: session } = useSession();

  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const { data } = await api.get("/users/profile");

      const user = data.data as AdminProfile;

      setProfile(user);
      setName(user.name || "");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load profile",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }

    if (name.trim() === profile?.name) {
      toast.info("No changes to save");
      return;
    }

    try {
      setSaving(true);

      const { data } = await api.patch("/users/profile", {
        name: name.trim(),
      });

      const updatedUser = data.data as AdminProfile;

      setProfile(updatedUser);
      setName(updatedUser.name);

      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update profile",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#16852B]" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <div className="rounded-full bg-red-50 p-4 text-red-500">
          <User size={30} />
        </div>
        <h2 className="text-xl font-bold text-gray-900">
          Unable to load profile
        </h2>
        <p className="text-sm text-gray-500">
          Something went wrong while loading your account.
        </p>
        <button
          onClick={fetchProfile}
          className="flex items-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0F6424]"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  const initials = (profile.name || profile.email)
    .charAt(0)
    .toUpperCase();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#16852B]">
          <ShieldCheck size={17} />
          Account Settings
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your personal information and administrator account.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
        >
          <div className="h-28 bg-gradient-to-r from-[#0F6424] via-[#16852B] to-[#35A64B]" />

          <div className="-mt-14 flex flex-col items-center px-6 pb-7">
            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-green-100 text-3xl font-bold text-[#16852B] shadow-md">
              {profile.image ? (
                <img
                  src={profile.image}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              {profile.name}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {profile.email}
            </p>

            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-bold capitalize text-[#16852B]">
              <ShieldCheck size={15} />
              {profile.role}
            </span>

            <div className="mt-7 w-full space-y-4 border-t border-gray-100 pt-6">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500">
                  Account Type
                </span>
                <span className="text-sm font-semibold capitalize text-gray-800">
                  {profile.role}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500">
                  Account Status
                </span>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  Active
                </span>
              </div>

              {profile.createdAt && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">
                    Joined
                  </span>
                  <span className="text-right text-sm font-semibold text-gray-800">
                    {new Date(profile.createdAt).toLocaleDateString(
                      "en-US",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      },
                    )}
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8"
        >
          <div className="mb-7 border-b border-gray-100 pb-5">
            <h2 className="text-lg font-bold text-gray-900">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Update your administrator profile details.
            </p>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Full Name
              </label>

              <div className="relative">
                <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition focus:border-[#16852B] focus:bg-white focus:ring-4 focus:ring-green-50"
                  required
                  maxLength={100}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

                <input
                  type="email"
                  value={profile.email}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 py-3.5 pl-12 pr-4 text-sm text-gray-500 outline-none"
                />
              </div>

              <p className="mt-2 text-xs text-gray-400">
                Email address cannot be changed here.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Account Role
              </label>

              <div className="relative">
                <ShieldCheck className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

                <input
                  type="text"
                  value={profile.role.toUpperCase()}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 py-3.5 pl-12 pr-4 text-sm font-semibold text-gray-500 outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setName(profile.name)}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Reset
              </button>

              <button
                type="submit"
                disabled={saving || !name.trim()}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#16852B] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F6424] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
