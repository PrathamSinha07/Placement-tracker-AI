"use client";

import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();

  async function handleLogout() {
    await signOut(auth);
    router.push("/login");
  }

  return (
    <header className="h-20 border-b border-zinc-800 bg-[#111113]/80 backdrop-blur-xl px-10 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-semibold">
          Good Morning
        </h2>

        <p className="text-zinc-500 text-sm">
          Track your placement journey
        </p>
      </div>

      <button
        onClick={handleLogout}
        className="
        bg-zinc-800
        hover:bg-zinc-700
        px-5
        py-2.5
        rounded-xl
        transition
        "
      >
        Logout
      </button>
    </header>
  );
}