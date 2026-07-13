"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [partnerId, setPartnerId] = useState("");
  const [error, setError] = useState("");

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (partnerId.trim().length !== 6) {
      setError("Please enter a valid 6-digit Partner ID");
      return;
    }
    setError("");
    router.push(`/view?room=${partnerId}`);
  };

  const handleStartHost = () => {
    router.push("/host");
  };

  return (
    <main className="min-h-screen bg-radial from-slate-900 via-slate-950 to-black text-white flex flex-col items-center justify-center p-6">
      
      {/* Premium Header */}
      <div className="text-center mb-10 max-w-lg">
        <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent drop-shadow-sm">
          Antigravity Control
        </h1>
        <p className="mt-3 text-slate-400 text-lg">
          Secure, zero-install, browser-based remote desktop connection.
        </p>
      </div>

      {/* Grid Dashboard */}
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full">
        
        {/* Left Column: Share Screen (Host) */}
        <div className="bg-slate-950/75 backdrop-blur-md border border-slate-800 p-8 rounded-2xl flex flex-col justify-between shadow-xl transition-all duration-300 hover:border-blue-900/50 hover:shadow-blue-950/20 group">
          <div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition duration-300">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-3 text-blue-400">Share Your Screen</h2>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Generate a unique Room ID and stream your desktop. Once connected, your partner can view and interact with your screen.
            </p>
          </div>
          <button
            onClick={handleStartHost}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-3 px-6 rounded-xl transition duration-200 shadow-lg shadow-blue-500/10 active:scale-[0.98]"
          >
            Start Hosting
          </button>
        </div>

        {/* Right Column: Connect (Viewer) */}
        <div className="bg-slate-950/75 backdrop-blur-md border border-slate-800 p-8 rounded-2xl flex flex-col justify-between shadow-xl transition-all duration-300 hover:border-green-900/50 hover:shadow-green-950/20 group">
          <div>
            <div className="w-12 h-12 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 mb-6 group-hover:scale-110 transition duration-300">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold mb-3 text-green-400">Control Remote Device</h2>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Enter the 6-digit Room ID provided by your partner to establish a peer-to-peer WebRTC connection.
            </p>
          </div>

          <form onSubmit={handleConnect} className="space-y-4">
            <div>
              <input
                type="text"
                maxLength={6}
                placeholder="Partner Room ID (6 digits)"
                value={partnerId}
                onChange={(e) => setPartnerId(e.target.value.replace(/\D/g, ""))}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-center text-lg font-mono tracking-wider text-green-400 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition"
              />
              {error && <p className="text-red-500 text-xs mt-1 text-center">{error}</p>}
            </div>
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-medium py-3 px-6 rounded-xl transition duration-200 shadow-lg shadow-emerald-500/10 active:scale-[0.98]"
            >
              Connect to Partner
            </button>
          </form>
        </div>

      </div>

      {/* Decorative footer status */}
      <div className="mt-12 text-xs text-slate-500 flex items-center space-x-2">
        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
        <span>Signaling Server Active</span>
      </div>

    </main>
  );
}