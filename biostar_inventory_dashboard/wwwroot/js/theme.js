document.addEventListener("DOMContentLoaded", function () {

    const root = document.documentElement;
    const toggleBtn = document.getElementById("themeToggleBtn");
    const toggleIcon = document.getElementById("themeToggleIcon");

    if (!toggleBtn || !toggleIcon)
        return;

    function applyTheme(theme) {

        root.setAttribute("data-bs-theme", theme);

        const isDark = theme === "dark";

        toggleIcon.className = isDark
            ? "bi bi-sun"
            : "bi bi-moon-stars";

        const label = isDark
            ? "Switch to Light Mode"
            : "Switch to Dark Mode";

        toggleBtn.title = label;
        toggleBtn.setAttribute("aria-label", label);

        try {
            localStorage.setItem("biostar-theme", theme);
        } catch (e) {
            // Theme switching still works without storage.
        }
    }

    applyTheme(
        root.getAttribute("data-bs-theme") === "dark"
            ? "dark"
            : "light"
    );

    toggleBtn.addEventListener("click", function () {

        const currentTheme =
            root.getAttribute("data-bs-theme");

        applyTheme(
            currentTheme === "dark" ? "light" : "dark"
        );
    });

});