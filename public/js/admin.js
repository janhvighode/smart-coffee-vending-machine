// ========================================
// ADMIN DASHBOARD
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    // Only admin can access
    if (!requireAdmin()) {
        return;
    }

    await loadAdminDashboard();

});


// ========================================
// LOAD ADMIN DASHBOARD
// ========================================

async function loadAdminDashboard() {

    await Promise.all([
        loadProducts(),
        loadInventory(),
        loadOrders(),
        loadUsers()
    ]);

}


// ========================================
// LOAD PRODUCTS
// ========================================

async function loadProducts() {

    const container =
        document.getElementById("productsContainer");

    try {

        const response =
            await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        const data =
            await response.json();

        const products =
            data.products || [];

        container.innerHTML =
            products.map(product => `

                <div class="order-card">

                    <div class="order-info">

                        <h3>
                            ☕ ${product.name}
                        </h3>

                        <p>
                            ${product.description || ""}
                        </p>

                    </div>

                    <div class="order-right">

                        <strong>
                            ₹${product.basePrice}
                        </strong>

                        <span class="status ${
                            product.available
                                ? "completed"
                                : "cancelled"
                        }">
                            ${
                                product.available
                                    ? "Available"
                                    : "Unavailable"
                            }
                        </span>

                    </div>

                </div>

            `).join("");


    } catch (error) {

        console.error(
            "Products Error:",
            error
        );

        container.innerHTML = `
            <div class="error-message">
                Unable to load products.
            </div>
        `;

    }

}


// ========================================
// LOAD INVENTORY
// ========================================

async function loadInventory() {

    const container =
        document.getElementById("inventoryContainer");

    try {

        const response =
            await fetch("/api/inventory");

        if (!response.ok) {
            throw new Error("Unable to load inventory");
        }

        const data =
            await response.json();

        const inventory =
            data.inventory || [];

        container.innerHTML =
            inventory.map(item => `

                <div class="order-card">

                    <div class="order-info">

                        <h3>
                            📦 ${item.name || item.productName || "Item"}
                        </h3>

                        <p>
                            Product ID:
                            ${item.productId || item.id || "-"}
                        </p>

                    </div>

                    <div class="order-right">

                        <strong>
                            Stock:
                            ${item.quantity ?? item.stock ?? 0}
                        </strong>

                    </div>

                </div>

            `).join("");


    } catch (error) {

        console.error(
            "Inventory Error:",
            error
        );

        container.innerHTML = `
            <div class="error-message">
                Unable to load inventory.
            </div>
        `;

    }

}


// ========================================
// LOAD ALL ORDERS
// ========================================

async function loadOrders() {

    const container =
        document.getElementById("ordersContainer");

    try {

        const token =
            getToken();

        const response =
            await fetch("/api/orders", {

                method: "GET",

                headers: {
                    "Authorization":
                        `Bearer ${token}`
                }

            });


        if (handleUnauthorized(response)) {
            return;
        }


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Unable to load orders"
            );

        }


        const orders =
            data.orders || [];


        // Statistics

        document.getElementById("totalOrders")
            .textContent =
                orders.length;


        const pending =
            orders.filter(order =>
                order.status === "Pending" ||
                order.status === "Preparing"
            ).length;


        document.getElementById("pendingOrders")
            .textContent =
                pending;


        const revenue =
            orders.reduce(
                (sum, order) =>
                    sum +
                    Number(order.totalAmount || 0),
                0
            );


        document.getElementById("totalRevenue")
            .textContent =
                `₹${revenue}`;


        // No orders

        if (orders.length === 0) {

            container.innerHTML = `

                <div class="empty-state">

                    <div class="empty-icon">
                        🧾
                    </div>

                    <h3>
                        No orders yet
                    </h3>

                    <p>
                        Customer orders will appear here.
                    </p>

                </div>

            `;

            return;

        }


        // Display orders

        container.innerHTML =
            orders
                .slice()
                .reverse()
                .map(order =>
                    createAdminOrderCard(order)
                )
                .join("");


    } catch (error) {

        console.error(
            "Orders Error:",
            error
        );

        container.innerHTML = `
            <div class="error-message">
                ${error.message}
            </div>
        `;

    }

}


