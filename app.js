import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", () => {

    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");

    const registerMessage =
        document.getElementById("registerMessage");

    const loginMessage =
        document.getElementById("loginMessage");

    const memberArea =
        document.getElementById("memberArea");

    const memberWelcome =
        document.getElementById("memberWelcome");

    const memberDetails =
        document.getElementById("memberDetails");

    const logoutBtn =
        document.getElementById("logoutBtn");

    const menuToggle =
        document.getElementById("menuToggle");

    const nav = document.getElementById("nav");

    // MENU
    if (menuToggle && nav) {
        menuToggle.addEventListener("click", () => {
            nav.classList.toggle("active");
        });
    }

    // FOOTER YEAR
    document.getElementById("year").textContent =
        new Date().getFullYear();

    // MEMBER REGISTRATION
    registerForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        registerMessage.textContent = "Creating your account...";
        registerMessage.style.color = "blue";

        const form = new FormData(registerForm);

        const fullName = form.get("full_name").trim();
        const email = form.get("email").trim();
        const country = form.get("country").trim();
        const phone = form.get("phone").trim();
        const password = form.get("password");

        try {

            const { data, error } =
                await supabase.auth.signUp({

                    email,
                    password,

                    options: {
                        data: {
                            full_name: fullName,
                            country,
                            phone
                        }
                    }

                });

            if (error) throw error;

            if (data.session) {

                registerMessage.textContent =
                    "Account created successfully! You can now log in.";

            } else {

                registerMessage.textContent =
                    "Account created! Please check your email and verify your address before logging in.";

            }

            registerMessage.style.color = "green";

            registerForm.reset();

        } catch (error) {

            registerMessage.textContent =
                error.message;

            registerMessage.style.color = "red";

        }

    });

    // MEMBER LOGIN
    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        loginMessage.textContent = "Signing in...";
        loginMessage.style.color = "blue";

        const form = new FormData(loginForm);

        const email = form.get("email").trim();
        const password = form.get("password");

        try {

            const { data, error } =
                await supabase.auth.signInWithPassword({

                    email,
                    password

                });

            if (error) throw error;

            memberWelcome.textContent =
                "Welcome, " +
                (data.user.user_metadata.full_name || email);

            const { data: application, error: applicationError } =
    await supabase
        .from("applications")
        .select("application_ref, status, created_at")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

if (applicationError) {
    memberDetails.textContent =
        "Unable to load your application status. Please try again.";
} else if (application) {
    memberDetails.textContent =
        "Application Reference: " + (application.application_ref || "Pending") +
        "\nApplication Status: " + application.status;
} else {
    memberDetails.textContent =
        "You have not submitted a membership application yet.";
}

            memberArea.classList.remove("hidden");

            memberArea.scrollIntoView({
                behavior: "smooth"
            });

            loginMessage.textContent = "";

            loginForm.reset();

        } catch (error) {

            loginMessage.textContent =
                error.message;

            loginMessage.style.color = "red";

        }

    });

    // LOGOUT
    logoutBtn.addEventListener("click", async () => {

        const { error } = await supabase.auth.signOut();

        if (error) {
            alert(error.message);
            return;
        }

        memberArea.classList.add("hidden");

        alert("You have logged out successfully.");

    });

});
