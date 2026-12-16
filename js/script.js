
/* The Human Edge — Conference Registration
 * Form ID: f
 * Google Sheet tab: Submissions-02
 */

(() => {
    "use strict";

    const CONFIG = {
        SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxPnaaEXgXzJ6aWM42IOspTrw6lYPyhH3m-uvLxgalCVx6vb4qyNQn4XLCp7eNLS7r_1w/exec",
        // DEADLINE: "2026-12-15T23:59:59+05:30"
        DEADLINE: ""
    };

    const $ = (id) => document.getElementById(id);

    const form = $("f");
    if (!form) return;

    const submitButton = $("go");
    const message = $("msg");
    const honeypot = $("hp_field");

    const designation = $("designation");
    const designationOtherWrap = $("designationOtherWrap");
    const designationOther = $("designation_other");

    const papers = $("papers");
    const paperLinkWrap = $("paperLinkWrap");
    const paperLink = $("paper_link");
    const paperLinkError = $("paperLinkErr");

    const topicError = $("topicErr");
    const consentError = $("consentError");

    const privacyConsent = $("consentPrivacy");
    const termsConsent = $("consentTerms");

    const privacyCard = $("consentPrivacyCard");
    const termsCard = $("consentTermsCard");

    
    function showMessage(text, type = "error") {
        message.className = type === "success" ? "msg ok" : "msg no";

        message.setAttribute("role", type === "success" ? "status" : "alert");
        message.setAttribute("aria-live", "polite");

        if (type === "success") {
            message.innerHTML = `
                <div class="success-content">
                    <div class="success-icon">
                        &#10003;
                    </div>
                    <div class="success-text">
                        <h3>Registration Successful!</h3>
                        <p>${text}</p>
                    </div>
                </div>
            `;
        } else {
            message.textContent = text;
        }
    }


    function clearMessage() {
        message.className = "msg";
        message.textContent = "";
    }

    // Show/hide conditional form fields.
    function toggleConditionalFields() {
        const isOther = designation.value === "Other";

        designationOtherWrap.hidden = !isOther;
        designationOther.required = isOther;

        if (!isOther) {
            designationOther.value = "";
        }

        const submittingPaper = papers.value === "Yes";

        paperLinkWrap.hidden = !submittingPaper;
        paperLink.required = submittingPaper;

        if (!submittingPaper) {
            paperLink.value = "";
            paperLink.classList.remove("bad");
            paperLinkError.textContent = "";
        }
    }

    designation.addEventListener("change", toggleConditionalFields);
    papers.addEventListener("change", toggleConditionalFields);

    toggleConditionalFields();

    // Scroll reveal animation.
    const revealItems = document.querySelectorAll(".rv");

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealItems.forEach((item) => observer.observe(item));
    } else {
        revealItems.forEach((item) => item.classList.add("in"));
    }

    // Validation helpers.
    function validEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function validHttpUrl(value) {
        try {
            const url = new URL(value);
            return url.protocol === "http:" || url.protocol === "https:";
        } catch {
            return false;
        }
    }

    // Validate all required fields.
    function validate() {
        let valid = true;
        let firstInvalid = null;

        form.querySelectorAll("[required]").forEach((field) => {
            if (field.closest("[hidden]")) return;

            let invalid = !field.value.trim();

            if (!invalid && field.type === "email") {
                invalid = !validEmail(field.value.trim());
            }

            if (!invalid && field.type === "tel") {
                const digits = field.value.replace(/\D/g, "");
                invalid = digits.length < 10;
            }

            field.classList.toggle("bad", invalid);

            if (invalid) {
                valid = false;
                firstInvalid ||= field;
            }
        });

        // Ensure both breakout choices are different.
        const firstTopic = $("topic1").value;
        const secondTopic = $("topic2").value;

        const duplicateTopics = Boolean(
            firstTopic &&
            secondTopic &&
            firstTopic === secondTopic
        );

        topicError.textContent = duplicateTopics
            ? "Please choose a different second choice."
            : "";

        $("topic2").classList.toggle("bad", duplicateTopics);

        if (duplicateTopics) {
            valid = false;
            firstInvalid ||= $("topic2");
        }

        // Validate paper link if the participant is submitting a paper.
        if (papers.value === "Yes") {
            const badUrl = !validHttpUrl(paperLink.value.trim());

            paperLinkError.textContent = badUrl
                ? "Please enter a valid link beginning with https:// or http://."
                : "";

            paperLink.classList.toggle("bad", badUrl);

            if (badUrl) {
                valid = false;
                firstInvalid ||= paperLink;
            }
        }

        // Both consent checkboxes are mandatory.
        const privacyAccepted = privacyConsent.checked;
        const termsAccepted = termsConsent.checked;

        consentError.hidden = privacyAccepted && termsAccepted;

        privacyCard.classList.toggle(
            "has-error",
            !privacyAccepted
        );

        termsCard.classList.toggle(
            "has-error",
            !termsAccepted
        );

        if (!privacyAccepted || !termsAccepted) {
            valid = false;
            firstInvalid ||= !privacyAccepted
                ? privacyConsent
                : termsConsent;
        }

        if (firstInvalid) {
            firstInvalid.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            firstInvalid.focus({
                preventScroll: true
            });
        }

        return valid;
    }

    // Clear field errors while typing.
    form.addEventListener("input", (event) => {
        if (event.target.matches("input, select, textarea")) {
            event.target.classList.remove("bad");
        }

        clearMessage();
    });

    // Update consent validation immediately.
    [privacyConsent, termsConsent].forEach((checkbox) => {
        checkbox.addEventListener("change", () => {
            const accepted =
                privacyConsent.checked &&
                termsConsent.checked;

            consentError.hidden = accepted;

            privacyCard.classList.toggle(
                "has-error",
                !privacyConsent.checked
            );

            termsCard.classList.toggle(
                "has-error",
                !termsConsent.checked
            );
        });
    });

    // Collect all form values.
    function collectFormData() {
        const formData = new FormData(form);
        const data = {};

        for (const [key, value] of formData.entries()) {
            if (key !== "hp_field") {
                data[key] = typeof value === "string"
                    ? value.trim()
                    : value;
            }
        }

        // Save the actual designation.
        data.designation = designation.value === "Other"
            ? designationOther.value.trim()
            : designation.value;

        // Save consent as explicit boolean values.
        data.consent_privacy = privacyConsent.checked;
        data.consent_terms = termsConsent.checked;

        return data;
    }

    // Submit registration to Google Apps Script.
    async function submitRegistration(event) {
        event.preventDefault();

        clearMessage();

        // Honeypot spam protection.
        if (honeypot && honeypot.value.trim()) {
            return;
        }

        // Registration deadline check.
        if (Date.now() > new Date(CONFIG.DEADLINE).getTime()) {
            showMessage("Registration is now closed.");
            return;
        }

        // Validate form before submitting.
        if (!validate()) {
            showMessage(
                "Please correct the highlighted fields and try again."
            );
            return;
        }

        if (
            !CONFIG.SCRIPT_URL ||
            !CONFIG.SCRIPT_URL.endsWith("/exec")
        ) {
            showMessage(
                "The registration service URL is not configured correctly."
            );
            return;
        }

        submitButton.disabled = true;

        const originalButtonText = submitButton.textContent;

        submitButton.textContent = "Submitting…";

        try {
            const payload = collectFormData();

            const response = await fetch(CONFIG.SCRIPT_URL, {
                method: "POST",

                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },

                body: JSON.stringify(payload),

                redirect: "follow"
            });

            if (!response.ok) {
                throw new Error(
                    `Registration service returned HTTP ${response.status}.`
                );
            }

            const result = await response.json();

            if (!result || result.ok !== true) {
                throw new Error(
                    result?.error ||
                    "The registration could not be saved."
                );
            }

            // Successful registration.
            form.reset();

            toggleConditionalFields();

            consentError.hidden = true;

            privacyCard.classList.remove("has-error");
            termsCard.classList.remove("has-error");

            showMessage(
                result.ref
                    ? `Our team will contact you shortly to facilitate payment and confirm your registration.`
                    : "Thank you. Your registration has been received.",
                "success"
            );
            // showMessage(
            //     result.ref
            //         ? `Thank you for registering. Your reference number is ${result.ref}.`
            //         : "Thank you. Your registration has been received.",
            //     "success"
            // );

            message.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        } catch (error) {
            console.error(
                "Registration submission failed:",
                error
            );

            showMessage(
                error instanceof TypeError
                    ? "Could not connect to the registration service. Please try again. If this continues, check the Apps Script deployment and browser console."
                    : error.message
            );

        } finally {
            submitButton.disabled = false;

            submitButton.textContent =
                originalButtonText || "Register";
        }
    }

    // Attach submit handler.
    form.addEventListener("submit", submitRegistration);

})();
