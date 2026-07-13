"use client";

import { useRef, useState } from "react";

export default function Remote() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState("Ready");

  const startScreenShare = async () => {
    try {
      console.log("Navigator:", navigator);
      console.log("MediaDevices:", navigator.mediaDevices);

      if (!navigator.mediaDevices) {
        setStatus("mediaDevices not supported ❌");
        alert("mediaDevices not supported in this browser");
        return;
      }

      if (!navigator.mediaDevices.getDisplayMedia) {
        setStatus("getDisplayMedia not supported ❌");
        alert("getDisplayMedia not supported");
        return;
      }

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setStatus("Screen Sharing Started ✅");
    } catch (err) {
      console.error(err);
      setStatus("Permission denied ❌");
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold">
        Remote Desktop (Screen Share)
      </h1>

      <p className="mt-3">{status}</p>

      <button
        onClick={startScreenShare}
        className="mt-5 bg-green-600 px-4 py-2 rounded"
      >
        Start Screen Share
      </button>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="mt-6 w-[700px] border rounded"
      />
    </main>
  );
}