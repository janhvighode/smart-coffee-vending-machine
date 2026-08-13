// ========================================
// MY ORDERS
// Smart Coffee Vending Machine
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    // User must be logged in
    if (!requireLogin()) {
        return;
    }

    await loadMyOrders();

});


// ========================================
// LOAD MY ORDERS
// ========================================

async function loadMyOrders() {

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


        // Token expired / invalid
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
        // NO ORDERS
        // ========================================

        if (orders.length === 0) {

            container.innerHTML = `

                <div class="empty-state">

                    <div class="empty-icon">
                        ☕
                    </div>

                    <h3>
                        No Orders Yet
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
        // DISPLAY ORDERS
        // ========================================

        container.innerHTML = orders
            .slice()
            .reverse()
            .map(order => createFullOrderCard(order))
            .join("");


    } catch (error) {

        console.error(
            "My Orders Error:",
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
// CREATE ORDER CARD
// ========================================

function createFullOrderCard(order) {

    const items = order.items || [];


    const itemsHTML = items
        .map(item => `

            <div class="order-item">

                <span>
                    ${item.name}
                    × ${item.quantity}
                </span>

                <span>
                    ₹${Number(item.price || 0) * Number(item.quantity || 0)}
                </span>

            </div>

        `)
        .join("");


    const date = order.createdAt
        ? new Date(order.createdAt).toLocaleString()
        : "N/A";


    const status = order.status || "Pending";


    return `

        <div class="order-card">

            <div class="order-info">

                <h3>
                    Order #${order.id}
                </h3>

                <small>
                    ${date}
                </small>

                <div class="order-items">

                    ${itemsHTML}

                </div>

                <p>
                    Payment:
                    ${order.paymentMethod || "N/A"}
                </p>

            </div>


            <div class="order-right">

                <strong>
                    ₹${order.totalAmount || 0}
                </strong>

                <span class="status ${getOrderStatusClass(status)}">
                    ${status}
                </span>

            </div>

        </div>

    `;

}


// ========================================
// STATUS CLASS
// ========================================

function getOrderStatusClass(status) {

    return String(status || "")
        .toLowerCase()
        .replace(/\s+/g, "-");

}