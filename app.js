import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", () => {

    // PAGE ELEMENTS

    const loginForm = document.getElementById("loginForm");
    const loginMessage = document.getElementById("loginMessage");

    const memberArea = document.getElementById("memberArea");
    const memberWelcome = document.getElementById("memberWelcome");
    const memberDetails = document.getElementById("memberDetails");

    const logoutBtn = document.getElementById("logoutBtn");

    const adminArea = document.getElementById("adminArea");
    const adminMessage = document.getElementById("adminMessage");

    const loadPaymentRequests =
        document.getElementById("loadPaymentRequests");

    const paymentRequestsList =
        document.getElementById("paymentRequestsList");

    const adminPaymentForm =
        document.getElementById("adminPaymentForm");

    const selectedRequestId =
        document.getElementById("selectedRequestId");

    const savePaymentInstructions =
        document.getElementById("savePaymentInstructions");

    const adminInstructions =
        document.getElementById("adminInstructions");

    // MENU

    const menuToggle = document.getElementById("menuToggle");
    const nav = document.getElementById("nav");

    if (menuToggle && nav) {
        menuToggle.addEventListener("click", () => {
            nav.classList.toggle("active");
        });
    }

    // FOOTER YEAR

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    // MEMBERSHIP APPLICATION

    const applicationForm =
        document.getElementById("applicationForm");

    const applicationMessage =
        document.getElementById("applicationMessage");

    if (applicationForm) {

        applicationForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            applicationMessage.textContent =
                "Submitting your application...";

            applicationMessage.style.color = "blue";

            try {

                const { data: userData, error: userError } =
                    await supabase.auth.getUser();

                if (userError) throw userError;

                const user = userData.user;

                if (!user) {
                    throw new Error(
                        "Please log in before submitting your application."
                    );
                }

                const form = new FormData(applicationForm);

                const fullName = form.get("full_name").trim();
                const email = form.get("email").trim();
                const country = form.get("country").trim();
                const phone = form.get("phone").trim();

                if (email.toLowerCase() !== user.email.toLowerCase()) {
                    throw new Error(
                        "Please use the email address connected to your SIFC account."
                    );
                }

                const applicationRef = "SIFC-" + Date.now();

                const { error } = await supabase
                    .from("applications")
                    .insert({
                        user_id: user.id,
                        full_name: fullName,
                        email: email,
                        country: country,
                        phone: phone,
                        application_ref: applicationRef,
                        status: "pending"
                    });

                if (error) throw error;

                applicationMessage.textContent =
                    "Application submitted successfully! Reference: " +
                    applicationRef;

                applicationMessage.style.color = "green";

                applicationForm.reset();

            } catch (error) {

                applicationMessage.textContent = error.message;
                applicationMessage.style.color = "red";

            }

        });

    }

    // MEMBER LOGIN

    if (loginForm) {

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

                // LOAD APPLICATION STATUS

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
                        "Unable to load your application status.";

                } else if (application) {

                    memberDetails.textContent =
                        "Application Reference: " +
                        (application.application_ref || "Pending") +
                        "\nApplication Status: " +
                        application.status;

                } else {

                    memberDetails.textContent =
                        "You have not submitted a membership application yet.";

                }

                // CHECK ADMIN ACCESS

const { data: userData, error: userError } =
    await supabase.auth.getUser();

