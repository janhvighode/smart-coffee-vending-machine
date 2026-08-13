// ========================================
// COFFEE MENU
// Smart Coffee Vending Machine
// ========================================

let products = [];
let cart = [];


// ========================================
// PAGE LOAD
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    // User must be logged in
    if (!requireLogin()) {
        return;
    }

    await loadProducts();

});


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

        products =
            data.products || [];

        displayProducts();

    } catch (error) {

        console.error(
            "Products Error:",
            error
        );

        container.innerHTML = `
            <div class="error-message">
                Unable to load coffee menu.
                Please try again.
            </div>
        `;

    }

}


// ========================================
// COFFEE IMAGE
// ========================================

function getCoffeeImage(name) {

    const images = {

        "Espresso":
            "images/espresso.jpg",

        "Cappuccino":
            "images/cappuccino.jpg",

        "Latte":
            "images/latte.jpg",

        "Americano":
            "images/americano.jpg",

        "Mocha":
            "images/mocha.jpg"

    };

    return images[name] || "images/espresso.jpg";

}


// ========================================
// DISPLAY PRODUCTS
// ========================================

function displayProducts() {

    const container =
        document.getElementById(
            "productsContainer"
        );


    if (products.length === 0) {

        container.innerHTML = `
            <div class="empty-state">

                <div class="empty-icon">
                    ☕
                </div>

                <h3>
                    No coffee available
                </h3>

                <p>
                    Please check again later.
                </p>

            </div>
        `;

        return;

    }


    container.innerHTML =
        products.map(product => {

            return `

                <div class="product-card">


                    <!-- COFFEE IMAGE -->

                    <div class="product-image-container">

                        <img
                            src="${getCoffeeImage(product.name)}"
                            alt="${product.name}"
                            class="coffee-image"
                            onerror="this.src='images/espresso.jpg'"
                        >

                    </div>


                    <!-- PRODUCT INFORMATION -->

                    <div class="product-info">

                        <h3>
                            ${product.name}
                        </h3>


                        <p>
                            ${product.description || ""}
                        </p>


                        <div class="product-bottom">

                            <strong class="product-price">
                                ₹${product.basePrice}
                            </strong>


                            <button
                                class="btn-primary"
                                onclick="addToCart(${product.id})"
                                ${product.available === false
                                    ? "disabled"
                                    : ""}
                            >

                                ${
                                    product.available === false
                                        ? "Unavailable"
                                        : "Add to Cart"
                                }

                            </button>

                        </div>

                    </div>

                </div>

            `;

        }).join("");

}


// ========================================
// ADD TO CART
// ========================================

function addToCart(productId) {

    const product =
        products.find(
            p => p.id === productId
        );


    if (!product) {
        return;
    }


    const existingItem =
        cart.find(
            item =>
                item.productId === productId
        );


    if (existingItem) {

        existingItem.quantity++;

        if (typeof showToast === "function") {

            showToast(
                `${product.name} quantity increased ☕`,
                "info"
            );

        }

    } else {

        cart.push({

            productId:
                product.id,

            name:
                product.name,

            price:
                Number(product.basePrice),

            quantity:
                1

        });


        if (typeof showToast === "function") {

            showToast(
                `${product.name} added to cart ☕`
            );

        }

    }


    updateCart();

}


// ========================================
// REMOVE FROM CART
// ========================================

function removeFromCart(productId) {

    const item =
        cart.find(
            item =>
                item.productId === productId
        );


    cart =
        cart.filter(
            item =>
                item.productId !== productId
        );


    updateCart();


    if (
        item &&
        typeof showToast === "function"
    ) {

        showToast(
            `${item.name} removed from cart`,
            "info"
        );

    }

}


// ========================================
// CHANGE QUANTITY
// ========================================

function changeQuantity(
    productId,
    change
) {

    const item =
        cart.find(
            item =>
                item.productId === productId
        );


    if (!item) {
        return;
    }


    item.quantity += change;


    if (item.quantity <= 0) {

        removeFromCart(productId);

        return;

    }


    updateCart();

}


// ========================================
// UPDATE CART
// ========================================

