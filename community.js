
import { supabase } from "./supabase.js";

const memberSearch = document.getElementById("memberSearch");
const memberFilter = document.getElementById("memberFilter");
const membersGrid = document.getElementById("membersGrid");
const communityMessage = document.getElementById("communityMessage");
const memberCount = document.getElementById("memberCount");

let members = [];

function showMessage(message) {
  communityMessage.textContent = message;
  communityMessage.style.display = "block";
}

async function loadCommunity() {
  showMessage("Checking your account...");
  memberCount.textContent = "";

  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }

    if (!data.user.email_confirmed_at) {
      showMessage("Please confirm your email before accessing Community.");
      return;
    }

    showMessage(
      "Community is being prepared. Member profiles will appear when age-group and privacy protections are ready."
    );

    membersGrid.replaceChildren();
    memberCount.textContent = "Member directory coming soon";

  } catch (error) {
    console.error("Community error:", error);
    showMessage("Unable to load Community. Please refresh.");
  }
}

memberSearch.addEventListener("input", () => {
  const search = memberSearch.value.trim().toLowerCase();

  const filtered = members.filter(member =>
    (member.display_name || "").toLowerCase().includes(search)
  );

  memberCount.textContent = filtered.length + " members found";
});

memberFilter.addEventListener("change", () => {
  if (memberFilter.value === "newest") {
    members.sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }

  memberCount.textContent = members.length + " members";
});

loadCommunity();

