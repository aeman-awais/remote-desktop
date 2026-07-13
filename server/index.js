const { Server } = require("socket.io");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const PORT = 5001;

function getPythonHelperPath() {
  const possiblePaths = [
    path.join(__dirname, "server", "input_helper.py"),
    path.join(__dirname, "input_helper.py"),
    path.join(__dirname, "..", "input_helper.py"),
  ];
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      return p;
    }
  }
  return path.join(__dirname, "input_helper.py");
}

let pythonProcess = null;
let restartAttempts = 0;
const MAX_RESTART_ATTEMPTS = 5;
let resetTimer = null;

function spawnPythonHelper() {
  const pythonScriptPath = getPythonHelperPath();
  console.log(`[Signaling Server] Spawning Python input helper: ${pythonScriptPath}`);

  pythonProcess = spawn("python", [pythonScriptPath], {
    stdio: ["pipe", "pipe", "pipe"],
  });

  pythonProcess.stdout.on("data", (data) => {
    console.log(`[Python Helper]: ${data.toString().trim()}`);
  });

  pythonProcess.stderr.on("data", (data) => {
    console.error(`[Python Helper Error]: ${data.toString().trim()}`);
  });

  pythonProcess.on("error", (err) => {
    console.error("[Signaling Server] Failed to start Python input helper. Ensure Python is installed and in PATH.", err);
  });

  pythonProcess.on("exit", (code, signal) => {
    console.log(`[Signaling Server] Python input helper exited with code ${code} and signal ${signal}`);
    pythonProcess = null;
    if (resetTimer) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }

    if (restartAttempts < MAX_RESTART_ATTEMPTS) {
      restartAttempts++;
      const delay = Math.min(1000 * Math.pow(2, restartAttempts), 10000);
      console.log(`[Signaling Server] Restarting Python helper in ${delay}ms (attempt ${restartAttempts}/${MAX_RESTART_ATTEMPTS})...`);
      setTimeout(spawnPythonHelper, delay);
    } else {
      console.error("[Signaling Server] Max Python helper restart attempts reached. Input emulation will be disabled.");
    }
  });

  resetTimer = setTimeout(() => {
    if (pythonProcess) {
      restartAttempts = 0;
      console.log("[Signaling Server] Python helper has run stably. Resetting restart counter.");
    }
  }, 10000);
}

// Start on boot
spawnPythonHelper();

const io = new Server(PORT, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

console.log(`[Signaling Server] Socket.IO running on port ${PORT}`);

io.on("connection", (socket) => {
  console.log(`[Socket Connected] ID: ${socket.id}`);

  // Host joins room
  socket.on("host-join", (roomId) => {
    socket.join(roomId);
    console.log(`[Host Joined] Room ID: ${roomId} (Socket: ${socket.id})`);
  });

  // Viewer joins room
  socket.on("viewer-join", (roomId) => {
    socket.join(roomId);
    console.log(`[Viewer Joined] Room ID: ${roomId} (Socket: ${socket.id})`);
  });

  // WebRTC Offer
  socket.on("offer", (data) => {
    socket.to(data.roomId).emit("offer", data.offer);
    console.log(`[Offer] Relayed to Room ID: ${data.roomId}`);
  });

  // WebRTC Answer
  socket.on("answer", (data) => {
    socket.to(data.roomId).emit("answer", data.answer);
    console.log(`[Answer] Relayed to Room ID: ${data.roomId}`);
  });

  // Relay Viewer Mouse Events to Host
  socket.on("mouse-event", (data) => {
    socket.to(data.roomId).emit("mouse-event", data.event);
    if (data && data.event) {
      if (pythonProcess && pythonProcess.stdin && pythonProcess.stdin.writable) {
        pythonProcess.stdin.write(JSON.stringify(data.event) + "\n");
      }
    }
  });

  // Relay Viewer Keyboard Events to Host
  socket.on("keyboard-event", (data) => {
    socket.to(data.roomId).emit("keyboard-event", data.event);
    if (data && data.event) {
      if (pythonProcess && pythonProcess.stdin && pythonProcess.stdin.writable) {
        pythonProcess.stdin.write(JSON.stringify(data.event) + "\n");
      }
    }
  });

  // Optional old screen-data support
  socket.on("screen-data", (data) => {
    socket.to(data.room).emit("screen-data", data.image);
  });

  // Disconnect
  socket.on("disconnect", () => {
    console.log(`[Socket Disconnected] ID: ${socket.id}`);
  });
});