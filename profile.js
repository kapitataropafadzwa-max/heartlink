
import { supabase } from "./supabase.js";

const profileForm = document.getElementById("profileForm");

const username = document.getElementById("username");
const displayName = document.getElementById("displayName");
const bio = document.getElementById("bio");
const locationInput = document.getElementById("location");
const interests = document.getElementById("interests");
const communityVisible = document.getElementById("communityVisible");

const profileMessage = document.getElementById("profileMessage");
const saveButton = document.getElementById("saveProfile");
const logoutButton = document.getElementById("logoutButton");

const profileHeading = document.getElementById("profileHeading");
const profileInitial = document.getElementById("profileInitial");

let currentUser = null;

function showMessage(message, isError = false) {
  profileMessage.textContent = message;
  profileMessage.style.color = isError ? "#d93025" : "#218838";
}

function updateProfilePreview(name) {
  const cleanName = name.trim();

  profileHeading.textContent = cleanName || "Your Profile";
  profileInitial.textContent = cleanName
    ? cleanName.charAt(0).toUpperCase()
    : "H";
}

async function loadProfile() {
  showMessage("Loading your profile...");

  try {
    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      window.location.replace("index.html");
      return;
    }

    currentUser = userData.user;

    const { data, error } = await supabase
      .from("profiles")
      .select(`
        username,
        display_name,
        bio,
        location,
        interests,
        community_visible
      `)
      .eq("id", currentUser.id)
      .maybeSingle();

    if (error) {
      showMessage("Could not load your profile: " + error.message, true);
      return;
    }

    if (data) {
      username.value = data.username || "";
      displayName.value = data.display_name || "";
      bio.value = data.bio || "";
      locationInput.value = data.location || "";
      interests.value = data.interests || "";
      communityVisible.checked = data.community_visible === true;

      updateProfilePreview(data.display_name || "");
    }

    showMessage("Your profile is ready.");

  } catch (error) {
    console.error("Profile loading error:", error);
    showMessage("Something went wrong while loading your profile.", true);
  }
}

displayName.addEventListener("input", () => {
  updateProfilePreview(displayName.value);
});

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    showMessage("Please log in again.", true);
    return;
  }

  const profileData = {
    username: username.value.trim(),
    display_name: displayName.value.trim(),
    bio: bio.value.trim(),
    location: locationInput.value.trim(),
    interests: interests.value.trim(),
    community_visible: communityVisible.checked
  };

  if (!profileData.username || !profileData.display_name) {
    showMessage("Please enter your username and display name.", true);
    return;
  }

  if (!/^[a-zA-Z0-9_]{3,30}$/.test(profileData.username)) {
    showMessage(
      "Username must be 3–30 characters and use only letters, numbers or underscores.",
      true
    );
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";

  try {
    const { data, error } = await supabase
      .from("profiles")
      .update(profileData)
      .eq("id", currentUser.id)
      .select("username, display_name")
      .maybeSingle();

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

    updateProfilePreview(data.display_name);
    showMessage("Your HeartLink profile has been updated!");

  } catch (error) {
    console.error("Profile saving error:", error);
    showMessage("Something went wrong while saving your profile.", true);

  } finally {
    saveButton.disabled = false;
    saveButton.textContent = "Save Profile";
  }
});

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  const { error } = await supabase.auth.signOut();

  if (error) {
    logoutButton.disabled = false;
    showMessage("Logout failed: " + error.message, true);
    return;
  }

  window.location.replace("index.html");
});

loadProfile();
