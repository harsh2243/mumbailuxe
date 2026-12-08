"use client";

import { useState, Suspense } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, AlertCircle, ArrowRight, Sparkles, Building2, User } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: email.trim().toLowerCase(),
        password,
      });

      if (res?.error) {
        setError("Invalid email address or password. Please check your credentials.");
        setIsLoading(false);
        return;
      }

      // Check user role from server session and redirect with full reload
      try {
        const roleRes = await fetch(`/api/auth/role?t=${Date.now()}`);
        const roleData = await roleRes.json();
        const role = roleData?.role;

        if (role === "admin") {
          window.location.href = "/admin";
        } else if (role === "hotelier") {
          window.location.href = "/hotel-partner/dashboard";
        } else {
          // Normal guest user
          if (callbackUrl && callbackUrl !== "/" && !callbackUrl.includes("/login")) {
            window.location.href = callbackUrl;
          } else {
            window.location.href = "/account";
          }
        }
      } catch {
        window.location.href = "/account";
      }
    } catch {
      setError("An unexpected error occurred during login. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#17428B] text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Unified Portal Sign In</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Sign In to <span className="text-[#17428B]">Mumbai Luxe</span>
        </h1>
        <p className="text-xs text-slate-600 max-w-sm mx-auto">
          Enter your registered email and password to access your bookings, hotelier workspace, or admin panel.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-8 shadow-sm">
        {error && (
          <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-xs text-red-600">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#17428B] focus:bg-white focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors font-medium"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#17428B] focus:bg-white focus:outline-none rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl fab-btn-primary text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 mt-2 disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {isLoading ? (
              <span>Signing in...</span>
            ) : (
              <>
                <span>Sign In to Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col gap-3 text-center text-xs text-slate-600">
          <div>
            Are you a customer?{" "}
            <Link href="/register" className="text-[#17428B] font-bold hover:underline">
              Create a free guest account
            </Link>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-left text-[11px] text-slate-600 space-y-1">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#17428B]" />
              Hotel Partners:
            </span>
            <p>
              Hotel partner accounts are created by our admin team after property verification. Please use the ID & password issued to you. Want to list your property?{" "}
              <Link href="/#partner-with-us" className="text-[#17428B] font-bold hover:underline">
                Apply to list your hotel &rarr;
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[85vh] flex items-center justify-center px-3 sm:px-4 py-8 sm:py-12">
      <Suspense fallback={<div className="text-center text-slate-600 text-sm">Loading login portal...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
