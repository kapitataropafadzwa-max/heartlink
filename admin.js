
import { supabase } from "./supabase.js";

const adminWorkspace = document.getElementById("adminWorkspace");
const logoutButton = document.getElementById("adminLogout");
const revenueCanvas = document.getElementById("revenueChart");

const totalMembers = document.getElementById("totalMembers");
const premiumMembers = document.getElementById("premiumMembers");
const proMembers = document.getElementById("proMembers");
const pendingPayments = document.getElementById("pendingPayments");

let currentAdmin = null;
let revenueChart = null;

const SUPPORT_NUMBER = "263714562509";

function showMessage(message) {
  if (adminWorkspace) {
    adminWorkspace.replaceChildren();

    const paragraph = document.createElement("p");
    paragraph.textContent = message;

    adminWorkspace.appendChild(paragraph);
  }
}

function makeElement(tag, content) {
  const element = document.createElement(tag);
  element.textContent = content ?? "";
  return element;
}

async function checkAdminAccess() {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    window.location.href = "index.html";
    return false;
  }

  currentAdmin = data.user;

  const { data: role, error: roleError } = await supabase
    .from("admin_roles")
    .select("*")
    .eq("user_id", currentAdmin.id)
    .maybeSingle();

  if (roleError || !role) {
    showMessage("Access denied. This account is not authorised as an administrator.");
    return false;
  }

  return true;
}

async function getCount(table, filters = []) {
  let query = supabase
    .from(table)
    .select("*", { count: "exact", head: true });

  for (const filter of filters) {
    query = query.eq(filter.column, filter.value);
  }

  const { count, error } = await query;

  if (error) {
    return null;
  }

  return count ?? 0;
}

async function loadDashboard() {
  if (totalMembers) {
    totalMembers.textContent =
      (await getCount("profiles")) ?? "Unavailable";
  }

  if (premiumMembers) {
    premiumMembers.textContent =
      (await getCount("memberships", [
        { column: "plan", value: "Premium" },
        { column: "status", value: "active" }
      ])) ?? "Unavailable";
  }

  if (proMembers) {
    proMembers.textContent =
      (await getCount("memberships", [
        { column: "plan", value: "Pro" },
        { column: "status", value: "active" }
      ])) ?? "Unavailable";
  }

  if (pendingPayments) {
    pendingPayments.textContent =
      (await getCount("payment_requests", [
        { column: "status", value: "pending" }
      ])) ?? "Unavailable";
  }

  renderRevenueChart();
}

function renderRevenueChart() {
  if (!revenueCanvas || typeof Chart === "undefined") {
    return;
  }

  if (revenueChart) {
    revenueChart.destroy();
  }

  revenueChart = new Chart(revenueCanvas, {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        label: "Verified revenue",
        data: [],
        borderWidth: 2,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: "Revenue chart — awaiting verified payment data"
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}

async function loadSection(section) {
  if (!adminWorkspace) return;

  showMessage("Loading " + section + "...");

  const tables = {
    members: "profiles",
    memberships: "memberships",
    payments: "payment_requests",
    reports: "reports",
    blocked: "blocks"
  };

  if (section === "support") {
    adminWorkspace.replaceChildren(
      makeElement("h2", "HeartLink Support"),
      makeElement("p", "Official support contact: 0714562509")
    );

    const link = document.createElement("a");
    link.href = `https://wa.me/${SUPPORT_NUMBER}`;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Open WhatsApp Support";

    adminWorkspace.appendChild(link);
    return;
  }

  const table = tables[section];

  if (!table) {
    showMessage("Section not found.");
    return;
  }

  const { data, error } = await supabase
    .from(table)
    .select("*")
    .limit(50);

  if (error) {
    showMessage(
      "Unable to load " + section +
      ". Check the database permissions and table structure."
    );
    return;
  }

  adminWorkspace.replaceChildren();

  adminWorkspace.appendChild(
    makeElement("h2", section.charAt(0).toUpperCase() + section.slice(1))
  );

  if (!data || data.length === 0) {
    adminWorkspace.appendChild(
      makeElement("p", "No records available.")
    );
    return;
  }

  const list = document.createElement("div");

  data.forEach((record) => {
    const card = document.createElement("article");
    card.className = "plan";

    const safeFields = {
      members: ["display_name", "created_at"],
      memberships: ["plan", "status", "created_at"],
      payments: ["status", "amount", "created_at"],
      reports: ["status", "reason", "created_at"],
      blocked: ["created_at", "status"]
    };

    for (const field of safeFields[section]) {
      if (record[field] !== undefined && record[field] !== null) {
        card.appendChild(
          makeElement("p", `${field}: ${record[field]}`)
        );
      }
    }

    list.appendChild(card);
  });

  adminWorkspace.appendChild(list);

  adminWorkspace.appendChild(
    makeElement("p", "Showing up to 50 records.")
  );
}

document.querySelectorAll("[data-section]").forEach((button) => {
  button.addEventListener("click", () => {
    loadSection(button.dataset.section);
  });
});

if (logoutButton) {
  logoutButton.addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Logout failed. Please try again.");
      return;
    }

    window.location.href = "index.html";
  });
}

async function startAdminDashboard() {
  showMessage("Checking administrator access...");

  const authorised = await checkAdminAccess();

  if (!authorised) return;

  await loadDashboard();
}

startAdminDashboard();