if (userError || !userData.user) {

    alert("Login session not found.");

} else {

    const userId = userData.user.id;

    const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_sifc_admin");

    alert(
        "Logged-in User ID: " + userId +
        "\nAdmin Check: " + String(isAdmin) +
        "\nError: " + (adminError ? adminError.message : "None")
    );

    if (!adminError && isAdmin === true && adminArea) {
        adminArea.classList.remove("hidden");
    }
}

                // LOAD MEMBER PAYMENT INSTRUCTIONS

                const paymentInstructions =
                    document.getElementById("paymentInstructions");

                if (paymentInstructions) {

                    paymentInstructions.textContent =
                        "Checking payment instructions...";

                    const { data: paymentRequest, error: paymentError } =
                        await supabase
                            .from("payment_requests")
                            .select(
                                "payment_instructions, status, amount, currency"
                            )
                            .eq("user_id", data.user.id)
                            .order("created_at", { ascending: false })
                            .limit(1)
                            .maybeSingle();

                    if (paymentError) {

                        paymentInstructions.textContent =
                            "Unable to load payment instructions.";

                    } else if (
                        paymentRequest &&
                        paymentRequest.payment_instructions
                    ) {

                        paymentInstructions.textContent =
                            "Payment Amount: " +
                            paymentRequest.currency + " " +
                            paymentRequest.amount +
                            "\nStatus: " +
                            paymentRequest.status +
                            "\n\nBank Transfer Instructions:\n" +
                            paymentRequest.payment_instructions;

                    } else {

                        paymentInstructions.textContent =
                            "Your payment instructions are not available yet. Please wait for the administrator.";

                    }

                }

                // SHOW MEMBER DASHBOARD

                memberArea.classList.remove("hidden");

                memberArea.scrollIntoView({
                    behavior: "smooth"
                });

                loginMessage.textContent = "";

                loginForm.reset();

            } catch (error) {

                loginMessage.textContent = error.message;
                loginMessage.style.color = "red";

            }

        });

    }

    // MEMBER PAYMENT DETAILS REQUEST

    const requestPaymentBtn =
        document.getElementById("requestPaymentBtn");

    const paymentRequestMessage =
        document.getElementById("paymentRequestMessage");

    if (requestPaymentBtn) {

        requestPaymentBtn.addEventListener("click", async () => {

            paymentRequestMessage.textContent =
                "Submitting your payment request...";

            paymentRequestMessage.style.color = "blue";

            requestPaymentBtn.disabled = true;

            try {

                const { data: userData, error: userError } =
                    await supabase.auth.getUser();

                if (userError) throw userError;

                const user = userData.user;

                if (!user) {
                    throw new Error("Please log in first.");
                }

                const { data: application, error: appError } =
                    await supabase
                        .from("applications")
                        .select("full_name, email")
                        .eq("user_id", user.id)
                        .order("created_at", { ascending: false })
                        .limit(1)
                        .maybeSingle();

                if (appError) throw appError;

                if (!application) {
                    throw new Error(
                        "Please submit your membership application first."
                    );
                }

                const { error } = await supabase
                    .from("payment_requests")
                    .insert({
                        user_id: user.id,
                        full_name: application.full_name,
                        email: user.email,
                        amount: 200,
                        currency: "USD",
                        status: "requested"
                    });

                if (error) throw error;

                paymentRequestMessage.textContent =
                    "Your payment details request was submitted successfully. Please wait for the administrator.";

                paymentRequestMessage.style.color = "green";

            } catch (error) {

                paymentRequestMessage.textContent = error.message;
                paymentRequestMessage.style.color = "red";

            } finally {

                requestPaymentBtn.disabled = false;

            }

        });

    }

    // ADMIN: LOAD PAYMENT REQUESTS

    if (loadPaymentRequests) {

        loadPaymentRequests.addEventListener("click", async () => {

            adminMessage.textContent = "Loading payment requests...";

            try {

                const { data: requests, error } = await supabase
                    .from("payment_requests")
                    .select("*")
                    .order("created_at", { ascending: false });

                if (error) throw error;

                paymentRequestsList.replaceChildren();

                if (!requests || requests.length === 0) {

                    adminMessage.textContent =
                        "No payment requests found.";

                    return;

                }

                adminMessage.textContent =
                    requests.length + " payment request(s) found.";

                requests.forEach((request) => {

                    const item = document.createElement("div");
                    const details = document.createElement("p");
                    const button = document.createElement("button");

                    details.textContent =
                        "Name: " + request.full_name +
                        " | Email: " + request.email +
                        " | Amount: " + request.currency +
                        " " + request.amount +
                        " | Status: " + request.status;

                    button.textContent = "Respond to Request";
                    button.className = "button";

                    button.addEventListener("click", () => {

                        selectedRequestId.value = request.id;

                        adminInstructions.value =
                            request.payment_instructions || "";

                        adminPaymentForm.classList.remove("hidden");

                        adminPaymentForm.scrollIntoView({
                            behavior: "smooth"
                        });

                    });

                    item.appendChild(details);
                    item.appendChild(button);

                    paymentRequestsList.appendChild(item);

                });

            } catch (error) {

                adminMessage.textContent = error.message;
                adminMessage.style.color = "red";

            }

        });

    }

    // ADMIN: SEND PAYMENT INSTRUCTIONS

    if (savePaymentInstructions) {

        savePaymentInstructions.addEventListener("click", async () => {

            const requestId = selectedRequestId.value;
            const instructions = adminInstructions.value.trim();

            if (!requestId) {

                adminMessage.textContent =
                    "Please select a payment request.";

                return;

            }

            if (!instructions) {

                adminMessage.textContent =
                    "Please enter payment instructions.";

                return;

            }

            savePaymentInstructions.disabled = true;

            adminMessage.textContent = "Sending instructions...";

            try {

                const { error } = await supabase
                    .from("payment_requests")
                    .update({
                        payment_instructions: instructions,
                        status: "instructions_sent"
                    })
                    .eq("id", requestId);

                if (error) throw error;

                adminMessage.textContent =
                    "Payment instructions successfully sent to the member.";

                adminMessage.style.color = "green";

                adminPaymentForm.classList.add("hidden");

                adminInstructions.value = "";
                selectedRequestId.value = "";

                loadPaymentRequests.click();

            } catch (error) {

                adminMessage.textContent = error.message;
                adminMessage.style.color = "red";

            } finally {

                savePaymentInstructions.disabled = false;

            }

        });

    }

    // LOGOUT

    if (logoutBtn) {

        logoutBtn.addEventListener("click", async () => {

            const { error } = await supabase.auth.signOut();

            if (error) {
                alert(error.message);
                return;
            }

            if (memberArea) {
                memberArea.classList.add("hidden");
            }

            if (adminArea) {
                adminArea.classList.add("hidden");
            }

            alert("You have logged out successfully.");

        });

    }
