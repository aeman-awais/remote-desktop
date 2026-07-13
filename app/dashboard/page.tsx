"use client";

import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();

  const startSession = () => {
    router.push("/host");
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-black text-white">
      <button
        onClick={startSession}
        className="bg-blue-600 px-6 py-3 rounded"
      >
        Start Session
      </button>
    </main>
  );
}