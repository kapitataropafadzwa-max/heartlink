
import { supabase } from "./supabase.js";

const reportForm = document.getElementById("reportForm");
const reportMessage = document.getElementById("reportMessage");
const submitButton = document.getElementById("submitReport");

let currentUser = null;

function showMessage(message, isError = false) {
  reportMessage.textContent = message;
  reportMessage.style.color = isError ? "#d93025" : "#7547E8";
}

async function checkSession() {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return false;
    }

    currentUser = data.user;
    return true;

  } catch (error) {
    console.error("Authentication error:", error);
    showMessage("Unable to verify your account.", true);
    return false;
  }
}

reportForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    showMessage("Please log in before submitting a report.", true);
    return;
  }

  const reportType = document.getElementById("reportType").value;
  const reportedUsername = document
    .getElementById("reportedUsername")
    .value.trim();

  const reportDetails = document
    .getElementById("reportDetails")
    .value.trim();

  if (!reportType || !reportDetails) {
    showMessage("Please complete all required fields.", true);
    return;
  }

  if (reportDetails.length < 10) {
    showMessage("Please provide a little more detail.", true);
    return;
  }

  submitButton.disabled = true;

  showMessage(
    "Report submission will be enabled after secure backend configuration."
  );

  submitButton.disabled = false;
});

checkSession();
