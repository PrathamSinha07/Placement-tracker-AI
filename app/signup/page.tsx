"use client";

import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus, AlertCircle } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapAuthError = (errorCode: string): string => {
    switch (errorCode) {
      case "auth/email-already-in-use":
        return "This email address is already associated with an active account. Please try logging in instead.";
      case "auth/invalid-email":
        return "The email format entered is invalid. Please check for typos and try again.";
      case "auth/weak-password":
        return "Security requirement unmet. Passwords must be at least 6 characters long.";
      case "auth/network-request-failed":
        return "Network connection interrupted. Please verify your internet link and try again.";
      case "auth/too-many-requests":
        return "Access temporarily blocked due to unusual traffic activity. Please try again shortly.";
      default:
        return "An unexpected authentication error occurred during signup. Please try again.";
    }
  };

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    setError(null);

    // Client-side validations
    if (!fullName.trim() || !email.trim() || !password) {
      setError("All fields are required. Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Security requirement unmet: Passwords must be at least 6 characters long.");
      return;
    }

    try {
      setSubmitting(true);
      // 1. Create account
      const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
      
      // 2. Set profile displayName immediately before routing
      if (res.user) {
        await updateProfile(res.user, { displayName: fullName.trim() });
      }

      router.push("/dashboard");
    } catch (err: any) {
      console.error("Signup error:", err);
      const mappedMsg = mapAuthError(err.code);
      setError(mappedMsg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0b0c0e] text-[#ededed] flex items-center justify-center p-4 selection:bg-blue-500/30">
      <div className="relative group w-full max-w-[400px]">
        {/* Ambient Glow Effect */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200"></div>

        {/* Card Body */}
        <div className="relative bg-[#121316] border border-[#191b1f] p-8 rounded-2xl w-full">
          <div className="flex flex-col items-center mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-3">
              <UserPlus size={20} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Create account
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Start tracking your applications today.
            </p>
          </div>

          {/* Unified Rose Error Banner */}
          {error && (
            <div className="flex items-start gap-3 p-4 mb-6 border border-rose-500/20 bg-[#1a1012] rounded-xl text-[#fda4af] text-xs leading-relaxed animate-fade-in">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                placeholder="John Doe"
                required
                className="w-full p-3 rounded-lg bg-[#0b0c0e] border border-zinc-800 focus:border-blue-500/80 focus:ring-4 focus:ring-blue-500/10 focus:outline-none placeholder-zinc-600 transition-all text-sm text-white"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                required
                className="w-full p-3 rounded-lg bg-[#0b0c0e] border border-zinc-800 focus:border-blue-500/80 focus:ring-4 focus:ring-blue-500/10 focus:outline-none placeholder-zinc-600 transition-all text-sm text-white"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                placeholder="Minimum 6 characters"
                required
                className="w-full p-3 rounded-lg bg-[#0b0c0e] border border-zinc-800 focus:border-blue-500/80 focus:ring-4 focus:ring-blue-500/10 focus:outline-none placeholder-zinc-600 transition-all text-sm text-white"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-medium text-sm py-3 rounded-lg shadow-lg shadow-blue-600/10 transition-all active:scale-[0.99] flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-zinc-500">
            Already have an account?
            <a
              href="/login"
              className="text-blue-400 hover:text-blue-300 ml-1.5 transition-colors font-medium"
            >
              Log in
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}