// SIFC MEMBER PAYMENT SUBMISSION
const paymentSubmissionForm = document.getElementById("paymentSubmissionForm");

if (paymentSubmissionForm) {
    paymentSubmissionForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const message = document.getElementById("paymentSubmissionMessage");
        const reference = document.getElementById("transactionReference").value.trim();
        const receipt = document.getElementById("paymentReceipt").files[0];

        if (!reference || !receipt) {
            message.textContent = "Please enter your transaction reference and upload your receipt.";
            return;
        }

        if (receipt.size > 5 * 1024 * 1024) {
            message.textContent = "Your receipt must be smaller than 5 MB.";
            return;
        }

        message.textContent = "Submitting your payment...";

        try {
            const { data: userData, error: userError } =
                await supabase.auth.getUser();

            if (userError || !userData.user) {
                throw new Error("Please log in again.");
            }

            const user = userData.user;

            const { data: request, error: requestError } = await supabase
                .from("payment_requests")
                .select("amount, currency, status")
                .eq("user_id", user.id)
                .eq("status", "instructions_sent")
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle();

            if (requestError) throw requestError;
            if (!request) {
                throw new Error("Please request and receive payment instructions first.");
            }

            const { data: application, error: applicationError } = await supabase
                .from("applications")
                .select("id")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle();

            if (applicationError) throw applicationError;
            if (!application) {
                throw new Error("Your membership application could not be found.");
            }

            const safeName = receipt.name.replace(/[^a-zA-Z0-9._-]/g, "_");
            const receiptPath = `${user.id}/${Date.now()}_${safeName}`;

            const { error: uploadError } = await supabase.storage
                .from("payment-receipts")
                .upload(receiptPath, receipt);

            if (uploadError) throw uploadError;

            const { error: paymentError } = await supabase
                .from("payments")
                .insert({
                    application_id: application.id,
                    user_id: user.id,
                    amount: request.amount,
                    currency: request.currency,
                    method: "bank_transfer",
                    transaction_reference: reference,
                    receipt_path: receiptPath,
                    status: "pending"
                });

            if (paymentError) throw paymentError;

            message.textContent =
                "Payment submitted successfully! It is awaiting administrator verification.";

            paymentSubmissionForm.reset();

        } catch (error) {
            message.textContent = "Submission failed: " + error.message;
        }
    });
            }
});
