import jwt from "jsonwebtoken";

// Checks the "Authorization: Bearer <token>" header.
// If the token is valid, the user's id and role are put on req.user.
export const verifyToken = (req, res, next) => {
    const header = req.headers.authorization || "";
    const [type, token] = header.split(" ");

    if (type !== "Bearer" || !token) {
        return res.status(401).send({ message: "Please login first" });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
        req.user = { id: payload.id, role: payload.role };
        next();
    } catch (error) {
        return res.status(401).send({ message: "Invalid or expired token" });
    }
};

// Use after verifyToken. Example: allowRoles("admin")
export const allowRoles = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
        return res.status(403).send({ message: "You do not have permission to do this" });
    }
    next();
};
