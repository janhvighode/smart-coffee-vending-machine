// ========================================
// USER DASHBOARD
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    // User must be logged in
    if (!requireLogin()) {
        return;
    }

    const user = getCurrentUser();

    // Display user name
    document.getElementById("userName").textContent =
        user.name || "User";

    await loadUserOrders();

});


// ========================================
// LOAD USER ORDERS
// ========================================

async function loadUserOrders() {

    const container =
        document.getElementById("ordersContainer");

    try {

        const token = getToken();

        const response = await fetch(
            "/api/orders/my",
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );


        // Token expired
        if (handleUnauthorized(response)) {
            return;
        }


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.message || "Unable to load orders"
            );

        }


        const orders = data.orders || [];


        // ========================================
        // UPDATE STATISTICS
        // ========================================

        document.getElementById("totalOrders")
            .textContent = orders.length;


        const pendingOrders =
            orders.filter(
                order =>
                    order.status === "Pending" ||
                    order.status === "Preparing"
            ).length;


        document.getElementById("pendingOrders")
            .textContent = pendingOrders;


        const totalSpent =
            orders.reduce(
                (sum, order) =>
                    sum + Number(order.totalAmount || 0),
                0
            );


        document.getElementById("totalSpent")
            .textContent = `₹${totalSpent}`;


        // ========================================
        // NO ORDERS
        // ========================================

        if (orders.length === 0) {

            container.innerHTML = `

                <div class="empty-state">

                    <div class="empty-icon">
                        ☕
                    </div>

                    <h3>
                        No orders yet
                    </h3>

                    <p>
                        You haven't ordered any coffee yet.
                    </p>

                    <a
                        href="menu.html"
                        class="btn-primary"
                    >
                        Order Your First Coffee
                    </a>

                </div>

            `;

            return;
        }


        // ========================================
        // SHOW RECENT ORDERS
        // ========================================

        const recentOrders =
            orders
                .slice()
                .reverse()
                .slice(0, 5);


        container.innerHTML =
            recentOrders
                .map(order => createOrderCard(order))
                .join("");


    } catch (error) {

        console.error(
            "Dashboard Orders Error:",
            error
        );


        container.innerHTML = `

            <div class="error-message">

                Unable to load your orders.

            </div>

        `;

    }

}


// ========================================
// ORDER CARD
// ========================================

function createOrderCard(order) {

    const items =
        order.items || [];


    const itemText =
        items
            .map(item =>
                `${item.name} × ${item.quantity}`
            )
            .join(", ");


    const date =
        order.createdAt
            ? new Date(order.createdAt)
                .toLocaleString()
            : "N/A";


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
                    ${date}
                </small>

            </div>


            <div class="order-right">

                <strong>
                    ₹${order.totalAmount}
                </strong>

                <span class="status ${getStatusClass(order.status)}">
                    ${order.status}
                </span>

            </div>

        </div>

    `;

}


// ========================================
// STATUS CLASS
// ========================================

function getStatusClass(status) {

    return String(status || "")
        .toLowerCase()
        .replace(/\s+/g, "-");

}