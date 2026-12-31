alejames1996
cl-founder
Repository navigation
Code
Issues
Pull requests
Agents
Actions
Projects
Wiki
Security and quality
1
 (1)
cl-founder/js
/auth.js
Go to file
t
T
alejames1996
alejames1996
Rename publicjs/js/auth.js to js/auth.js
395dabc
 · 
15 minutes ago
cl-founder/js
/auth.js

Code

Blame
213 lines (170 loc) · 5.43 KB
// CL FOUNDER - Account Registration and Login

let confirmationResult = null;
let recaptchaVerifier = null;

const getElement = (id) => document.getElementById(id);

function showAuthMessage(message, isError = false) {
  const element = getElement("authMessage");
  if (!element) return;

  element.textContent = message;
  element.style.color = isError ? "#dc2626" : "#16a36a";
}

function getAuthMethod() {
  return getElement("authMethod")?.value || "email";
}

function setupRecaptcha() {
  if (recaptchaVerifier) return;

  recaptchaVerifier = new firebase.auth.RecaptchaVerifier(
    "recaptcha-container",
    { size: "normal" }
  );

  recaptchaVerifier.render().catch((error) => {
    showAuthMessage(error.message, true);
  });
}

async function registerAccount() {
  const name = getElement("fullName")?.value.trim();
  const country = getElement("country")?.value.trim();
  const password = getElement("password")?.value;
  const method = getAuthMethod();

  if (!name || !country || !password) {
    showAuthMessage("Please complete all required fields.", true);
    return;
  }

  if (password.length < 6) {
    showAuthMessage("Password must contain at least 6 characters.", true);
    return;
  }

  try {
    if (method === "email") {
      const email = getElement("email")?.value.trim();

      if (!email) {
        showAuthMessage("Enter your email address.", true);
        return;
      }

      const result = await auth.createUserWithEmailAndPassword(
        email,
        password
      );

      await result.user.updateProfile({
        displayName: name
      });

      await result.user.sendEmailVerification();

      showAuthMessage(
        "Account created. Check your email and verify your address."
      );
    } else {
      const phone = getElement("phone")?.value.trim();

      if (!phone || !phone.startsWith("+")) {
        showAuthMessage(
          "Enter your full phone number with country code, e.g. +234...",
          true
        );
        return;
      }

      setupRecaptcha();

      showAuthMessage("Sending verification code...");

      confirmationResult = await auth.signInWithPhoneNumber(
        phone,
        recaptchaVerifier
      );

      getElement("otpGroup")?.classList.remove("hidden");

      showAuthMessage("Verification code sent to your phone.");
    }
  } catch (error) {
    showAuthMessage(error.message, true);
  }
}

async function verifyPhoneNumber() {
  const code = getElement("otpCode")?.value.trim();

  if (!confirmationResult || !code) {
    showAuthMessage("Enter the verification code.", true);
    return;
  }

  try {
    const result = await confirmationResult.confirm(code);

    await result.user.updateProfile({
      displayName: getElement("fullName")?.value.trim() || ""
    });

    await db.collection("users").doc(result.user.uid).set({
      name: result.user.displayName || "",
      country: getElement("country")?.value.trim() || "",
      phone: result.user.phoneNumber || "",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    showAuthMessage("Phone verified. Your account is ready.");
  } catch (error) {
    showAuthMessage(error.message, true);
  }
}

async function loginAccount() {
  const password = getElement("password")?.value;
  const method = getAuthMethod();

  try {
    if (method === "email") {
      const email = getElement("email")?.value.trim();

      if (!email || !password) {
        showAuthMessage("Enter your email and password.", true);
        return;
      }

      const result = await auth.signInWithEmailAndPassword(
        email,
        password
      );

      if (!result.user.emailVerified) {
        showAuthMessage("Please verify your email before continuing.", true);
        return;
      }

      showAuthMessage("Login successful.");
    } else {
      showAuthMessage(
        "Phone login requires a separate SMS verification flow. Please use email login for now.",
        true
      );
    }
  } catch (error) {
    showAuthMessage(error.message, true);
  }
}

async function resetPassword() {
  const email = getElement("email")?.value.trim();

  if (!email) {
    showAuthMessage("Enter your email address first.", true);
    return;
  }

  try {
    await auth.sendPasswordResetEmail(email);
    showAuthMessage("Password reset email sent.");
  } catch (error) {
    showAuthMessage(error.message, true);
  }
}

async function logoutAccount() {
  try {
    await auth.signOut();
    showAuthMessage("You have logged out.");
  } catch (error) {
    showAuthMessage(error.message, true);
  }
}

// Connect buttons to their functions
getElement("registerButton")?.addEventListener("click", registerAccount);
getElement("loginButton")?.addEventListener("click", loginAccount);
getElement("verifyPhoneButton")?.addEventListener("click", verifyPhoneNumber);
getElement("resetPasswordButton")?.addEventListener("click", resetPassword);
getElement("logoutButton")?.addEventListener("click", logoutAccount);

// Monitor login status
auth.onAuthStateChanged((user) => {
  const authSection = getElement("authSection");
  const dashboardSection = getElement("dashboardSection");

  if (user) {
    authSection?.classList.add("hidden");
    dashboardSection?.classList.remove("hidden");

    if (getElement("currentUser")) {
      getElement("currentUser").textContent =
        user.displayName || user.email || user.phoneNumber || "Member";
    }
  } else {
    authSection?.classList.remove("hidden");
    dashboardSection?.classList.add("hidden");
  }
});
async function resendVerificationEmail() {
  const user = auth.currentUser;

  if (!user) {
    showAuthMessage("Please log in first.", true);
    return;
  }

  try {
    await user.sendEmailVerification();
    showAuthMessage("Verification email sent again. Check your inbox and spam folder.");
  } catch (error) {
    showAuthMessage(error.message, true);
  }
}
