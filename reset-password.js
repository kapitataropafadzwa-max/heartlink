
import { supabase } from "./supabase.js";

const resetForm = document.getElementById("resetForm");
const newPassword = document.getElementById("newPassword");
const confirmPassword = document.getElementById("confirmPassword");
const resetButton = document.getElementById("resetButton");
const resetMessage = document.getElementById("resetMessage");

let recoveryReady = false;

async function checkRecoverySession() {
  resetMessage.textContent = "Verifying your reset link...";

  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session) {
    resetMessage.textContent =
      "This reset link is invalid or expired. Request a new one from HeartLink.";

    resetButton.disabled = true;
    return;
  }

  recoveryReady = true;
  resetMessage.textContent = "Reset link verified. You can choose a new password.";
}

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "PASSWORD_RECOVERY" && session) {
    recoveryReady = true;
    resetButton.disabled = false;
    resetMessage.textContent = "Reset link verified. Choose a new password.";
  }
});

resetForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!recoveryReady) {
    resetMessage.textContent =
      "Please open a valid password reset link from your email.";
    return;
  }

  const password = newPassword.value;
  const confirmation = confirmPassword.value;

  if (password.length < 8) {
    resetMessage.textContent =
      "Your password must contain at least 8 characters.";
    return;
  }

  if (password !== confirmation) {
    resetMessage.textContent =
      "The passwords do not match.";
    return;
  }

  resetButton.disabled = true;
  resetButton.textContent = "Updating...";

  try {
    const { error } = await supabase.auth.updateUser({
      password: password
    });

    if (error) throw error;

    resetMessage.textContent =
      "Your password has been updated successfully. Return to HeartLink and log in.";

    resetForm.reset();
    recoveryReady = false;

  } catch (error) {
    console.error("Password update error:", error);

    resetMessage.textContent =
      error.message || "Unable to update your password.";

  } finally {
    resetButton.disabled = !recoveryReady;
    resetButton.textContent = "Update Password";
  }
});

checkRecoverySession();