function updateCart() {

    const container =
        document.getElementById(
            "cartContainer"
        );


    const totalElement =
        document.getElementById(
            "cartTotal"
        );


    const orderButton =
        document.getElementById(
            "placeOrderButton"
        );


    // Empty cart

    if (cart.length === 0) {

        container.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">
                    ☕
                </div>

                <p>
                    Your cart is empty.
                </p>

            </div>

        `;


        totalElement.textContent =
            "₹0";


        orderButton.disabled =
            true;


        return;

    }


    // Display cart

    container.innerHTML =

        cart.map(item => {

            return `

                <div class="cart-item">


                    <div class="cart-item-info">

                        <strong>
                            ${item.name}
                        </strong>

                        <p>
                            ₹${item.price}
                            ×
                            ${item.quantity}
                        </p>

                    </div>


                    <!-- QUANTITY CONTROLS -->

                    <div class="quantity-controls">

                        <button
                            onclick="
                                changeQuantity(
                                    ${item.productId},
                                    -1
                                )
                            "
                        >
                            −
                        </button>


                        <span>
                            ${item.quantity}
                        </span>


                        <button
                            onclick="
                                changeQuantity(
                                    ${item.productId},
                                    1
                                )
                            "
                        >
                            +
                        </button>

                    </div>


                    <!-- REMOVE -->

                    <button
                        class="remove-btn"
                        onclick="
                            removeFromCart(
                                ${item.productId}
                            )
                        "
                    >
                        Remove
                    </button>


                </div>

            `;

        }).join("");


    // Calculate total

    const total =
        calculateTotal();


    totalElement.textContent =
        `₹${total}`;


    orderButton.disabled =
        false;

}


// ========================================
// CALCULATE TOTAL
// ========================================

function calculateTotal() {

    return cart.reduce(

        (total, item) => {

            return total +
                (
                    item.price *
                    item.quantity
                );

        },

        0

    );

}


// ========================================
// PLACE ORDER
// ========================================

async function placeOrder() {

    if (cart.length === 0) {

        if (typeof showToast === "function") {

            showToast(
                "Please add coffee to your cart.",
                "warning"
            );

        }

        return;

    }


    const token =
        getToken();


    if (!token) {

        window.location.href =
            "/login.html";

        return;

    }


    const paymentMethod =
        document.getElementById(
            "paymentMethod"
        ).value;


    const button =
        document.getElementById(
            "placeOrderButton"
        );


    const message =
        document.getElementById(
            "orderMessage"
        );


    const orderItems =

        cart.map(item => ({

            productId:
                item.productId,

            name:
                item.name,

            quantity:
                item.quantity,

            price:
                item.price

        }));


    const totalAmount =
        calculateTotal();


    button.disabled =
        true;


    button.textContent =
        "Placing Order...";


    message.innerHTML =
        "";


    try {

        const response =

            await fetch(
                "/api/orders",
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`

                    },

                    body:
                        JSON.stringify({

                            items:
                                orderItems,

                            totalAmount:
                                totalAmount,

                            paymentMethod:
                                paymentMethod

                        })

                }
            );


        if (
            handleUnauthorized(
                response
            )
        ) {

            return;

        }


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Unable to place order"
            );

        }


        // Success message

        message.innerHTML = `

            <div class="success-message">

                ${data.message}

                <br><br>

                Order #${data.order.id}
                placed successfully!

            </div>

        `;


        // Toast notification

        if (typeof showToast === "function") {

            showToast(
                `Order #${data.order.id} placed successfully! ☕`
            );

        }


        // Clear cart

        cart = [];

        updateCart();


        // Redirect to My Orders

        setTimeout(() => {

            window.location.href =
                "/my-orders.html";

        }, 1500);


    } catch (error) {

        console.error(
            "Place Order Error:",
            error
        );


        message.innerHTML = `

            <div class="error-message">

                ${error.message}

            </div>

        `;


        if (typeof showToast === "function") {

            showToast(
                error.message,
                "error"
            );

        }


        button.disabled =
            false;


        button.textContent =
            "Place Order";

    }

}