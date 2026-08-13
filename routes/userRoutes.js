const express = require("express");

const router = express.Router();

const { readData } = require("../utils/jsonDatabase");

const {
    authenticateToken,
    requireAdmin
} = require("../middleware/authMiddleware");


// ========================================
// GET ALL USERS - ADMIN ONLY
// ========================================

router.get("/", authenticateToken, requireAdmin, (req, res) => {

    try {

        const users = readData("users.json");

        // Never send passwords to frontend
        const safeUsers = users.map(user => ({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt
        }));

        res.json({
            success: true,
            users: safeUsers
        });

    } catch (error) {

        console.error("Get Users Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load users"
        });

    }

});


module.exports = router;