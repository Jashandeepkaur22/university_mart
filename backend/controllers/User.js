import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import userModel from "../models/user.js";

const createToken = (user) =>
    jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    });

export const Register = async (req, res) => {
    try {
        const { firstname, lastname, email, password } = req.body;
        if (!firstname || !lastname || !email || !password) {
            return res.status(400).send({ message: "All fields are required" });
        }

        const userInDb = await userModel.findOne({ email: String(email) });
        if (userInDb) {
            return res.status(409).send({ message: "user in use" });
        }

        // role is never taken from the request, so nobody can register as admin
        await userModel.create({
            firstname,
            lastname,
            email: String(email),
            password: await bcrypt.hash(String(password), 10),
            role: "user",
        });
        res.status(201).send({ message: "user created" });
    } catch (error) {
        console.log("Register Error:", error.message);
        res.status(500).send({ message: "unable to create user" });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).send({ message: "Email and password are required" });
        }

        const user = await userModel.findOne({ email: String(email) });
        if (!user || !(await bcrypt.compare(String(password), user.password))) {
            return res.status(401).send({ message: "Wrong email or password" });
        }

        res.status(200).send({ id: user._id, role: user.role, token: createToken(user) });
    } catch (error) {
        console.log("Login Error:", error.message);
        res.status(500).send({ message: "unable to login" });
    }
};

// req.user comes from verifyToken, so a user can only change their own account
export const ChangePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword, confirmPassword } = req.body;
        if (!oldPassword || !newPassword) {
            return res.status(400).send({ message: "Old and new password are required" });
        }
        if (newPassword !== confirmPassword) {
            return res.status(400).send({ message: "Passwords don't match" });
        }

        const user = await userModel.findById(req.user.id);
        if (!user || !(await bcrypt.compare(String(oldPassword), user.password))) {
            return res.status(401).send({ message: "Invalid credentials" });
        }

        user.password = await bcrypt.hash(String(newPassword), 10);
        await user.save();
        res.status(200).send({ message: "Password changed" });
    } catch (error) {
        console.log("ChangePassword Error:", error.message);
        res.status(500).send({ message: "Error changing password" });
    }
};

export const EditProfile = async (req, res) => {
    try {
        const { firstname, lastname } = req.body;
        const updated = await userModel.findByIdAndUpdate(
            req.user.id,
            { firstname, lastname },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).send({ message: "User not found" });
        res.status(200).send({ message: "Profile updated" });
    } catch (error) {
        console.log("EditProfile Error:", error.message);
        res.status(500).send({ message: "Error updating profile" });
    }
};
