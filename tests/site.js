import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { once } from "node:events";
test("catalog media", () => {
  const data = JSON.parse(
    readFileSync("public/catalog.js", "utf8")
      .split(" = ")[1]
      .trim()
      .slice(0, -1),
  );
  assert.equal(Object.keys(data).length, 62);
  for (const v of Object.values(data)) {
    if (v.originals) assert.equal(v.originals.length, v.pics.length);
    for (const file of [
      ...v.pics,
      ...(v.originals || []),
      ...v.files.map((f) => f.path),
    ])
      assert.ok(existsSync("public/" + file), file);
  }
});
test("local boards and private inquiries", async (t) => {
  const s = spawn(process.execPath, ["server.js"], {
    env: {
      ...process.env,
      PORT: "3499",
      NODE_ENV: "test",
      ADMIN_TOKEN: "test-only",
    },
  });
  t.after(() => s.kill());
  await once(s.stdout, "data");
  const url = "http://127.0.0.1:3499/api/";
  const post = (route, data = {}, key = "test-only") =>
    fetch(url + route, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + key,
      },
      body: JSON.stringify(data),
    });
  assert.equal((await post("admin", {}, "wrong")).status, 403);
  assert.equal((await post("inquiry", {})).status, 400);
  for (const kind of ["42", "43"])
    assert.equal(
      (
        await post(
          "inquiry",
          { kind, name: "qa", contact: "qa", body: "test", consent: true },
          "",
        )
      ).status,
      201,
    );
  await post("status", { id: 1 });
  const tickets = await (await post("admin")).json();
  assert.equal(tickets.length, 2);
  assert.equal(tickets[1].done, 1);
  for (const kind of ["31", "41"])
    await post("post", { kind, title: "abc", body: "test" });
  const posts = async () => (await fetch(url + "posts")).json();
  assert.equal((await posts()).length, 2);
  await post("remove", { id: 1 });
  assert.equal((await posts()).length, 1);
});
