
import { supabase } from "./supabase.js";

const tabs = document.querySelectorAll(".connection-tab");
const connectionSearch = document.getElementById("connectionSearch");
const connectionHeading = document.getElementById("connectionHeading");
const connectionGrid = document.getElementById("connectionGrid");
const connectionMessage = document.getElementById("connectionMessage");
const connectionEmpty = document.getElementById("connectionEmpty");
const logoutButton = document.getElementById("logoutButton");

const receivedCount = document.getElementById("receivedCount");
const sentCount = document.getElementById("sentCount");
const connectedCount = document.getElementById("connectedCount");

let activeTab = "received";

const connectionData = {
  received: [],
  sent: [],
  connected: []
};

const headings = {
  received: "Received Requests",
  sent: "Sent Requests",
  connected: "Connected Members"
};

function showMessage(message, isError = false) {
  connectionMessage.textContent = message;
  connectionMessage.style.display = "block";
  connectionMessage.style.color = isError ? "#d93025" : "#777187";
}

function updateCounts() {
  receivedCount.textContent = connectionData.received.length;
  sentCount.textContent = connectionData.sent.length;
  connectedCount.textContent = connectionData.connected.length;
}

function renderConnections() {
  const search = connectionSearch.value.trim().toLowerCase();

  const filtered = connectionData[activeTab].filter(person => {
    const name = (person.display_name || "").toLowerCase();
    const username = (person.username || "").toLowerCase();

    return name.includes(search) || username.includes(search);
  });

  connectionHeading.textContent = headings[activeTab];
  connectionGrid.replaceChildren();

  connectionEmpty.hidden = filtered.length !== 0;

  filtered.forEach(person => {
    const card = document.createElement("article");
    card.className = "connection-card";

    const initial = document.createElement("div");
    initial.className = "connection-avatar";
    initial.textContent = (person.display_name || "H")
      .charAt(0).toUpperCase();

    const personInfo = document.createElement("div");
    personInfo.className = "connection-person";

    const identity = document.createElement("div");
    const name = document.createElement("h3");
    name.textContent = person.display_name || "HeartLink Member";

    const username = document.createElement("p");
    username.textContent = "@" + (person.username || "member");

    identity.append(name, username);
    personInfo.append(initial, identity);
    card.appendChild(personInfo);

    const actions = document.createElement("div");
    actions.className = "connection-actions";

    if (activeTab === "received") {
      actions.textContent = "Request awaiting backend activation.";
    } else if (activeTab === "sent") {
      actions.textContent = "Request status will appear here.";
    } else {
      actions.textContent = "Connection controls will appear here.";
    }

    card.appendChild(actions);
    connectionGrid.appendChild(card);
  });

  updateCounts();
}

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    activeTab = tab.dataset.tab;

    tabs.forEach(item => item.classList.remove("active"));
    tab.classList.add("active");

    connectionSearch.value = "";
    renderConnections();
  });
});

connectionSearch.addEventListener("input", renderConnections);

async function loadConnections() {
  showMessage("Checking your account...");

  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }

    if (!data.user.email_confirmed_at) {
      showMessage("Please confirm your email before accessing Connections.");
      return;
    }

    showMessage(
      "Connections interface is ready. Real connection requests will be activated after backend security is configured."
    );

    renderConnections();

  } catch (error) {
    console.error("Connections error:", error);
    showMessage("Unable to load Connections. Please refresh.", true);
  }
}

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

loadConnections();
