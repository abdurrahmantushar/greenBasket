
"use client";

import { useState } from "react";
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
  ShoppingBasket,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getRole(user: unknown) {
  if (
    user &&
    typeof user === "object" &&
    "role" in user &&
    typeof user.role === "string"
  ) {
    return user.role;
  }
  return "customer";
}

function dashboardForRole(role: string) {
  if (role === "admin") return "/admin";
  if (
    role === "manager" ||
    role === "store_manager" ||
    role === "store-manager"
  )
    return "/manager";
  return "/customer";
}

function friendlyAuthError(code?: string, message?: string) {
  switch (code) {
    case "INVALID_CREDENTIALS":
    case "INVALID_EMAIL_OR_PASSWORD":
    case "USER_NOT_FOUND":
      return "Invalid email or password. Please try again.";
    case "EMAIL_NOT_VERIFIED":
      return "Please verify your email address before signing in.";
    case "TOO_MANY_REQUESTS":
      return "Too many attempts. Please wait a moment and try again.";
    default:
      return message || "Unable to sign in. Please try again.";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (submitting || googleSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (!email || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    if (!emailPattern.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email,
        password,
        rememberMe,
      });

      if (error || !data) {
        toast.error(friendlyAuthError(error?.code, error?.message));
        return;
      }

      toast.success("Signed in successfully. Welcome back!");
      router.push("/");
      router.refresh();
    } catch {
      toast.error(
        "Network error. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleSubmitting || submitting) return;

    setGoogleSubmitting(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        toast.error(
          error.message || "Google sign in failed. Please try again.",
        );
        setGoogleSubmitting(false);
      }
    } catch {
      toast.error(
        "Unable to sign in with Google. Please try again.",
      );
      setGoogleSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7FAF5] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto grid min-h-[650px] max-w-6xl overflow-hidden rounded-3xl bg-white shadow-[0_15px_60px_rgba(20,60,25,0.10)] lg:grid-cols-2">
        <section className="relative flex min-h-[650px] flex-col overflow-hidden bg-gradient-to-br from-[#0D6428] via-[#16852B] to-[#2E9C42] px-8 py-10 text-white sm:px-10 xl:px-12">
          <div className="absolute -right-24 -top-24 size-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-20 size-96 rounded-full border border-white/10" />

          <div className="relative z-10">
            <span className="inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest">
              Freshness Starts Here
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight xl:text-[42px]">
              Fresh Groceries,
              <br />
              Happy Life!
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-green-50/90">
              Welcome back to GreenBasket. Discover fresh groceries,
              amazing deals, and convenient doorstep delivery.
            </p>
          </div>

          <div className="relative z-10 mt-8 flex flex-1 flex-col justify-end">
            <div className="relative mx-auto h-[250px] w-full max-w-[340px] sm:h-[270px]">
              <Image
                src="/images/banners/login-grocery.png"
                alt="Fresh groceries and convenient online shopping"
                fill
                priority
                sizes="(max-width: 1280px) 340px, 400px"
                className="object-contain"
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
              className="mb-9 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-[#16852B]"
            >
              <ArrowRight size={16} className="rotate-180" />
              Back to Home
            </Link>

            <div className="mb-8">
              <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-[#EAF6E8] text-[#16852B] lg:hidden">
                <Leaf size={26} />
              </div>

              <p className="text-sm font-bold uppercase tracking-widest text-[#16852B]">
                Welcome Back!
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-[#202820] sm:text-4xl">
                Sign In
              </h2>

              <p className="mt-3 text-sm text-gray-500">
                Enter your details to access your GreenBasket account.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-gray-700"
                >
                  Email Address
                </label>

                <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFCF9] px-4 transition focus-within:border-[#16852B] focus-within:ring-2 focus-within:ring-[#16852B]/10">
                  <Mail size={19} className="text-gray-400" />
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
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-bold text-gray-700"
                  >
                    Password
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-bold text-[#16852B] hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="flex h-12 items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFCF9] px-4 transition focus-within:border-[#16852B] focus-within:ring-2 focus-within:ring-[#16852B]/10">
                  <LockKeyhole size={19} className="text-gray-400" />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="text-gray-400 transition hover:text-[#16852B]"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="size-4 accent-[#16852B]"
                />
                <span className="text-sm text-gray-600">
                  Remember me
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting || googleSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16852B] text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#116B22] hover:shadow-green-900/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Signing In..." : "Sign In"}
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
              onClick={handleGoogleSignIn}
              disabled={googleSubmitting || submitting}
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

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs font-medium text-gray-400">
                New to GreenBasket?
              </span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <Link
              href="/register"
              className="flex h-12 w-full items-center justify-center rounded-xl border border-[#16852B] text-sm font-bold text-[#16852B] transition hover:bg-[#F0F8ED]"
            >
              Create New Account
            </Link>

            <p className="mt-8 text-center text-xs leading-6 text-gray-400">
              By signing in, you agree to our{" "}
              <Link
                href="/"
                className="font-semibold text-[#16852B]"
              >
                Terms
              </Link>{" "}
              and{" "}
              <Link
                href="/"
                className="font-semibold text-[#16852B]"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
