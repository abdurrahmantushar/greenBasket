
"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  ShieldCheck,
  Camera,
  Save,
  Loader2,
  RefreshCw,
  ImagePlus,
  Link as LinkIcon,
  Trash2,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/axios";

interface CustomerProfile {
  _id: string;
  name: string;
  email: string;
  role: string;
  image?: string;
  createdAt?: string;
}

export default function CustomerProfilePage() {
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [preview, setPreview] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/users/profile");
      const user = data.data as CustomerProfile;

      setProfile(user);
      setName(user.name || "");
      setImage(user.image || "");
      setPreview(user.image || "");
    } catch {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    setSelectedFile(file);
    setImage("");
    setPreview(URL.createObjectURL(file));
  };

  const handleImageUrlChange = (value: string) => {
    setImage(value);
    setSelectedFile(null);
    setPreview(value);
  };

  const handleRemoveImage = async () => {
    try {
      setRemoving(true);

      const { data } = await api.delete("/users/profile/image");

      setProfile(data.data);
      setImage("");
      setPreview("");
      setSelectedFile(null);

      toast.success("Profile image removed successfully");
    } catch {
      toast.error("Failed to remove profile image");
    } finally {
      setRemoving(false);
    }
  };

  const handleUpdateProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Name must contain at least 2 characters");
      return;
    }

    try {
      setSaving(true);

      let updatedProfile = profile;

      if (selectedFile) {
        const formData = new FormData();
        formData.append("image", selectedFile);

        const { data } = await api.post("/users/profile/image", formData);
        updatedProfile = data.data;
      } else if (image !== (profile?.image || "")) {
        const { data } = await api.patch("/users/profile", {
          image: image.trim() || undefined,
        });
        updatedProfile = data.data;
      }

      if (name.trim() !== profile?.name) {
        const { data } = await api.patch("/users/profile", {
          name: name.trim(),
        });
        updatedProfile = data.data;
      }

      if (updatedProfile) {
        setProfile(updatedProfile);
        setName(updatedProfile.name || "");
        setImage(updatedProfile.image || "");
        setPreview(updatedProfile.image || "");
      }

      setSelectedFile(null);
      toast.success("Profile updated successfully");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-[#16852B]" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <p className="text-gray-500">Unable to load your profile.</p>
        <button
          onClick={fetchProfile}
          className="flex items-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-semibold text-white"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            My Profile
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your personal information and account settings.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchProfile}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </motion.div>

      <form onSubmit={handleUpdateProfile}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative rounded-2xl border border-gray-100 bg-white shadow-sm"
          >
            <div className="relative h-28 overflow-hidden rounded-t-2xl bg-gradient-to-r from-[#0D6428] via-[#16852B] to-[#2E9C42]">
              <div className="absolute -right-8 -top-16 size-48 rounded-full border-[25px] border-white/10" />
              <div className="absolute -bottom-20 -left-10 size-48 rounded-full border-[25px] border-white/10" />
            </div>

            <div className="relative z-10 flex flex-col items-center px-6 pb-7">
              <div className="-mt-16 flex size-32 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#E8F5E9] text-3xl font-bold text-[#16852B] shadow-lg">
                {preview ? (
                  <img
                    src={preview}
                    alt="Customer profile"
                    className="size-full object-cover"
                    onError={() => setPreview("")}
                  />
                ) : (
                  initials || <User size={42} />
                )}
              </div>

              <h2 className="mt-4 text-xl font-bold text-gray-900">
                {profile.name}
              </h2>
              <p className="mt-1 text-sm text-gray-500">{profile.email}</p>

              <div className="mt-4 flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-[#16852B]">
                <ShieldCheck size={16} />
                Customer Account
              </div>

              <div className="mt-7 w-full space-y-3 border-t border-gray-100 pt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Account Role</span>
                  <span className="font-semibold capitalize text-gray-800">
                    {profile.role}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Account Status</span>
                  <span className="font-semibold text-green-600">Active</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Joined</span>
                  <span className="font-medium text-gray-800">
                    {profile.createdAt
                      ? new Date(profile.createdAt).toLocaleDateString()
                      : "Available"}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-6 border-b border-gray-100 pb-5">
              <h2 className="text-lg font-bold text-gray-900">
                Personal Information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Update your customer account information.
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="mb-3 block text-sm font-semibold text-gray-700">
                  Profile Picture
                </label>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
                    {preview ? (
                      <img
                        src={preview}
                        alt="Profile preview"
                        className="size-full object-cover"
                      />
                    ) : (
                      <Camera className="size-7 text-gray-400" />
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#16852B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#116b22]">
                      <ImagePlus size={16} />
                      Choose Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>


                  </div>
                </div>

                <p className="mt-2 text-xs text-gray-400">
                  PNG, JPG or WEBP. Maximum file size 5MB.
                </p>

                <div className="mt-5">
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <LinkIcon size={15} />
                    Or use an Image URL
                  </label>

                  <input
                    type="url"
                    value={image}
                    onChange={(event) =>
                      handleImageUrlChange(event.target.value)
                    }
                    placeholder="https://example.com/profile.jpg"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#16852B] focus:ring-2 focus:ring-[#16852B]/10"
                  />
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
                    required
                    minLength={2}
                    maxLength={100}
                    className="w-full rounded-xl border border-gray-200 py-3 pl-12 pr-4 text-sm outline-none transition focus:border-[#16852B] focus:ring-2 focus:ring-[#16852B]/10"
                    placeholder="Enter your name"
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
                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-4 text-sm text-gray-500 outline-none"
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
                  <ShoppingBag className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value="Customer"
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-4 text-sm text-gray-500 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-6 sm:flex-row">


              <button
                type="submit"
                disabled={saving || removing}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#16852B] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#116b22] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </motion.div>
        </div>
      </form>
    </div>
  );
}
