// Runs the real Express app. The user model is replaced with an in-memory list, so no MongoDB is needed.
import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import universityModel from "../models/university.js";
import userModel from "../models/user.js";

process.env.JWT_SECRET = "test-secret";
const { default: app } = await import("../app.js");

let users, server, url, deletedFilter;

userModel.findOne = async ({ email }) => users.find((u) => u.email === email) || null;
userModel.findById = async (id) => users.find((u) => u._id === id) || null;
userModel.create = async (data) => {
    const user = { _id: String(users.length + 1), ...data, save: async () => {} };
    users.push(user);
    return user;
};
universityModel.deleteOne = async (filter) => {
    deletedFilter = filter;
    return { deletedCount: 1 };
};

before(async () => {
    server = app.listen(0);
    await new Promise((r) => server.once("listening", r));
    url = `http://localhost:${server.address().port}`;
});
after(() => server.close());
beforeEach(async () => {
    deletedFilter = undefined;
    users = [];
    await userModel.create({ email: "admin@test.com", password: await bcrypt.hash("adminpass", 4), role: "admin" });
});

const call = async (method, path, body, token) => {
    const res = await fetch(url + path, {
        method,
        headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
        body: JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
};
const newUser = { firstname: "A", lastname: "B", email: "a@test.com", password: "secret1" };
const loginAs = async (email, password) => (await call("POST", "/login", { email, password })).body.token;

test("register stores a hashed password and ignores a role sent by the client", async () => {
    const res = await call("POST", "/register", { ...newUser, role: "admin" });
    assert.equal(res.status, 201);
    assert.equal(users[1].role, "user");
    assert.notEqual(users[1].password, "secret1");
    assert.ok(await bcrypt.compare("secret1", users[1].password));
});

test("login returns a token holding the id and role", async () => {
    const token = await loginAs("admin@test.com", "adminpass");
    const payload = jwt.verify(token, "test-secret");
    assert.equal(payload.role, "admin");
    assert.equal(payload.id, "1");
});

test("login rejects a wrong password", async () => {
    const res = await call("POST", "/login", { email: "admin@test.com", password: "nope" });
    assert.equal(res.status, 401);
    assert.equal(res.body.token, undefined);
});

test("every write route needs a token", async () => {
    for (const path of ["/university", "/department", "/product"])
        for (const method of ["POST", "PUT", "DELETE"])
            assert.equal((await call(method, path, {})).status, 401, `${method} ${path}`);
    for (const path of ["/password", "/editprofile"])
        assert.equal((await call("PUT", path, {})).status, 401, path);
});

test("a normal user is refused on admin routes, an admin is allowed", async () => {
    await call("POST", "/register", newUser);
    const userToken = await loginAs("a@test.com", "secret1");
    const refused = await call("DELETE", "/university", { id: "u1" }, userToken);
    assert.equal(refused.status, 403);
    assert.equal(deletedFilter, undefined);

    const adminToken = await loginAs("admin@test.com", "adminpass");
    assert.equal((await call("DELETE", "/university", { id: "u1" }, adminToken)).status, 200);
    assert.deepEqual(deletedFilter, { _id: "u1" });
});

test("expired and forged tokens are refused", async () => {
    const expired = jwt.sign({ id: "1", role: "admin" }, "test-secret", { expiresIn: -10 });
    const forged = jwt.sign({ id: "1", role: "admin" }, "another-secret");
    for (const token of [expired, forged])
        assert.equal((await call("DELETE", "/university", { id: "u1" }, token)).status, 401);
});

test("change password works only with the old password", async () => {
    const token = await loginAs("admin@test.com", "adminpass");
    const body = { oldPassword: "wrong", newPassword: "newpass", confirmPassword: "newpass" };
    assert.equal((await call("PUT", "/password", body, token)).status, 401);
    assert.equal((await call("PUT", "/password", { ...body, oldPassword: "adminpass" }, token)).status, 200);
    assert.ok(await loginAs("admin@test.com", "newpass"));
});
