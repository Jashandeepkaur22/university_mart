// Creates an admin, or turns an existing user into one.
// Usage: npm run create-admin -- email@example.com yourPassword
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import userModel from "../models/user.js";

dotenv.config();
const [email, password] = process.argv.slice(2);

if (!email || !password) {
    console.log("Usage: npm run create-admin -- <email> <password>");
    process.exit(1);
}

await mongoose.connect(process.env.DB_URL);
await userModel.findOneAndUpdate(
    { email },
    {
        $set: { password: await bcrypt.hash(password, 10), role: "admin" },
        $setOnInsert: { firstname: "Admin", lastname: "User" },
    },
    { upsert: true }
);
console.log("Admin ready: " + email);
await mongoose.disconnect();
