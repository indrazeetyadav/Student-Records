const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

async function auth(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Login required"
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    try {
        const admin = await Admin.findById(decoded.sub);

        if (!admin || decoded.ver !== (admin.tokenVersion ?? 0)) {
            return res.status(401).json({
                message: "Session expired. Please log in again."
            });
        }

        req.adminId = decoded.sub;

        next();

    } catch (error) {
        res.status(500).json({
            message: "Authentication failed"
        });
    }
}

module.exports = auth;