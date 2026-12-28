import http from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, timingSafeEqual } from "node:crypto";
await mkdir("private", { recursive: true });
const db = new DatabaseSync(
  process.env.NODE_ENV === "test" ? ":memory:" : "private/site.sqlite",
);
db.exec(`CREATE TABLE IF NOT EXISTS tickets(id INTEGER PRIMARY KEY, kind TEXT,name TEXT,contact TEXT,body TEXT,done INTEGER DEFAULT 0,created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY,kind TEXT,title TEXT,body TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP)`);
const token = process.env.ADMIN_TOKEN || randomBytes(24).toString("hex");
if (!process.env.ADMIN_TOKEN) console.log("관리자 접속 키", token);
const port = Number(process.env.PORT || 3210);
const types = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  woff2: "font/woff2",
  pdf: "application/pdf",
};
http
  .createServer(async (req, res) => {
    function send(status, data) {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(data));
    }
    try {
      const path = req.url.split("?")[0];
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
      );
      if (req.method === "GET") {
        if (path === "/api/posts")
          return send(
            200,
            db.prepare("SELECT * FROM posts ORDER BY id DESC").all(),
          );
        const file = path === "/" ? "/index.html" : path;
        if (!/^\/(media\/)?[\w-]+\.\w+$/.test(file)) return send(404, {});
        const type = types[file.split(".").pop().toLowerCase()];
        if (!type) return send(404, {});
        const data = await readFile("public" + file);
        res.writeHead(200, { "Content-Type": type });
        return res.end(data);
      }
      if (
        req.method !== "POST" ||
        req.headers["content-type"] !== "application/json"
      )
        return send(400, {});
      let raw = "";
      req.setEncoding("utf8");
      for await (const piece of req) {
        raw += piece;
        if (raw.length > 10000) return send(413, {});
      }
      const x = JSON.parse(raw);
      const valid = (field, max) =>
        typeof x[field] === "string" &&
        x[field].trim() &&
        x[field].length <= max;
      if (path === "/api/inquiry") {
        if (
          !["42", "43"].includes(x.kind) ||
          !valid("name", 80) ||
          !valid("contact", 150) ||
          !valid("body", 4000) ||
          !x.consent
        )
          return send(400, {});
        db.prepare(
          "INSERT INTO tickets(kind,name,contact,body) VALUES(?,?,?,?)",
        ).run(x.kind, x.name, x.contact, x.body);
        return send(201, { ok: true });
      }
      const key = Buffer.from(req.headers.authorization || ""),
        expected = Buffer.from("Bearer " + token);
      if (key.length !== expected.length || !timingSafeEqual(key, expected))
        return send(403, {});
      if (path === "/api/admin")
        return send(
          200,
          db.prepare("SELECT * FROM tickets ORDER BY id DESC").all(),
        );
      if (path === "/api/status")
        db.prepare("UPDATE tickets SET done=1-done WHERE id=?").run(x.id);
      else if (path === "/api/remove")
        db.prepare("DELETE FROM posts WHERE id=?").run(x.id);
      else if (
        path === "/api/post" &&
        ["31", "41"].includes(x.kind) &&
        valid("title", 150) &&
        valid("body", 4000)
      )
        db.prepare("INSERT INTO posts(kind,title,body) VALUES(?,?,?)").run(
          x.kind,
          x.title,
          x.body,
        );
      else return send(400, {});
      send(200, { ok: true });
    } catch (e) {
      send(e.code === "ENOENT" ? 404 : 400, {});
    }
  })
  .listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port));
