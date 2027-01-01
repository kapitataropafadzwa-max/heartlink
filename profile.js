
import { supabase } from "./supabase.js";

const profileForm = document.getElementById("profileForm");
const displayName = document.getElementById("displayName");
const profileMessage = document.getElementById("profileMessage");
const saveButton = document.getElementById("saveProfile");
const logoutButton = document.getElementById("logoutButton");

let currentUser = null;

function showMessage(message, isError = false) {
  profileMessage.textContent = message;
  profileMessage.style.color = isError ? "#d93025" : "#218838";
}

async function loadProfile() {
  showMessage("Loading your profile...");

  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    window.location.href = "index.html";
    return;
  }

  currentUser = userData.user;

  const { data, error } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", currentUser.id)
    .maybeSingle();

  if (error) {
    showMessage("Could not load your profile: " + error.message, true);
    return;
  }

  if (data) {
    displayName.value = data.display_name || "";
  }

  showMessage("Your profile is ready.");
}

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    showMessage("Please log in again.", true);
    return;
  }

  const name = displayName.value.trim();

  if (!name) {
    showMessage("Please enter your display name.", true);
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";

  const { data, error } = await supabase
    .from("profiles")
    .update({
      display_name: name
    })
    .eq("id", currentUser.id)
    .select("display_name")
    .maybeSingle();

  saveButton.disabled = false;
  saveButton.textContent = "Save Profile";

  if (error) {
    showMessage("Profile could not be saved: " + error.message, true);
    return;
  }

  if (!data) {
    showMessage(
      "No profile was updated. Please check your database permissions.",
      true
    );
    return;
  }

  showMessage("Your display name has been updated!");
});

logoutButton.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    showMessage("Logout failed: " + error.message, true);
    return;
  }

  window.location.href = "index.html";
});

loadProfile();
