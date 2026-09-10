const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

const rooms = new Map();

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateCode() : code;
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 64 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function pushEvent(player, eventName, data) {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
  if (player.res && !player.res.writableEnded) {
    player.res.write(frame);
  } else {
    player.queue.push(frame);
  }
}

function broadcastToOthers(room, senderId, eventName, data) {
  for (const [id, player] of room.players.entries()) {
    if (id !== senderId) {
      pushEvent(player, eventName, data);
    }
  }
}

function removePlayer(code, playerId) {
  const room = rooms.get(code);
  if (!room) return;
  const leaving = room.players.get(playerId);
  if (!leaving) return;

  room.players.delete(playerId);
  broadcastToOthers(room, playerId, "peer_left", {
    role: leaving.role,
    name: leaving.name,
  });

  if (leaving.role === "host" || room.players.size === 0) {
    for (const p of room.players.values()) {
      if (p.res && !p.res.writableEnded) {
        p.res.end();
      }
    }
    rooms.delete(code);
  }
}

setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.createdAt > 60 * 60 * 1000) {
      rooms.delete(code);
    }
  }
}, 5 * 60 * 1000).unref();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  if (req.method === "GET" && pathname === "/api/health") {
    return sendJson(res, 200, { ok: true, mode: "server" });
  }

  if (req.method === "POST" && pathname === "/api/room/create") {
    try {
      const body = await readJsonBody(req);
      const requested = String(body.code || "")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");
      const code =
        requested.length === 4 && !rooms.has(requested)
          ? requested
          : generateCode();
      const playerId = crypto.randomUUID();
      const name = String(body.name || "Oyuncu 1").trim().slice(0, 16) || "Oyuncu 1";
      const totalRounds = [4, 6, 8].includes(Number(body.totalRounds))
        ? Number(body.totalRounds)
        : 4;
      const memorizeSeconds = [3, 5].includes(Number(body.memorizeSeconds))
        ? Number(body.memorizeSeconds)
        : 5;

      const room = {
        code,
        createdAt: Date.now(),
        settings: { totalRounds, memorizeSeconds },
        players: new Map(),
      };
      room.players.set(playerId, {
        id: playerId,
        role: "host",
        name,
        res: null,
        queue: [],
      });
      rooms.set(code, room);
      return sendJson(res, 200, { ok: true, code, playerId });
    } catch {
      return sendJson(res, 400, { ok: false, error: "Geçersiz istek." });
    }
  }

  if (req.method === "POST" && pathname === "/api/room/join") {
    try {
      const body = await readJsonBody(req);
      const code = String(body.code || "").toUpperCase().trim();
      const name = String(body.name || "Oyuncu 2").trim().slice(0, 16) || "Oyuncu 2";

      const room = rooms.get(code);
      if (!room) {
        return sendJson(res, 404, { ok: false, error: "Bu kodda bir oda bulunamadı." });
      }
      if (room.players.size >= 2) {
        return sendJson(res, 409, { ok: false, error: "Bu oda şu an dolu (2/2)." });
      }

      const host = Array.from(room.players.values()).find((p) => p.role === "host");
      if (!host) {
        return sendJson(res, 404, { ok: false, error: "Oda kurucusu ayrıldı." });
      }

      const playerId = crypto.randomUUID();
      room.players.set(playerId, {
        id: playerId,
        role: "guest",
        name,
        res: null,
        queue: [],
      });

      pushEvent(host, "peer_joined", { name, playerId });

      return sendJson(res, 200, {
        ok: true,
        code,
        playerId,
        hostName: host.name,
        settings: room.settings,
      });
    } catch {
      return sendJson(res, 400, { ok: false, error: "Geçersiz istek." });
    }
  }

  if (req.method === "GET" && pathname === "/api/room/events") {
    const code = String(url.searchParams.get("code") || "").toUpperCase();
    const playerId = String(url.searchParams.get("playerId") || "");
    const room = rooms.get(code);
    const player = room ? room.players.get(playerId) : null;

    if (!room || !player) {
      return sendJson(res, 404, { ok: false, error: "Oturum bulunamadı." });
    }

    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    player.res = res;
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
    while (player.queue.length > 0) {
      res.write(player.queue.shift());
    }

    const ping = setInterval(() => {
      if (!res.writableEnded) {
        res.write(": ping\n\n");
      }
    }, 15000);

    req.on("close", () => {
      clearInterval(ping);
      if (player.res === res) {
        removePlayer(code, playerId);
      }
    });
    return;
  }

  if (req.method === "POST" && pathname === "/api/room/send") {
    try {
      const body = await readJsonBody(req);
      const code = String(body.code || "").toUpperCase();
      const playerId = String(body.playerId || "");
      const room = rooms.get(code);
      if (!room || !room.players.has(playerId)) {
        return sendJson(res, 404, { ok: false, error: "Oda bulunamadı." });
      }
      broadcastToOthers(room, playerId, "message", body.payload);
      return sendJson(res, 200, { ok: true });
    } catch {
      return sendJson(res, 400, { ok: false, error: "Geçersiz veri." });
    }
  }

  if (req.method === "POST" && pathname === "/api/room/leave") {
    try {
      const body = await readJsonBody(req);
      const code = String(body.code || "").toUpperCase();
      const playerId = String(body.playerId || "");
      removePlayer(code, playerId);
      return sendJson(res, 200, { ok: true });
    } catch {
      return sendJson(res, 400, { ok: false });
    }
  }

  const safePath = pathname === "/" ? "/index.html" : pathname;
  const resolved = path.resolve(ROOT_DIR, "." + safePath);
  if (!resolved.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end("Not Found");
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    });
    res.end(content);
  });
});

function getLanAddresses() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const list of Object.values(nets)) {
    for (const info of list || []) {
      if (info.family === "IPv4" && !info.internal) {
        ips.push(info.address);
      }
    }
  }
  return ips;
}

server.listen(PORT, "0.0.0.0", () => {
  console.log(`\nRenk Hafıza Oyunu sunucusu çalışıyor:`);
  console.log(`  Yerel: http://localhost:${PORT}`);
  for (const ip of getLanAddresses()) {
    console.log(`  Ağ (LAN): http://${ip}:${PORT}`);
  }
  console.log("");
});
