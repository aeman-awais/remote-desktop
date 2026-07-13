"use client";

import { useEffect, useRef, useState } from "react";
import socket from "@/lib/socket";
import Peer from "simple-peer";

export default function View() {
  const [roomId, setRoomId] = useState("");
  const [connected, setConnected] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const peerRef = useRef<any>(null);

  const joinRoom = () => {
    if (!roomId) return;

    socket.emit("viewer-join", roomId);
    setConnected(true);

    console.log("Viewer joined room:", roomId);
  };

  useEffect(() => {
    socket.on("offer", (offer) => {
      console.log("Offer received");

      const peer = new Peer({
        initiator: false,
        trickle: false,
      });

      peerRef.current = peer;

      peer.on("signal", (answer) => {
        console.log("Sending answer");

        socket.emit("answer", {
          roomId,
          answer,
        });
      });

      peer.on("stream", (stream) => {
        console.log("Stream received");

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });

      peer.signal(offer);
    });

    return () => {
      socket.off("offer");
    };
  }, [roomId]);

  return (
    <main className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
      {!connected ? (
        <div>
          <input
            type="text"
            placeholder="Enter Room ID"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="p-2 text-black"
          />

          <button
            onClick={joinRoom}
            className="bg-green-600 px-4 py-2 ml-2 rounded"
          >
            Connect
          </button>
        </div>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-[800px] border mt-4"
        />
      )}
    </main>
  );
}