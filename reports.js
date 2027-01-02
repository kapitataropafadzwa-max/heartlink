
import { supabase } from "./supabase.js";

const reportMessage = document.getElementById("reportMessage");
const reportsList = document.getElementById("reportsList");
const logoutButton = document.getElementById("adminLogout");

function showMessage(message, isError = false) {
  reportMessage.textContent = message;
  reportMessage.style.color = isError ? "#d93025" : "#777187";
}

async function initializeReports() {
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

  await loadReports();
}

async function loadReports() {
  showMessage("Loading reports...");
  reportsList.replaceChildren();

  const { data, error } = await supabase
    .from("reports")
    .select("id, reporter_id, reported_user_id, reason, details, status, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    showMessage("Could not load reports: " + error.message, true);
    return;
  }

  if (!data.length) {
    showMessage("No safety reports have been submitted yet.");
    return;
  }

  data.forEach(report => {
    const card = document.createElement("article");
    card.className = "report-card";

    const title = document.createElement("h3");
    title.textContent = report.reason || "Safety report";

    const reported = document.createElement("p");
    reported.textContent = "Reported account ID: " + report.reported_user_id;

    const reporter = document.createElement("p");
    reporter.textContent = "Reporter account ID: " + report.reporter_id;

    const details = document.createElement("p");
    details.textContent = report.details || "No additional details.";

    const date = document.createElement("p");
    date.className = "report-meta";
    date.textContent = report.created_at
      ? new Date(report.created_at).toLocaleString()
      : "Date unavailable";

    const status = document.createElement("select");

    ["pending", "reviewing", "resolved"].forEach(value => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value.charAt(0).toUpperCase() + value.slice(1);
      status.appendChild(option);
    });

    status.value = ["pending", "reviewing", "resolved"].includes(report.status)
      ? report.status
      : "pending";

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "Save status";

    saveButton.addEventListener("click", async () => {
      saveButton.disabled = true;

      const { error: updateError } = await supabase
        .from("reports")
        .update({ status: status.value })
        .eq("id", report.id);

      saveButton.disabled = false;

      if (updateError) {
        showMessage("Status update failed: " + updateError.message, true);
        return;
      }

      report.status = status.value;
      showMessage("Report status updated successfully.");
    });

    const currentStatus = document.createElement("p");
    currentStatus.textContent = "Current status: " + report.status;

    card.append(
      title,
      reported,
      reporter,
      details,
      date,
      currentStatus,
      status,
      saveButton
    );

    reportsList.appendChild(card);
  });

  showMessage(`${data.length} report(s) loaded.`);
}

logoutButton.addEventListener("click", async () => {
  await supabase.auth.signOut();
  window.location.replace("index.html");
});

initializeReports().catch(error => {
  console.error(error);
  showMessage("Unable to initialize reports.", true);
});
