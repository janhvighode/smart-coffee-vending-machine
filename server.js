const express = require("express");
const path = require("path");

const database = require("./utils/jsonDatabase");
const authRoutes = require("./routes/authRoutes");

const orderRoutes = require("./routes/orderRoutes");

const userRoutes = require("./routes/userRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// ================================
// MIDDLEWARE
// ================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

// Authentication routes
app.use("/api/auth", authRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/users", userRoutes);

console.log("AUTH ROUTER:", authRoutes.stack.map(layer => ({
    path: layer.route && layer.route.path,
    methods: layer.route && layer.route.methods
})));
//console.log("AUTH ROUTES LOADED:", authRoutes.stack.map(x => x.route && x.route.path));

// ================================
// HOME
// ================================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ================================
// TEST API
// ================================

app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Smart Coffee Vending Machine API is working!"
    });
});

// ================================
// PRODUCTS API
// ================================

app.get("/api/products", (req, res) => {

    try {

        const products = database.readData("products.json");

        res.json({
            success: true,
            products: products
        });

    } catch (error) {

        console.error("Products Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load products"
        });

    }

});

// ================================
// INVENTORY API
// ================================

app.get("/api/inventory", (req, res) => {

    try {

        const inventory = database.readData("inventory.json");

        res.json({
            success: true,
            inventory: inventory
        });

    } catch (error) {

        console.error("Inventory Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load inventory"
        });

    }

});

// ================================
// SERVER START
// ================================

app.listen(PORT, () => {

    console.log("");
    console.log("==========================================");
    console.log("Smart Coffee Vending Machine");
    console.log("==========================================");
    console.log(`Server running at: http://localhost:${PORT}`);
    console.log("==========================================");

});