"use client";

import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md w-96">

        <h1 className="text-2xl font-bold mb-4">
          Login Page
        </h1>

        <input className="w-full border p-2 mb-3" placeholder="Email" />
        <input className="w-full border p-2 mb-3" placeholder="Password" type="password" />

        <button
          className="w-full bg-blue-600 text-white py-2 rounded"
          onClick={() => router.push("/dashboard")}
        >
          Login
        </button>

      </div>
    </main>
  );
}