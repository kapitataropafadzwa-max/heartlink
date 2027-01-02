
import { supabase } from "./supabase.js";

const memberSearch = document.getElementById("memberSearch");
const memberFilter = document.getElementById("memberFilter");
const interestSearch = document.getElementById("interestSearch");

const membersGrid = document.getElementById("membersGrid");
const communityMessage = document.getElementById("communityMessage");
const memberCount = document.getElementById("memberCount");
const emptyState = document.getElementById("emptyState");
const logoutButton = document.getElementById("logoutButton");

let members = [];

function showMessage(message, isError = false) {
  communityMessage.textContent = message;
  communityMessage.style.display = "block";
  communityMessage.style.color = isError ? "#d93025" : "#777187";
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function renderMembers(list) {
  membersGrid.replaceChildren();

  memberCount.textContent =
    `${list.length} ${list.length === 1 ? "member" : "members"} found`;

  emptyState.hidden = list.length !== 0;

  list.forEach(member => {
    const name = escapeHTML(member.display_name || "HeartLink Member");
    const user = escapeHTML(member.username || "member");
    const bio = escapeHTML(member.bio || "This member hasn't added a bio yet.");
    const location = escapeHTML(member.location || "Location not added");
    const interests = escapeHTML(member.interests || "Interests not added");
    const initial = escapeHTML(
      (member.display_name || "H").charAt(0).toUpperCase()
    );

    const card = document.createElement("article");
    card.className = "member-card";

    card.innerHTML = `
      <div class="member-top">
        <div class="member-avatar">${initial}</div>

        <div class="member-identity">
          <h3>${name}</h3>
          <p>@${user}</p>
        </div>
      </div>

      <p class="member-bio">${bio}</p>
      <p class="member-location">📍 ${location}</p>
      <p class="member-interests">⭐ ${interests}</p>
    `;

    membersGrid.appendChild(card);
  });
}

function filterMembers() {
  const search = memberSearch.value.trim().toLowerCase();
  const interest = interestSearch.value.trim().toLowerCase();

  let filtered = members.filter(member => {
    const name = (member.display_name || "").toLowerCase();
    const username = (member.username || "").toLowerCase();
    const memberInterests = (member.interests || "").toLowerCase();

    const matchesSearch =
      name.includes(search) || username.includes(search);

    const matchesInterest =
      memberInterests.includes(interest);

    return matchesSearch && matchesInterest;
  });

  if (memberFilter.value === "newest") {
    filtered.sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }

  renderMembers(filtered);
}

async function loadCommunity() {
  showMessage("Checking your account...");

  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }

    if (!data.user.email_confirmed_at) {
      showMessage(
        "Please confirm your email before accessing Community."
      );
      return;
    }

    showMessage(
      "Community interface is ready. Real member profiles will be connected after backend security is configured."
    );

    // No real member data is loaded until database
    // visibility and age-group protections are tested.
    members = [];
    renderMembers(members);

  } catch (error) {
    console.error("Community error:", error);
    showMessage("Unable to load Community. Please refresh.", true);
  }
}

memberSearch.addEventListener("input", filterMembers);
interestSearch.addEventListener("input", filterMembers);
memberFilter.addEventListener("change", filterMembers);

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

loadCommunity();
