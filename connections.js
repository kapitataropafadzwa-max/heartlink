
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
let currentUserId = null;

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

    const personInfo = document.createElement("div");
    personInfo.className = "connection-person";

    const initial = document.createElement("div");
    initial.className = "connection-avatar";
    initial.textContent = (person.display_name || "H")
      .charAt(0).toUpperCase();

    const identity = document.createElement("div");

    const name = document.createElement("h3");
    name.textContent = person.display_name || "HeartLink Member";

    const username = document.createElement("p");
    username.textContent = person.username
      ? "@" + person.username
      : "Member details unavailable";

    identity.append(name, username);
    personInfo.append(initial, identity);
    card.appendChild(personInfo);

    const actions = document.createElement("div");
    actions.className = "connection-actions";

    if (activeTab === "received") {
      actions.textContent = "Received request — review features are not yet enabled.";
    } else if (activeTab === "sent") {
      actions.textContent = "Request status: " + person.status;
    } else {
      actions.textContent = "Connection listed — messaging is not enabled.";
    }

    card.appendChild(actions);
    connectionGrid.appendChild(card);
  });

  updateCounts();
}

async function loadConnections() {
  showMessage("Checking your account...");

  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }

    currentUserId = data.user.id;

    if (!data.user.email_confirmed_at) {
      showMessage("Please confirm your email before accessing Connections.");
      return;
    }

    showMessage("Checking community eligibility...");

    const { data: eligible, error: eligibilityError } =
      await supabase.rpc("heartlink_user_is_eligible", {
        check_user_id: currentUserId
      });

    if (eligibilityError || !eligible) {
      showMessage(
        "Your account is not currently eligible to access Connections.",
        true
      );
      return;
    }

    showMessage("Loading connection requests...");

    const { data: requests, error: requestError } = await supabase
      .from("connection_requests")
      .select("id, sender_id, receiver_id, status, created_at")
      .or(
        `sender_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`
      )
      .order("created_at", { ascending: false });

    if (requestError) throw requestError;

    connectionData.received = [];
    connectionData.sent = [];
    connectionData.connected = [];

    const otherIds = [
      ...new Set(
        (requests || []).map(request =>
          request.sender_id === currentUserId
            ? request.receiver_id
            : request.sender_id
        )
      )
    ];

    let profilesById = {};

    if (otherIds.length > 0) {
      const { data: profiles, error: profileError } = await supabase
        .from("profiles")
        .select("id, username, display_name")
        .in("id", otherIds);

      if (!profileError && profiles) {
        profilesById = Object.fromEntries(
          profiles.map(profile => [profile.id, profile])
        );
      }
    }

    (requests || []).forEach(request => {
      const otherId = request.sender_id === currentUserId
        ? request.receiver_id
        : request.sender_id;

      const profile = profilesById[otherId] || {};

      const person = {
        id: otherId,
        username: profile.username || "",
        display_name: profile.display_name || "",
        status: request.status
      };

      if (request.status === "accepted") {
        connectionData.connected.push(person);
      } else if (
        request.status === "pending" &&
        request.receiver_id === currentUserId
      ) {
        connectionData.received.push(person);
      } else if (request.sender_id === currentUserId) {
        connectionData.sent.push(person);
      }
    });

    renderConnections();

    const total =
      connectionData.received.length +
      connectionData.sent.length +
      connectionData.connected.length;

    showMessage(
      total === 0
        ? "No connection requests or connections found."
        : "Your connection records have loaded."
    );

  } catch (error) {
    console.error("Connections error:", error);
    showMessage(
      "Unable to load Connections. Please refresh and try again.",
      true
    );
  }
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
