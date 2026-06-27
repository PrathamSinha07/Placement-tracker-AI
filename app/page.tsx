"use client";

import { testApi } from "@/services/api";

export default function Home() {
  async function handleClick() {
    try {
      const data = await testApi();
      alert(JSON.stringify(data));
      console.log(data);
    } catch (error) {
      console.error(error);
      alert("API call failed");
    }
  }

  return (
    <main className="p-10">
      <h1 className="text-4xl font-bold">
        Placement Tracker AI
      </h1>

      <button
        onClick={handleClick}
        className="mt-5 rounded bg-black px-4 py-2 text-white"
      >
        Test API
      </button>
    </main>
  );
}