
import { supabase } from "./supabase.js";

const conversationSearch = document.getElementById("conversationSearch");
const conversationList = document.getElementById("conversationList");
const conversationEmpty = document.getElementById("conversationEmpty");
const chatPlaceholder = document.getElementById("chatPlaceholder");
const chatWindow = document.getElementById("chatWindow");
const messagesNotice = document.getElementById("messagesNotice");
const logoutButton = document.getElementById("logoutButton");

const messageForm = document.getElementById("messageForm");

let conversations = [];

function showNotice(message, isError = false) {
  messagesNotice.textContent = message;
  messagesNotice.style.color = isError ? "#d93025" : "#777187";
}

function renderConversations() {
  const search = conversationSearch.value.trim().toLowerCase();

  const filtered = conversations.filter(conversation => {
    const name = (conversation.display_name || "").toLowerCase();
    const username = (conversation.username || "").toLowerCase();

    return name.includes(search) || username.includes(search);
  });

  conversationList.replaceChildren();

  conversationEmpty.hidden = filtered.length > 0;

  filtered.forEach(conversation => {
    const item = document.createElement("div");
    item.className = "conversation-item";

    const name = document.createElement("h3");
    name.textContent = conversation.display_name || "HeartLink Member";

    const username = document.createElement("p");
    username.textContent = "@" + (conversation.username || "member");

    item.append(name, username);
    conversationList.appendChild(item);
  });
}

async function loadMessagesPage() {
  showNotice("Checking your account...");

  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }

    if (!data.user.email_confirmed_at) {
      showNotice("Please confirm your email before accessing messages.");
      return;
    }

    showNotice(
      "Your messaging interface is ready. Conversations will be activated after secure backend setup."
    );

    renderConversations();

  } catch (error) {
    console.error("Messages loading error:", error);
    showNotice("Unable to load messages. Please refresh.", true);
  }
}

conversationSearch.addEventListener("input", renderConversations);

messageForm.addEventListener("submit", event => {
  event.preventDefault();

  showNotice("Messaging is not available yet.");
});

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  const { error } = await supabase.auth.signOut();

  if (error) {
    logoutButton.disabled = false;
    showNotice("Logout failed: " + error.message, true);
    return;
  }

  window.location.replace("index.html");
});

loadMessagesPage();
