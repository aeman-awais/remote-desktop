"use client";

import { useEffect, useRef, useState } from "react";
import socket from "@/lib/socket";
import Peer from "simple-peer";

export default function Host() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const peerRef = useRef<any>(null);
  const [roomId, setRoomId] = useState<string>("");
  const [status, setStatus] = useState<string>("Initializing...");
  const [sharing, setSharing] = useState<boolean>(false);
  const [lastCoords, setLastCoords] = useState<{ x: number; y: number } | null>(null);
  const [clicksLog, setClicksLog] = useState<string[]>([]);
  const [keyboardLog, setKeyboardLog] = useState<string[]>([]);

  // Generate 6-digit room ID on client load
  useEffect(() => {
    const generated = Math.floor(100000 + Math.random() * 900000).toString();
    setRoomId(generated);
    setStatus("Ready. Share this Room ID with the viewer.");

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });

    socket.on("mouse-event", (event: any) => {
      if (event.type === "mousemove") {
        setLastCoords({ x: event.x, y: event.y });
      } else {
        const time = new Date().toLocaleTimeString();
        const buttonInfo = event.button ? `button: ${event.button}` : "";
        const logMsg = `[${time}] ${event.type.toUpperCase()} (${buttonInfo}) at x: ${event.x.toFixed(4)}, y: ${event.y.toFixed(4)}`;
        setClicksLog((prev) => [logMsg, ...prev.slice(0, 9)]);
      }
    });

    socket.on("keyboard-event", (event: any) => {
      const time = new Date().toLocaleTimeString();
      const activeMods = [
        event.ctrlKey ? "CTRL" : "",
        event.shiftKey ? "SHIFT" : "",
        event.altKey ? "ALT" : "",
        event.metaKey ? "META" : "",
      ].filter(Boolean);

      const modStr = activeMods.length > 0 ? ` [Modifiers: ${activeMods.join("+")}]` : "";
      const logMsg = `[${time}] ${event.type.toUpperCase()}: "${event.key}" (code: ${event.code})${modStr}`;
      setKeyboardLog((prev) => [logMsg, ...prev.slice(0, 9)]);
    });

    return () => {
      socket.off("answer");
      socket.off("connect");
      socket.off("mouse-event");
      socket.off("keyboard-event");
    };
  }, []);

  // Join the room once ID is generated
  useEffect(() => {
    if (!roomId) return;
    socket.emit("host-join", roomId);
    console.log("Host joined room:", roomId);
  }, [roomId]);

  const startSharing = async () => {
    if (!roomId) return;

    try {
      setStatus("Requesting screen capture...");
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });

      setStatus("Screen capture active. Waiting for viewer to connect...");
      setSharing(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      // If a viewer is already waiting, or when they connect, we handle the peer
      // Note: in simple-peer, the initiator sends the offer.
      const peer = new Peer({
        initiator: true,
        trickle: false,
        stream,
      });

      peerRef.current = peer;

      peer.on("signal", (data) => {
        console.log("Host sending offer for room:", roomId);
        socket.emit("offer", {
          roomId,
          offer: data,
        });
      });

      socket.on("answer", (answer) => {
        console.log("Host received answer for room:", roomId);
        peer.signal(answer);
        setStatus("Connected to viewer 🟢");
      });

      peer.on("error", (err) => {
        console.error("Peer Error:", err);
        setStatus("Peer connection error ❌");
        setSharing(false);
      });

      // Handle stream track ending (user clicks 'Stop Sharing' in browser UI)
      stream.getVideoTracks()[0].onended = () => {
        setStatus("Sharing stopped.");
        setSharing(false);
        if (peerRef.current) {
          peerRef.current.destroy();
          peerRef.current = null;
        }
      };

    } catch (error) {
      console.error("Screen Share Error:", error);
      setStatus("Screen Share Permission Denied ❌");
      setSharing(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-radial from-slate-900 to-black text-white p-6">
      <div className="max-w-4xl w-full grid md:grid-cols-2 gap-8 items-stretch">
        
        {/* Left Card: Session Control */}
        <div className="bg-slate-950/80 backdrop-blur-md p-8 rounded-2xl border border-slate-800 shadow-2xl flex flex-col justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent mb-2 text-center">
              HOST SESSION
            </h1>
            <p className="text-sm text-slate-400 mb-6 text-center">
              Share your screen with a remote viewer
            </p>

            {roomId ? (
              <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 mb-6 text-center">
                <span className="text-xs uppercase tracking-wider text-slate-500 block mb-1">
                  Your Room ID
                </span>
                <span className="text-4xl font-mono font-bold tracking-widest text-blue-400">
                  {roomId}
                </span>
              </div>
            ) : (
              <div className="animate-pulse bg-slate-900/95 h-16 rounded-xl mb-6"></div>
            )}

            <div className="text-sm text-slate-300 bg-slate-900/40 py-2 px-4 rounded-lg border border-slate-800/60 mb-6">
              <span className="font-semibold text-slate-400">Status:</span> {status}
            </div>
          </div>

          <div>
            {!sharing ? (
              <button
                onClick={startSharing}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-3 px-6 rounded-xl transition duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-500/20"
              >
                Start Screen Sharing
              </button>
            ) : (
              <div className="border border-slate-800 rounded-xl overflow-hidden bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full max-h-[200px] object-contain"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Card: Remote Event Monitor */}
        <div className="bg-slate-950/80 backdrop-blur-md p-8 rounded-2xl border border-slate-800 shadow-2xl flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent mb-2">
              Remote Event Monitor
            </h2>
            <p className="text-sm text-slate-400 mb-6">
              Visualizes real-time mouse and keyboard actions from the viewer
            </p>

            {/* 2D Mini Map visualization of cursor coordinates */}
            <div className="mb-6">
              <span className="text-xs uppercase tracking-wider text-slate-500 block mb-2 font-semibold">
                Live Cursor Tracker
              </span>
              <div className="w-full aspect-video bg-slate-900/80 border border-slate-800 rounded-xl relative overflow-hidden shadow-inner flex items-center justify-center text-slate-700">
                {lastCoords ? (
                  <>
                    <span className="absolute text-[10px] font-mono text-slate-500 top-2 left-2">
                      x: {lastCoords.x.toFixed(4)}, y: {lastCoords.y.toFixed(4)}
                    </span>
                    {/* Glowing Pointer */}
                    <div
                      className="absolute w-4 h-4 -mt-2 -ml-2 rounded-full bg-indigo-500 shadow-[0_0_12px_#6366f1] border-2 border-white transition-all duration-75 pointer-events-none"
                      style={{
                        left: `${lastCoords.x * 100}%`,
                        top: `${lastCoords.y * 100}%`,
                      }}
                    />
                  </>
                ) : (
                  <span className="text-xs font-mono select-none">
                    Waiting for viewer movement...
                  </span>
                )}
              </div>
            </div>

            {/* Action/Clicks Log List */}
            <div className="mb-6">
              <span className="text-xs uppercase tracking-wider text-slate-500 block mb-2 font-semibold">
                Click & Interaction Log
              </span>
              <div className="w-full h-28 bg-slate-900 border border-slate-800 rounded-xl p-3 font-mono text-xs overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800">
                {clicksLog.length > 0 ? (
                  clicksLog.map((log, index) => (
                    <div key={index} className="text-indigo-300 border-l-2 border-indigo-500/40 pl-2 leading-relaxed">
                      {log}
                    </div>
                  ))
                ) : (
                  <div className="text-slate-600 text-center py-8 select-none">
                    No click logs captured yet.
                  </div>
                )}
              </div>
            </div>

            {/* Keyboard Event Log List */}
            <div>
              <span className="text-xs uppercase tracking-wider text-slate-500 block mb-2 font-semibold">
                Keyboard Event Log
              </span>
              <div className="w-full h-28 bg-slate-900 border border-slate-800 rounded-xl p-3 font-mono text-xs overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800">
                {keyboardLog.length > 0 ? (
                  keyboardLog.map((log, index) => (
                    <div key={index} className="text-emerald-300 border-l-2 border-emerald-500/40 pl-2 leading-relaxed">
                      {log}
                    </div>
                  ))
                ) : (
                  <div className="text-slate-600 text-center py-8 select-none">
                    No key events captured yet. Type when focused.
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </main>
  );
}