
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  ShieldCheck,
  Camera,
  Save,
  Loader2,
  RefreshCw,
  CalendarDays,
  CheckCircle2,
  Upload,
  Link,
  X,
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
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);

      const { data } = await api.get("/users/profile");
      const user = data.data as AdminProfile;

      setProfile(user);
      setName(user.name || "");
      setImage(user.image || "");
      setPreview(user.image || "");
      setSelectedFile(null);
    } catch {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session || session.user.role !== "admin") {
      router.replace("/");
      setLoading(false);
      return;
    }

    fetchProfile();
  }, [session, isPending, router, fetchProfile]);

  useEffect(() => {
    if (!selectedFile) return;

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setImage("");
  };

  const handleImageUrlChange = (value: string) => {
    setImage(value);
    setSelectedFile(null);
    setPreview(value);
  };


  const handleUpdateProfile = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Name must contain at least 2 characters");
      return;
    }

    if (image.trim()) {
      try {
        new URL(image.trim());
      } catch {
        toast.error("Please enter a valid image URL");
        return;
      }
    }

    const nameChanged = name.trim() !== profile?.name;
    const imageChanged = image.trim() !== (profile?.image || "");
    const hasChanges = nameChanged || imageChanged || !!selectedFile;

    if (!hasChanges) {
      toast.info("No changes to save");
      return;
    }

    try {
      setSaving(true);

      let updatedProfile = profile;

      if (selectedFile) {
        const formData = new FormData();
        formData.append("image", selectedFile);

        const { data } = await api.post(
          "/users/profile/image",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          },
        );

        updatedProfile = data.data as AdminProfile;
      } else if (imageChanged) {
        const { data } = await api.patch("/users/profile", {
          image: image.trim(),
        });

        updatedProfile = data.data as AdminProfile;
      }

      if (nameChanged) {
        const { data } = await api.patch("/users/profile", {
          name: name.trim(),
        });

        updatedProfile = data.data as AdminProfile;
      }

      if (updatedProfile) {
        setProfile(updatedProfile);
        setName(updatedProfile.name);
        setImage(updatedProfile.image || "");
        setPreview(updatedProfile.image || "");
        setSelectedFile(null);
      }

      toast.success("Profile updated successfully");
    } catch (error) {
      if (error && typeof error === "object" && "response" in error) {
        const response = (
          error as {
            response?: { data?: { message?: string } };
          }
        ).response;

        toast.error(
          response?.data?.message || "Failed to update profile",
        );
      } else {
        toast.error("Failed to update profile");
      }
    } finally {
      setSaving(false);
    }
  };


  if (isPending || !session || session.user.role !== "admin") {
    return null;
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#16852B]" />
          <p className="mt-3 text-sm font-medium text-gray-500">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <div className="rounded-2xl bg-red-50 p-5 text-red-500">
          <User size={32} />
        </div>

        <h2 className="text-xl font-bold text-gray-900">
          Unable to load profile
        </h2>

        <p className="max-w-sm text-sm text-gray-500">
          Something went wrong while loading your account information.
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
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#16852B]">
          <ShieldCheck size={17} />
          Account Settings
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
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
          <div className="relative h-28 overflow-hidden bg-gradient-to-br from-[#0F6424] via-[#16852B] to-[#48B65A]">
            <div className="absolute -right-8 -top-12 size-40 rounded-full border-[25px] border-white/10" />
            <div className="absolute -bottom-16 -left-8 size-36 rounded-full border-[20px] border-white/10" />
          </div>

          <div className="relative flex flex-col items-center px-6 pb-7">
            <div className="-mt-16 flex size-32 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-green-100 text-3xl font-bold text-[#16852B] shadow-lg">
              {preview ? (
                <img
                  src={preview}
                  alt={name || "Profile"}
                  className="h-full w-full object-cover"
                  onError={() => {
                    if (!selectedFile) setPreview("");
                  }}
                />
              ) : (
                initials
              )}
            </div>

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              {profile.name}
            </h2>

            <p className="mt-1 break-all text-center text-sm text-gray-500">
              {profile.email}
            </p>

            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-bold capitalize text-[#16852B]">
              <ShieldCheck size={15} />
              {profile.role}
            </span>

            <div className="mt-7 w-full space-y-4 border-t border-gray-100 pt-6">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500">Account Type</span>
                <span className="text-sm font-semibold capitalize text-gray-800">
                  {profile.role}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500">Account Status</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  <CheckCircle2 size={13} />
                  Active
                </span>
              </div>

              {profile.createdAt && (
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm text-gray-500">
                    <CalendarDays size={15} />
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
              <label className="mb-3 block text-sm font-semibold text-gray-700">
                Profile Picture
              </label>

              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-green-100 text-2xl font-bold text-[#16852B] shadow-sm">
                    {preview ? (
                      <img
                        src={preview}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800">
                      <Camera size={17} className="text-[#16852B]" />
                      Change Profile Picture
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      Choose an image from your device or paste an image URL.
                      Maximum file size: 5 MB.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#16852B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0F6424]">
                        <Upload size={15} />
                        Choose Image

                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileChange}
                          disabled={saving}
                        />
                      </label>

                    </div>

                    {selectedFile && (
                      <p className="mt-2 break-all text-xs font-medium text-[#16852B]">
                        {selectedFile.name}
                      </p>
                    )}
                  </div>
                </div>

                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gray-200" />
                  <span className="text-xs font-medium text-gray-400">
                    OR USE IMAGE URL
                  </span>
                  <div className="h-px flex-1 bg-gray-200" />
                </div>

                <div className="relative">
                  <Link className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />

                  <input
                    type="url"
                    value={image}
                    onChange={(event) =>
                      handleImageUrlChange(event.target.value)
                    }
                    placeholder="https://example.com/profile.jpg"
                    disabled={saving}
                    className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-3 text-sm text-gray-800 outline-none transition focus:border-[#16852B] focus:ring-4 focus:ring-green-50 disabled:opacity-60"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Full Name
              </label>

              <div className="relative">
                <User className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400" />

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition focus:border-[#16852B] focus:bg-white focus:ring-4 focus:ring-green-50"
                  required
                  minLength={2}
                  maxLength={100}
                  disabled={saving}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400" />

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
                <ShieldCheck className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400" />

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
                type="submit"
                disabled={saving}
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
