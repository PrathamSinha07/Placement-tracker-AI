"use client";

import { useState, useEffect } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Loader2, Briefcase, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const mapAuthError = (errorCode: string): string => {
    switch (errorCode) {
      case "auth/user-not-found":
        return "No account exists with this email address. Double-check the spelling or sign up.";
      case "auth/wrong-password":
        return "The password you entered is incorrect. Please verify your credentials.";
      case "auth/invalid-credential":
        return "Invalid login credentials. Please verify your email and password structure.";
      case "auth/user-disabled":
        return "This account has been administratively disabled. Contact system support.";
      case "auth/network-request-failed":
        return "Network connection interrupted. Please verify your internet link and try again.";
      case "auth/too-many-requests":
        return "Access temporarily blocked due to unusual traffic activity. Please try again shortly.";
      default:
        return "An unexpected authentication error occurred during login. Please try again.";
    }
  };

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    setError(null);

    // Client-side validations
    if (!email.trim() || !password) {
      setError("All fields are required. Please fill in all fields.");
      return;
    }

    try {
      setSubmitting(true);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Login error:", err);
      const mappedMsg = mapAuthError(err.code);
      setError(mappedMsg);
    } finally {
      setSubmitting(false);
    }
  }

  if (!mounted) {
    return (
      <main className="min-h-screen bg-[#0b0c0e] text-[#ededed] flex items-center justify-center p-4 selection:bg-blue-500/30">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0b0c0e] text-[#ededed] flex items-center justify-center p-4 selection:bg-blue-500/30 font-sans">
      <div className="relative group w-full max-w-[400px]">
        {/* Ambient Glow Effect */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200"></div>

        {/* Card Body */}
        <div className="relative bg-[#121316] border border-[#191b1f] p-8 rounded-2xl w-full">
          <div className="flex flex-col items-center mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-3">
              <Briefcase size={20} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white select-none">
              Welcome back
            </h1>
            <p className="text-xs text-zinc-500 mt-1 select-none">
              Sign in to manage your placement tracks.
            </p>
          </div>

          {/* Unified Rose Error Banner */}
          {error && (
            <div className="flex items-start gap-3 p-4 mb-6 border border-rose-500/20 bg-[#1a1012] rounded-xl text-[#fda4af] text-xs leading-relaxed animate-fade-in">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 select-none">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                required
                suppressHydrationWarning={true}
                className="w-full p-3 rounded-lg bg-[#0b0c0e] border border-zinc-800 focus:border-blue-500/80 focus:ring-4 focus:ring-blue-500/10 focus:outline-none placeholder-zinc-600 transition-all text-sm text-white"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5 select-none">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                required
                suppressHydrationWarning={true}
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
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-zinc-500">
            Don't have an account?
            <a
              href="/signup"
              className="text-blue-400 hover:text-blue-300 ml-1.5 transition-colors font-medium"
            >
              Create one
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}