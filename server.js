const http = require("http");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = process.env.PORT || 10000;
const ROOT = path.join(__dirname, "public");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml"
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const requested = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.resolve(ROOT, "." + requested);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== path.join(ROOT, "index.html")) {
    res.writeHead(403); return res.end("Forbidden");
  }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": mime[path.extname(filePath)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(data);
  });
});

const wss = new WebSocket.Server({ server });
const players = new Map();

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}
function roomPlayers(room) {
  return [...players.values()].filter(p => p.room === room).map(({ id, name, x, y, z, rot }) => ({ id, name, x, y, z, rot }));
}
function broadcast(room, data, except) {
  for (const [client, player] of players) {
    if (player.room === room && client !== except) send(client, data);
  }
}

wss.on("connection", ws => {
  const id = Math.random().toString(36).slice(2, 10);
  ws.on("message", raw => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg.type === "join") {
      const room = String(msg.room || "lobby").slice(0, 24).replace(/[^a-z0-9_-]/gi, "") || "lobby";
      const name = String(msg.name || "Survivor").slice(0, 16);
      players.set(ws, { id, room, name, x: 0, y: 1.7, z: 0, rot: 0 });
      send(ws, { type: "welcome", id, room, players: roomPlayers(room) });
      broadcast(room, { type: "joined", player: { id, name, x: 0, y: 1.7, z: 0, rot: 0 } }, ws);
    } else if (msg.type === "move") {
      const p = players.get(ws);
      if (!p) return;
      for (const key of ["x", "y", "z", "rot"]) {
        if (Number.isFinite(msg[key])) p[key] = Math.max(-500, Math.min(500, msg[key]));
      }
      broadcast(p.room, { type: "move", player: { id, name: p.name, x: p.x, y: p.y, z: p.z, rot: p.rot } }, ws);
    } else if (msg.type === "leave") {
      const p = players.get(ws);
      if (p) { broadcast(p.room, { type: "left", id }); players.delete(ws); }
    }
  });
  ws.on("close", () => {
    const p = players.get(ws);
    if (p) { broadcast(p.room, { type: "left", id }); players.delete(ws); }
  });
});

server.listen(PORT, "0.0.0.0", () => console.log("THE HOLLOW listening on " + PORT));