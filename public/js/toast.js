// ========================================
// SMART COFFEE TOAST NOTIFICATIONS
// ========================================

function showToast(message, type = "success") {

    // Remove existing toast
    const oldToast = document.querySelector(".coffee-toast");

    if (oldToast) {
        oldToast.remove();
    }

    const toast = document.createElement("div");

    toast.className = `coffee-toast ${type}`;

    let icon = "☕";

    if (type === "error") {
        icon = "❌";
    } else if (type === "warning") {
        icon = "⚠️";
    } else if (type === "info") {
        icon = "ℹ️";
    }

    toast.innerHTML = `
        <div class="toast-icon">
            ${icon}
        </div>

        <div class="toast-content">
            <strong>Smart Coffee</strong>
            <span>${message}</span>
        </div>

        <button class="toast-close" onclick="this.parentElement.remove()">
            ×
        </button>
    `;

    document.body.appendChild(toast);

    // Show animation
    setTimeout(() => {
        toast.classList.add("show");
    }, 50);

    // Auto remove after 3 seconds
    setTimeout(() => {

        toast.classList.remove("show");

        setTimeout(() => {
            toast.remove();
        }, 400);

    }, 3000);
}