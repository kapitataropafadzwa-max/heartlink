
import { supabase } from "./supabase.js";

const membersList = document.getElementById("membersList");
const requestsList = document.getElementById("requestsList");
const message = document.getElementById("communityMessage");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const showAllButton = document.getElementById("showAll");
const logoutButton = document.getElementById("logoutButton");

let currentUser = null;
let allMembers = [];

function showMessage(text, error = false) {
  message.textContent = text;
  message.style.color = error ? "#d93025" : "#218838";
}

function createTextElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

async function initialiseCommunity() {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    window.location.href = "index.html";
    return;
  }

  currentUser = data.user;

  await loadMembers();
  await loadRequests();
}

async function loadMembers() {
  showMessage("Loading community members...");

  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name")
    .neq("id", currentUser.id)
    .limit(50);

  if (error) {
    showMessage("Could not load members. Check database permissions.", true);
    return;
  }

  allMembers = data || [];
  displayMembers(allMembers);

  showMessage(`${allMembers.length} members found.`);
}

function displayMembers(members) {
  membersList.replaceChildren();

  if (!members.length) {
    membersList.appendChild(
      createTextElement("p", "No members found.")
    );
    return;
  }

  members.forEach((member) => {
    const card = document.createElement("article");
    card.className = "plan";

    const name = createTextElement(
      "h3",
      member.display_name || "HeartLink Member"
    );

    const description = createTextElement(
      "p",
      "HeartLink community member"
    );

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Send Connection Request";

    button.addEventListener("click", () => {
      sendConnectionRequest(member.id, button);
    });

    card.append(name, description, button);
    membersList.appendChild(card);
  });
}

async function sendConnectionRequest(receiverId, button) {
  if (!currentUser || receiverId === currentUser.id) {
    return;
  }

  button.disabled = true;
  button.textContent = "Sending...";

  const { error } = await supabase
    .from("connection_requests")
    .insert({
      sender_id: currentUser.id,
      receiver_id: receiverId,
      status: "pending"
    });

  if (error) {
    button.disabled = false;
    button.textContent = "Send Connection Request";

    alert(
      "Request could not be sent. It may already exist or database permissions may need checking."
    );
    return;
  }

  button.textContent = "Request Sent";
}

async function loadRequests() {
  requestsList.replaceChildren();

  const { data, error } = await supabase
    .from("connection_requests")
    .select("id, sender_id, receiver_id, status")
    .eq("receiver_id", currentUser.id)
    .eq("status", "pending");

  if (error) {
    requestsList.appendChild(
      createTextElement("p", "Could not load connection requests.")
    );
    return;
  }

  if (!data || data.length === 0) {
    requestsList.appendChild(
      createTextElement("p", "You have no pending requests.")
    );
    return;
  }

  for (const request of data) {
    const { data: sender } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", request.sender_id)
      .maybeSingle();

    const card = document.createElement("article");
    card.className = "plan";

    card.appendChild(
      createTextElement(
        "h3",
        sender?.display_name || "HeartLink Member"
      )
    );

    const acceptButton = document.createElement("button");
    acceptButton.textContent = "Accept";

    acceptButton.addEventListener("click", async () => {
      acceptButton.disabled = true;

      const { error } = await supabase.rpc("accept_connection", {
        request_id: request.id
      });

      if (error) {
        alert("Could not accept request. Please check database permissions.");
        acceptButton.disabled = false;
        return;
      }

      card.remove();
      alert("Connection request accepted.");
    });

    card.appendChild(acceptButton);
    requestsList.appendChild(card);
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const term = searchInput.value.trim().toLowerCase();

  const filtered = allMembers.filter((member) =>
    (member.display_name || "").toLowerCase().includes(term)
  );

  displayMembers(filtered);
  showMessage(`${filtered.length} matching members found.`);
});

showAllButton.addEventListener("click", () => {
  searchInput.value = "";
  displayMembers(allMembers);
  showMessage(`${allMembers.length} members found.`);
});

logoutButton.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert("Could not log out.");
    return;
  }

  window.location.href = "index.html";
});

initialiseCommunity();
