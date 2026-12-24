
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  Leaf,
  UserRound,
  Phone,
  ShoppingBasket,
  ShieldCheck,
  Truck,
  User,
  Store,
  CheckCircle2,
  Camera,
  Upload,
  Trash2,
} from "lucide-react";
import { api } from "@/lib/axios";
import { authClient } from "@/lib/auth-client";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const maxProfileImageSize = 5 * 1024 * 1024;
const allowedProfileImageTypes = ["image/jpeg", "image/png", "image/webp"];

type AccountRole = "customer" | "manager";

function friendlyAuthError(code?: string, message?: string) {
  switch (code) {
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
    case "EMAIL_ALREADY_EXISTS":
      return "An account with this email already exists. Please sign in instead.";
    case "WEAK_PASSWORD":
    case "PASSWORD_TOO_SHORT":
      return "Password must be at least 8 characters long.";
    case "INVALID_EMAIL":
      return "Please enter a valid email address.";
    case "TOO_MANY_REQUESTS":
      return "Too many attempts. Please wait a moment and try again.";
    default:
      return message || "Unable to create your account. Please try again.";
  }
}

export default function RegisterPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedRole, setSelectedRole] = useState<AccountRole>("customer");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (profileImageUrl) URL.revokeObjectURL(profileImageUrl);
    };
  }, [profileImageUrl]);

  const clearProfileImage = () => {
    setProfileImage(null);
    setProfileImageUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleProfileImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || submitting || googleSubmitting) return;

    if (!allowedProfileImageTypes.includes(file.type)) {
      toast.error("Please choose a JPG, JPEG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > maxProfileImageSize) {
      toast.error("Profile picture must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setProfileImage(file);
    setProfileImageUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || googleSubmitting) return;

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (!name || !email || !phone || !password || !confirmPassword) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (!emailPattern.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match. Please try again.");
      return;
    }

    setSubmitting(true);

    try {
      let imageUrl: string | undefined;

      if (profileImage) {
        setUploadingImage(true);

        const imageFormData = new FormData();
        imageFormData.append("image", profileImage);

        const { data } = await api.post<{
          success: boolean;
          message: string;
          data: { imageUrl: string };
        }>("/auth/profile-image", imageFormData);

        imageUrl = data.data.imageUrl;
      }

      const signUpPayload = {
        name,
        email,
        password,
        requestedRole: selectedRole,
        ...(imageUrl ? { image: imageUrl } : {}),
      };

      const { error } = await authClient.signUp.email(
        signUpPayload as Parameters<typeof authClient.signUp.email>[0] & {
          requestedRole: AccountRole;
        }
      );

      if (error) {
        toast.error(friendlyAuthError(error.code, error.message));
        return;
      }

      toast.success(
        selectedRole === "manager"
          ? "Application submitted successfully. Please wait for admin approval."
          : "Account created successfully. Please sign in."
      );

      router.push("/login");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Network error. Please check your connection and try again."
      );
    } finally {
      setUploadingImage(false);
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (submitting || googleSubmitting) return;

    if (selectedRole === "manager") {
      toast.error(
        "Google registration currently creates a customer account. Please use the registration form to apply as a manager."
      );
      return;
    }

    setGoogleSubmitting(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        toast.error(
          error.message || "Google sign up failed. Please try again."
        );
        setGoogleSubmitting(false);
      }
    } catch {
      toast.error("Unable to register with Google. Please try again.");
      setGoogleSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7FAF5] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto grid min-h-[700px] max-w-6xl overflow-hidden rounded-3xl bg-white shadow-[0_15px_60px_rgba(20,60,25,0.10)] lg:grid-cols-2">
        <section className="relative flex min-h-[650px] flex-col overflow-hidden bg-gradient-to-br from-[#0D6428] via-[#16852B] to-[#2E9C42] px-8 py-10 text-white sm:px-10 xl:px-12">
          <div className="absolute -right-24 -top-24 size-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-20 size-96 rounded-full border border-white/10" />

          <div className="relative z-10">
            <span className="inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest">
              Join Our Community
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight xl:text-[42px]">
              Fresh Choices,
              <br />
              Better Living!
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-green-50/90">
              Create your GreenBasket account and enjoy fresh groceries,
              exclusive deals, and convenient doorstep delivery.
            </p>
          </div>

          <div className="relative z-10 mt-8 flex flex-1 flex-col justify-end">
            <div className="relative mx-auto mt-4 h-[320px] w-full max-w-[420px] sm:h-[350px] xl:h-[370px] xl:max-w-[460px]">
              <Image
                src="/images/banners/reg-grocery.png"
                alt="GreenBasket online grocery shopping"
                fill
                priority
                sizes="(max-width: 1280px) 420px, 460px"
                className="scale-125 object-contain"
              />
            </div>

            <div className="mt-8 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                <ShoppingBasket size={20} />
                <p className="mt-2 text-[11px] font-semibold sm:text-xs">
                  Fresh Products
                </p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                <Truck size={20} />
                <p className="mt-2 text-[11px] font-semibold sm:text-xs">
                  Fast Delivery
                </p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                <ShieldCheck size={20} />
                <p className="mt-2 text-[11px] font-semibold sm:text-xs">
                  Secure Shopping
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            <Link
              href="/"
              className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-[#16852B]"
            >
              <ArrowRight size={16} className="rotate-180" />
              Back to Home
            </Link>

            <div className="mb-7">
              <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-[#EAF6E8] text-[#16852B] lg:hidden">
                <Leaf size={26} />
              </div>

              <p className="text-sm font-bold uppercase tracking-widest text-[#16852B]">
                Get Started Today!
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-[#202820] sm:text-4xl">
                Create Account
              </h2>

              <p className="mt-3 text-sm text-gray-500">
                Join GreenBasket and make grocery shopping easier.
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-700">
                  Account Type
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting || googleSubmitting}
                    onClick={() => setSelectedRole("customer")}
                    className={`relative flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                      selectedRole === "customer"
                        ? "border-[#16852B] bg-[#F0F8ED] ring-2 ring-[#16852B]/10"
                        : "border-gray-200 bg-[#FAFCF9] hover:border-green-300"
                    }`}
                  >
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
                        selectedRole === "customer"
                          ? "bg-[#16852B] text-white"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      <User size={20} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        Customer
                      </p>
                      <p className="text-[11px] text-gray-500">
                        Shop groceries
                      </p>
                    </div>

                    {selectedRole === "customer" && (
                      <CheckCircle2
                        size={17}
                        className="absolute right-2 top-2 text-[#16852B]"
                      />
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={submitting || googleSubmitting}
                    onClick={() => setSelectedRole("manager")}
                    className={`relative flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                      selectedRole === "manager"
                        ? "border-[#16852B] bg-[#F0F8ED] ring-2 ring-[#16852B]/10"
                        : "border-gray-200 bg-[#FAFCF9] hover:border-green-300"
                    }`}
                  >
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
                        selectedRole === "manager"
                          ? "bg-[#16852B] text-white"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      <Store size={20} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        Manager
                      </p>
                      <p className="text-[11px] text-gray-500">
                        Manage a store
                      </p>
                    </div>

                    {selectedRole === "manager" && (
                      <CheckCircle2
                        size={17}
                        className="absolute right-2 top-2 text-[#16852B]"
                      />
                    )}
                  </button>
                </div>

                {selectedRole === "manager" && (
                  <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-700">
                    Store Manager accounts require admin approval before
                    accessing manager features.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-gray-700">
                  Profile Picture{" "}
                  <span className="font-normal text-gray-400">(optional)</span>
                </label>

                <div className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-[#FAFCF9] p-4">
                  <input
                    ref={fileInputRef}
                    id="profileImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleProfileImageChange}
                    aria-label="Choose profile picture"
                    className="hidden"
                  />

                  <button
                    type="button"
                    disabled={submitting || googleSubmitting}
                    onClick={() => fileInputRef.current?.click()}
                    aria-label={
                      profileImageUrl
                        ? "Change profile picture"
                        : "Upload profile picture"
                    }
                    className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[#16852B]/40 bg-[#EAF6E8] text-[#16852B] transition hover:border-[#16852B] hover:bg-[#E1F3D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16852B]"
                  >
                    {profileImageUrl ? (
                      <Image
                        src={profileImageUrl}
                        alt="Selected profile preview"
                        fill
                        unoptimized
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <Camera size={26} />
                    )}

                    <span className="absolute bottom-0 right-0 flex size-7 items-center justify-center rounded-full bg-[#16852B] text-white shadow-sm">
                      <Upload size={14} />
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#202820]">
                      {profileImage ? profileImage.name : "Upload a photo"}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {uploadingImage
                        ? "Uploading your photo..."
                        : profileImage
                          ? "Ready to upload · JPG, JPEG, PNG or WEBP · Max 5 MB"
                          : "JPG, JPEG, PNG or WEBP · Max 5 MB"}
                    </p>

                    {profileImage && (
                      <button
                        type="button"
                        disabled={submitting || googleSubmitting}
                        onClick={clearProfileImage}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#E62E20] transition hover:underline"
                      >
                        <Trash2 size={13} />
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-bold text-gray-700"
                >
                  Full Name
                </label>

                <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFCF9] px-4 transition focus-within:border-[#16852B] focus-within:ring-2 focus-within:ring-[#16852B]/10">
                  <UserRound size={19} className="shrink-0 text-gray-400" />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-gray-700"
                >
                  Email Address
                </label>

                <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFCF9] px-4 transition focus-within:border-[#16852B] focus-within:ring-2 focus-within:ring-[#16852B]/10">
                  <Mail size={19} className="shrink-0 text-gray-400" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email address"
                    autoComplete="email"
                    required
                    className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-bold text-gray-700"
                >
                  Phone Number
                </label>

                <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFCF9] px-4 transition focus-within:border-[#16852B] focus-within:ring-2 focus-within:ring-[#16852B]/10">
                  <Phone size={19} className="shrink-0 text-gray-400" />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    autoComplete="tel"
                    required
                    className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-bold text-gray-700"
                >
                  Password
                </label>

                <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFCF9] px-4 transition focus-within:border-[#16852B] focus-within:ring-2 focus-within:ring-[#16852B]/10">
                  <LockKeyhole size={19} className="shrink-0 text-gray-400" />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="shrink-0 text-gray-400 transition hover:text-[#16852B]"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-bold text-gray-700"
                >
                  Confirm Password
                </label>

                <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFCF9] px-4 transition focus-within:border-[#16852B] focus-within:ring-2 focus-within:ring-[#16852B]/10">
                  <LockKeyhole size={19} className="shrink-0 text-gray-400" />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    required
                    className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="shrink-0 text-gray-400 transition hover:text-[#16852B]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 pt-1">
                <input
                  type="checkbox"
                  required
                  className="mt-0.5 size-4 shrink-0 accent-[#16852B]"
                />
                <span className="text-xs leading-5 text-gray-500">
                  I agree to the{" "}
                  <Link
                    href="/"
                    className="font-semibold text-[#16852B] hover:underline"
                  >
                    Terms & Conditions
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/"
                    className="font-semibold text-[#16852B] hover:underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting || googleSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16852B] text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#116B22] hover:shadow-green-900/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploadingImage
                  ? "Uploading Image..."
                  : submitting
                    ? "Creating Account..."
                    : "Create Account"}
                <ArrowRight size={18} />
              </button>
            </form>

            <div className="my-5 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs font-medium text-gray-400">
                OR CONTINUE WITH
              </span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={submitting || googleSubmitting}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white text-sm font-bold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {googleSubmitting ? (
                "Connecting to Google..."
              ) : (
                <>
                  <svg viewBox="0 0 48 48" className="size-5">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.99 46.98 31.84 46.98 24.55Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.9 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                    />
                  </svg>
                  Continue with Google
                </>
              )}
            </button>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs font-medium text-gray-400">
                Already have an account?
              </span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <Link
              href="/login"
              className="flex h-12 w-full items-center justify-center rounded-xl border border-[#16852B] text-sm font-bold text-[#16852B] transition hover:bg-[#F0F8ED]"
            >
              Sign In to Your Account
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
