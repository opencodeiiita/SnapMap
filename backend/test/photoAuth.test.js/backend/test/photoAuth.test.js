import test from "node:test";

// A placeholder secret so the auth middleware reaches token verification instead of
// short-circuiting on a missing CLERK_SECRET_KEY. No real key is used or needed.
process.env.CLERK_SECRET_KEY = process.env.CLERK_SECRET_KEY || "sk_test_placeholder_for_unit_tests";
import assert from "node:assert/strict";
import express from "express";
import photoRoutes from "../routes/photo.js";

async function withServer(fn) {
  const app = express();
  app.use(express.json());
  app.use("/api/v1/photos", photoRoutes);
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  try {
    return await fn(`http://127.0.0.1:${port}`);
  } finally {
    server.close();
  }
}

test("GET /get-user-photos/:clerkId rejects a request with no token", async () => {
  const res = await withServer((base) =>
    fetch(`${base}/api/v1/photos/get-user-photos/user_2abcDEFghiJKL`)
  );
  assert.equal(res.status, 401, "an unauthenticated request must not reach the photo query");
});

test("GET /get-user-photos/:clerkId rejects a forged bearer token", async () => {
  const res = await withServer((base) =>
    fetch(`${base}/api/v1/photos/get-user-photos/user_2abcDEFghiJKL`, {
      headers: { authorization: "Bearer not-a-real-clerk-token" },
    })
  );
  assert.equal(res.status, 401);
});

test("GET /get-user-photos (self) still requires a token", async () => {
  const res = await withServer((base) =>
    fetch(`${base}/api/v1/photos/get-user-photos`)
  );
  assert.equal(res.status, 401);
});

test("getUserPhotos rejects a signed-in user asking for another user's clerkId", async () => {
  const { getUserPhotos } = await import("../controllers/photoController.js");
  let status;
  let body;
  const req = { userId: "user_owner", params: { clerkId: "user_someone_else" } };
  const res = {
    status(code) { status = code; return this; },
    json(payload) { body = payload; return this; },
  };
  await getUserPhotos(req, res);
  assert.equal(status, 403, "reading another user's photos must be forbidden");
  assert.match(body.message, /Forbidden/i);
});
