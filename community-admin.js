
import { supabase } from "./supabase.js";

const message = document.getElementById("communityMessage");
const list = document.getElementById("communityList");
const search = document.getElementById("communitySearch");
const logout = document.getElementById("adminLogout");

let profiles = [];

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? "#d93025" : "#777187";
}

async function initialize() {
  showMessage("Verifying administrator access...");

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    window.location.replace("index.html");
    return;
  }

  const { data: isAdmin, error: adminError } =
    await supabase.rpc("heartlink_is_admin");

  if (adminError || isAdmin !== true) {
    showMessage("Access denied. Administrators only.", true);
    return;
  }

  await loadProfiles();
}

async function loadProfiles() {
  showMessage("Loading community profiles...");

  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, age_band, community_visible")
    .order("username");

  if (error) {
    showMessage("Unable to load profiles: " + error.message, true);
    return;
  }

  profiles = data || [];
  renderProfiles(profiles);
}

function renderProfiles(items) {
  list.replaceChildren();

  if (!items.length) {
    showMessage("No matching profiles found.");
    return;
  }

  items.forEach(profile => {
    const card = document.createElement("article");
    card.className = "community-card";

    const name = document.createElement("h3");
    name.textContent = profile.display_name || profile.username || "Member";

    const username = document.createElement("p");
    username.textContent = "Username: " + (profile.username || "Not provided");

    const bio = document.createElement("p");
    bio.textContent = profile.bio || "No biography provided.";

    const status = document.createElement("p");
    status.className = "community-status";
    status.textContent = profile.community_visible
      ? "Visibility: Public within eligible community"
      : "Visibility: Hidden";

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = profile.community_visible
      ? "Hide profile"
      : "Make profile visible";

    button.addEventListener("click", async () => {
      button.disabled = true;

      const nextVisibility = !profile.community_visible;

      const { data, error } = await supabase.rpc(
        "heartlink_set_community_visibility",
        {
          target_profile_id: profile.id,
          new_visibility: nextVisibility
        }
      );

      button.disabled = false;

      if (error || data !== true) {
        showMessage(
          error?.message || "Visibility update failed.",
          true
        );
        return;
      }

      profile.community_visible = nextVisibility;
      renderProfiles(items);
      showMessage("Community visibility updated.");
    });

    card.append(name, username, bio, status, button);
    list.appendChild(card);
  });

  showMessage(`${items.length} profile(s) displayed.`);
}

search.addEventListener("input", () => {
  const query = search.value.trim().toLowerCase();

  const filtered = profiles.filter(profile =>
    (profile.username || "").toLowerCase().includes(query) ||
    (profile.display_name || "").toLowerCase().includes(query)
  );

  renderProfiles(filtered);
});

logout.addEventListener("click", async () => {
  await supabase.auth.signOut();
  window.location.replace("index.html");
});

initialize().catch(error => {
  console.error(error);
  showMessage("Unable to load community management.", true);
});
