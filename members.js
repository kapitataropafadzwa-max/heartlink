
import { supabase } from "./supabase.js";

const memberMessage = document.getElementById("memberMessage");
const membersList = document.getElementById("membersList");
const memberSearch = document.getElementById("memberSearch");
const logoutButton = document.getElementById("adminLogout");

let members = [];

function showMessage(message, isError = false) {
  memberMessage.textContent = message;
  memberMessage.style.color = isError ? "#d93025" : "#777187";
}

async function initializeMembers() {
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

  await loadMembers();
}

async function loadMembers() {
  showMessage("Loading members...");

  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, display_name, age_band, bio, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    showMessage("Unable to load members: " + error.message, true);
    return;
  }

  members = data || [];
  renderMembers(members);
}

function renderMembers(list) {
  membersList.replaceChildren();

  if (!list.length) {
    showMessage("No matching members found.");
    return;
  }

  list.forEach(member => {
    const card = document.createElement("article");
    card.className = "member-card";

    const name = document.createElement("h3");
    name.textContent = member.display_name || member.username || "Member";

    const username = document.createElement("p");
    username.textContent = "Username: " + (member.username || "Not provided");

    const bio = document.createElement("p");
    bio.textContent = member.bio || "No biography provided.";

    const age = document.createElement("p");
    age.textContent = "Age group: " + (member.age_band || "Unverified");

    const date = document.createElement("p");
    date.className = "member-meta";
    date.textContent = member.created_at
      ? "Joined: " + new Date(member.created_at).toLocaleDateString()
      : "Join date unavailable";

    card.append(name, username, bio, age, date);
    membersList.appendChild(card);
  });

  showMessage(`${list.length} member(s) displayed.`);
}

memberSearch.addEventListener("input", () => {
  const query = memberSearch.value.trim().toLowerCase();

  const filtered = members.filter(member =>
    (member.username || "").toLowerCase().includes(query) ||
    (member.display_name || "").toLowerCase().includes(query)
  );

  renderMembers(filtered);
});

logoutButton.addEventListener("click", async () => {
  await supabase.auth.signOut();
  window.location.replace("index.html");
});

initializeMembers().catch(error => {
  console.error(error);
  showMessage("Unable to initialize member management.", true);
});
