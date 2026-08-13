const express = require("express");
const router = express.Router();

const {
    readData,
    writeData
} = require("../utils/jsonDatabase");

const {
    authenticateToken,
    requireAdmin
} = require("../middleware/authMiddleware");


// ========================================
// PLACE ORDER
// ========================================

router.post("/", authenticateToken, (req, res) => {

    try {

        const {
            items,
            totalAmount,
            paymentMethod
        } = req.body;


        // ========================================
        // VALIDATE ITEMS
        // ========================================

        if (
            !items ||
            !Array.isArray(items) ||
            items.length === 0
        ) {

            return res.status(400).json({
                success: false,
                message: "Order items are required"
            });

        }


        // ========================================
        // VALIDATE TOTAL
        // ========================================

        if (
            !totalAmount ||
            Number(totalAmount) <= 0
        ) {

            return res.status(400).json({
                success: false,
                message: "Valid total amount is required"
            });

        }


        // ========================================
        // READ DATA
        // ========================================

        const orders =
            readData("orders.json");

        const inventory =
            readData("inventory.json");


        // ========================================
        // CHECK STOCK
        // ========================================

        for (const item of items) {

            const productId =
                Number(item.productId);

            const quantity =
                Number(item.quantity);


            if (
                !productId ||
                !quantity ||
                quantity <= 0
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid product or quantity"
                });

            }


            const stockItem =
                inventory.find(
                    inv =>
                        Number(inv.productId) ===
                        productId
                );


            // Product not found
            if (!stockItem) {

                return res.status(400).json({
                    success: false,
                    message:
                        `Product ${productId} not available in inventory`
                });

            }


            // Insufficient stock
            if (
                Number(stockItem.stock) <
                quantity
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        `Insufficient stock for ${item.name || "Product"}`
                });

            }

        }


        // ========================================
        // REDUCE INVENTORY
        // ========================================

        for (const item of items) {

            const stockItem =
                inventory.find(
                    inv =>
                        Number(inv.productId) ===
                        Number(item.productId)
                );


            stockItem.stock =
                Number(stockItem.stock) -
                Number(item.quantity);

        }


        // ========================================
        // GENERATE ORDER ID
        // ========================================

        const newId =
            orders.length > 0
                ? Math.max(
                    ...orders.map(
                        order => Number(order.id)
                    )
                ) + 1
                : 1;


        // ========================================
        // CREATE ORDER
        // ========================================

        const newOrder = {

            id: newId,

            // Logged-in user
            userId: req.user.id,

            userEmail: req.user.email,

            // Ordered products
            items: items,

            // Total
            totalAmount:
                Number(totalAmount),

            // Payment
            paymentMethod:
                paymentMethod || "Cash",

            // Initial status
            status: "Pending",

            // Time
            createdAt:
                new Date().toISOString()

        };


        // ========================================
        // SAVE ORDER
        // ========================================

        orders.push(newOrder);

        writeData(
            "orders.json",
            orders
        );


        // ========================================
        // SAVE UPDATED INVENTORY
        // ========================================

        writeData(
            "inventory.json",
            inventory
        );


        // ========================================
        // SUCCESS RESPONSE
        // ========================================

        res.status(201).json({

            success: true,

            message:
                "Order placed successfully",

            order: newOrder

        });


    } catch (error) {

        console.error(
            "Place Order Error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Unable to place order"

        });

    }

});



// ========================================
// GET MY ORDERS
// ========================================

router.get(
    "/my",
    authenticateToken,
    (req, res) => {

        try {

            const orders =
                readData("orders.json");


            // IMPORTANT:
            // Only logged-in user's orders

            const myOrders =
                orders.filter(
                    order =>
                        Number(order.userId) ===
                        Number(req.user.id)
                );


            res.json({

                success: true,

                orders: myOrders

            });


        } catch (error) {

            console.error(
                "My Orders Error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Unable to load orders"

            });

        }

    }
);



// ========================================
// GET ALL ORDERS - ADMIN
// ========================================

router.get(
    "/",
    authenticateToken,
    requireAdmin,
    (req, res) => {

        try {

            const orders =
                readData("orders.json");


            res.json({

                success: true,

                orders: orders

            });


        } catch (error) {

            console.error(
                "All Orders Error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Unable to load orders"

            });

        }

    }
);



// ========================================
// UPDATE ORDER STATUS - ADMIN
// ========================================

router.put(
    "/:id/status",
    authenticateToken,
    requireAdmin,
    (req, res) => {

        try {

            const orderId =
                Number(req.params.id);

            const {
                status
            } = req.body;


            // Allowed statuses

            const allowedStatuses = [

                "Pending",

                "Preparing",

                "Ready",

                "Completed",

                "Cancelled"

            ];


            // Validate status

            if (
                !allowedStatuses.includes(status)
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid order status"

                });

            }


            const orders =
                readData("orders.json");


            // Find order

            const order =
                orders.find(
                    order =>
                        Number(order.id) ===
                        orderId
                );


            if (!order) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Order not found"

                });

            }


            // Update status

            order.status =
                status;

            order.updatedAt =
                new Date().toISOString();


            // Save

            writeData(
                "orders.json",
                orders
            );


            res.json({

                success: true,

                message:
                    "Order status updated successfully",

                order: order

            });


        } catch (error) {

            console.error(
                "Update Status Error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Unable to update order status"

            });

        }

    }
);



// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;