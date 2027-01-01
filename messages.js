
import { supabase } from "./supabase.js";

const messageStatus = document.getElementById("messageStatus");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const messagesList = document.getElementById("messagesList");
const logoutButton = document.getElementById("logoutButton");

function showStatus(text) {
  if (messageStatus) {
    messageStatus.textContent = text;
  }
}

async function initialiseMessaging() {
  showStatus("Checking your HeartLink account...");

  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    window.location.href = "index.html";
    return;
  }

  showStatus(
    "HeartLink messaging is being prepared. Secure connection and age-group checks must be completed before messaging is enabled."
  );

  if (messageForm) {
    messageForm.addEventListener("submit", (event) => {
      event.preventDefault();
      showStatus("Messaging is not enabled yet.");
    });
  }

  if (messageInput) {
    messageInput.disabled = true;
    messageInput.placeholder = "Messaging is not available yet";
  }

  if (messagesList) {
    messagesList.textContent =
      "Your secure conversations will appear here when messaging launches.";
  }
}

if (logoutButton) {
  logoutButton.addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      showStatus("Could not log out. Please try again.");
      return;
    }

    window.location.href = "index.html";
  });
}

initialiseMessaging();
