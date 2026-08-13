// ========================================
// AUTHENTICATION
// Smart Coffee Vending Machine
// ========================================

const API_BASE = "/api";

// ========================================
// SAVE LOGIN SESSION
// ========================================

function saveSession(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
}


// ========================================
// GET CURRENT USER
// ========================================

function getCurrentUser() {
    const user = localStorage.getItem("user");

    if (!user) {
        return null;
    }

    try {
        return JSON.parse(user);
    } catch (error) {
        return null;
    }
}


// ========================================
// GET TOKEN
// ========================================

function getToken() {
    return localStorage.getItem("token");
}


// ========================================
// REGISTER
// ========================================

async function registerUser(name, email, password) {

    try {

        const response = await fetch(`${API_BASE}/auth/register`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name,
                email: email,
                password: password
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Registration failed");
        }

        return data;

    } catch (error) {

        console.error("Registration Error:", error);

        throw error;

    }
}


// ========================================
// LOGIN
// ========================================

async function loginUser(email, password) {

    try {

        const response = await fetch(`${API_BASE}/auth/login`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                password: password
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        // Save token + user information
        saveSession(data);

        return data;

    } catch (error) {

        console.error("Login Error:", error);

        throw error;

    }
}


// ========================================
// LOGOUT
// ========================================

function logoutUser() {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    showToast("☕ Logged out successfully!");


    setTimeout(() => {
        window.location.href = "/login.html";
    }, 700);
}


// ========================================
// CHECK LOGIN
// ========================================

function requireLogin() {

    const token = getToken();
    const user = getCurrentUser();

    if (!token || !user) {

        window.location.href = "/login.html";

        return false;
    }

    return true;
}


// ========================================
// CHECK ADMIN
// ========================================

function requireAdmin() {

    const token = getToken();
    const user = getCurrentUser();

    if (!token || !user) {

        window.location.href = "/login.html";

        return false;
    }

    if (user.role !== "admin") {

        alert("Admin access required.");

        window.location.href = "/user-dashboard.html";

        return false;
    }

    return true;
}


// ========================================
// REDIRECT AFTER LOGIN
// ========================================

function redirectAfterLogin() {

    const user = getCurrentUser();

    if (!user) {
        window.location.href = "/login.html";
        return;
    }

    if (user.role === "admin") {

        window.location.href = "/admin-dashboard.html";

    } else {

        window.location.href = "/user-dashboard.html";

    }
}


// ========================================
// AUTO LOGOUT WHEN TOKEN EXPIRES
// ========================================

function handleUnauthorized(response) {

    if (response.status === 401 || response.status === 403) {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "/login.html";

        return true;
    }

    return false;
}