// ========================================
// ADMIN ORDER CARD
// ========================================

function createAdminOrderCard(order) {

    const items =
        order.items || [];


    const itemText =
        items.map(item =>
            `${item.name} × ${item.quantity}`
        ).join(", ");


    const status =
        order.status || "Pending";


    return `

        <div class="order-card">

            <div class="order-info">

                <h3>
                    Order #${order.id}
                </h3>

                <p>
                    ${itemText}
                </p>

                <small>
                    Customer:
                    ${order.userEmail || "Unknown"}
                </small>

            </div>


            <div class="order-right">

                <strong>
                    ₹${order.totalAmount || 0}
                </strong>

                <span class="status ${getStatusClass(status)}">
                    ${status}
                </span>

                <select
                    onchange="updateOrderStatus(${order.id}, this.value)"
                >

                    <option
                        value="Pending"
                        ${status === "Pending" ? "selected" : ""}
                    >
                        Pending
                    </option>

                    <option
                        value="Preparing"
                        ${status === "Preparing" ? "selected" : ""}
                    >
                        Preparing
                    </option>

                    <option
                        value="Ready"
                        ${status === "Ready" ? "selected" : ""}
                    >
                        Ready
                    </option>

                    <option
                        value="Completed"
                        ${status === "Completed" ? "selected" : ""}
                    >
                        Completed
                    </option>

                    <option
                        value="Cancelled"
                        ${status === "Cancelled" ? "selected" : ""}
                    >
                        Cancelled
                    </option>

                </select>

            </div>

        </div>

    `;

}


// ========================================
// UPDATE ORDER STATUS
// ========================================

async function updateOrderStatus(orderId, status) {

    try {

        const token =
            getToken();


        const response =
            await fetch(
                `/api/orders/${orderId}/status`,
                {

                    method: "PUT",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`

                    },

                    body: JSON.stringify({
                        status: status
                    })

                }
            );


        if (handleUnauthorized(response)) {
            return;
        }


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Unable to update order"
            );

        }


        alert(
            "Order status updated successfully."
        );


        await loadOrders();


    } catch (error) {

        console.error(
            "Status Update Error:",
            error
        );

        alert(error.message);

    }

}


// ========================================
// LOAD USERS
// ========================================

async function loadUsers() {

    const container =
        document.getElementById("usersContainer");

    try {

        const token =
            getToken();


        const response =
            await fetch("/api/users", {

                method: "GET",

                headers: {
                    "Authorization":
                        `Bearer ${token}`
                }

            });


        if (handleUnauthorized(response)) {
            return;
        }


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Unable to load users"
            );

        }


        const users =
            data.users || [];


        document.getElementById("totalUsers")
            .textContent =
                users.length;


        if (users.length === 0) {

            container.innerHTML = `
                <div class="empty-state">
                    No registered users.
                </div>
            `;

            return;

        }


        container.innerHTML =
            users.map(user => `

                <div class="order-card">

                    <div class="order-info">

                        <h3>
                            👤 ${user.name}
                        </h3>

                        <p>
                            ${user.email}
                        </p>

                    </div>

                    <div class="order-right">

                        <strong>
                            ID: ${user.id}
                        </strong>

                        <span class="status">
                            ${user.role}
                        </span>

                    </div>

                </div>

            `).join("");


    } catch (error) {

        console.error(
            "Users Error:",
            error
        );

        container.innerHTML = `
            <div class="error-message">
                ${error.message}
            </div>
        `;

    }

}


// ========================================
// STATUS CLASS
// ========================================

function getStatusClass(status) {

    return String(status || "")
        .toLowerCase()
        .replace(/\s+/g, "-");

}