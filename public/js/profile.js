// ========================================
// USER PROFILE
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    // User must be logged in
    if (!requireLogin()) {
        return;
    }

    loadProfile();

});


// ========================================
// LOAD PROFILE
// ========================================

function loadProfile() {

    const user = getCurrentUser();

    if (!user) {
        return;
    }


    // Main profile information

    document.getElementById("profileName")
        .textContent = user.name || "User";


    document.getElementById("profileEmail")
        .textContent = user.email || "-";


    // Details

    document.getElementById("detailName")
        .textContent = user.name || "-";


    document.getElementById("detailEmail")
        .textContent = user.email || "-";


    document.getElementById("detailRole")
        .textContent =
            user.role === "admin"
                ? "Administrator"
                : "User";


    document.getElementById("detailId")
        .textContent = user.id || "-";

}