
import { supabase } from "./supabase.js";

const notificationList = document.getElementById("notificationList");
const notificationEmpty = document.getElementById("notificationEmpty");
const notificationMessage = document.getElementById("notificationMessage");
const unreadCount = document.getElementById("unreadCount");
const markAllRead = document.getElementById("markAllRead");
const logoutButton = document.getElementById("logoutButton");

let notifications = [];

function showMessage(message, isError = false) {
  notificationMessage.textContent = message;
  notificationMessage.style.color = isError ? "#d93025" : "#777187";
}

function updateUnreadCount() {
  const unread = notifications.filter(item => !item.read).length;

  unreadCount.textContent = `${unread} unread`;
  markAllRead.disabled = unread === 0;
}

function renderNotifications() {
  notificationList.replaceChildren();

  notificationEmpty.hidden = notifications.length > 0;

  notifications.forEach(item => {
    const card = document.createElement("article");
    card.className = "notification-item";

    if (!item.read) {
      card.classList.add("unread");
    }

    const icon = document.createElement("div");
    icon.className = "notification-item-icon";
    icon.textContent = "♡";

    const content = document.createElement("div");
    content.className = "notification-item-content";

    const heading = document.createElement("h3");
    heading.textContent = item.title;

    const description = document.createElement("p");
    description.textContent = item.description;

    const date = document.createElement("small");
    date.textContent = item.date;

    content.append(heading, description, date);
    card.append(icon, content);

    notificationList.appendChild(card);
  });

  updateUnreadCount();
}

async function loadNotifications() {
  showMessage("Checking your account...");

  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }

    if (!data.user.email_confirmed_at) {
      showMessage("Please confirm your email before accessing notifications.");
      return;
    }

    renderNotifications();

    showMessage(
      "Notifications are ready. Live updates will be activated after backend setup."
    );

  } catch (error) {
    console.error("Notifications error:", error);
    showMessage("Unable to load notifications. Please refresh.", true);
  }
}

markAllRead.addEventListener("click", () => {
  showMessage("This feature will be activated after backend setup.");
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

loadNotifications();
