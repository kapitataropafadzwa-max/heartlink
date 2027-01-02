
import { supabase } from "./supabase.js";

const notificationList = document.getElementById("notificationList");
const notificationEmpty = document.getElementById("notificationEmpty");
const notificationMessage = document.getElementById("notificationMessage");
const unreadCount = document.getElementById("unreadCount");
const markAllRead = document.getElementById("markAllRead");
const logoutButton = document.getElementById("logoutButton");

let notifications = [];
let currentUserId = null;

function showMessage(message, isError = false) {
  notificationMessage.textContent = message;
  notificationMessage.style.color = isError ? "#d93025" : "#777187";
}

function updateUnreadCount() {
  const unread = notifications.filter(item => !item.is_read).length;

  unreadCount.textContent = `${unread} unread`;
  markAllRead.disabled = unread === 0;
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString();
}

function renderNotifications() {
  notificationList.replaceChildren();

  notificationEmpty.hidden = notifications.length > 0;

  notifications.forEach(item => {
    const card = document.createElement("article");
    card.className = "notification-item";

    if (!item.is_read) {
      card.classList.add("unread");
    }

    const icon = document.createElement("div");
    icon.className = "notification-item-icon";
    icon.textContent = "♡";

    const content = document.createElement("div");
    content.className = "notification-item-content";

    const heading = document.createElement("h3");
    heading.textContent = "HeartLink Notification";

    const description = document.createElement("p");
    description.textContent = item.message || "You have a new notification.";

    const date = document.createElement("small");
    date.textContent = formatDate(item.created_at);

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

    currentUserId = data.user.id;

    showMessage("Loading your notifications...");

    const { data: records, error: notificationError } = await supabase
      .from("notifications")
      .select("id, user_id, message, is_read, created_at")
      .eq("user_id", currentUserId)
      .order("created_at", { ascending: false });

    if (notificationError) {
      throw notificationError;
    }

    notifications = records || [];

    renderNotifications();

    showMessage(
      notifications.length
        ? "Your notifications have loaded."
        : "You don't have any notifications yet."
    );

  } catch (error) {
    console.error("Notifications error:", error);
    showMessage("Unable to load notifications. Please refresh.", true);
  }
}

markAllRead.addEventListener("click", async () => {
  if (!currentUserId) return;

  const unread = notifications.filter(item => !item.is_read);

  if (!unread.length) return;

  markAllRead.disabled = true;
  showMessage("Marking notifications as read...");

  try {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", currentUserId)
      .eq("is_read", false);

    if (error) throw error;

    notifications = notifications.map(item => ({
      ...item,
      is_read: true
    }));

    renderNotifications();
    showMessage("All notifications marked as read.");

  } catch (error) {
    console.error("Mark notifications read error:", error);
    showMessage("Unable to update notifications. Please try again.", true);
    updateUnreadCount();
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

loadNotifications();
