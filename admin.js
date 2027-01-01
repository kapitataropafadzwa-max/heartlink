// ======================================
// HEARTLINK ADMIN APPLICATION
// ======================================

// Backend will be connected in Stage 2.
// Never display invented member or payment statistics.

const workspace = document.getElementById("adminWorkspace");

const adminSections = {
  members: {
    title: "Member Management",
    description: "Member records will appear here after secure database connection."
  },

  memberships: {
    title: "Membership Management",
    description: "Verified Free, Premium and Pro membership records will appear here."
  },

  payments: {
    title: "Payment Management",
    description: "EcoCash payment requests and verification records will appear here."
  },

  reports: {
    title: "Community Reports",
    description: "Reported content and accounts will appear here for authorised review."
  },

  blocked: {
    title: "Blocked Accounts",
    description: "Moderation records will appear here for authorised administrators."
  },

  support: {
    title: "Support Management",
    description: "Official HeartLink support contact: 0714562509 (WhatsApp)."
  }
};

// ======================================
// ADMIN NAVIGATION
// ======================================

document.querySelectorAll("[data-section]").forEach(button => {

  button.addEventListener("click", () => {

    const sectionName = button.dataset.section;
    const section = adminSections[sectionName];

    if (!section) return;

    workspace.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = section.title;

    const description = document.createElement("p");
    description.textContent = section.description;

    const status = document.createElement("p");
    status.textContent = "Status: Awaiting secure backend connection.";

    status.className = "small-note";

    workspace.append(heading, description, status);

  });

});

// ======================================
// DASHBOARD STATISTICS
// ======================================

const statistics = [
  "totalMembers",
  "premiumMembers",
  "proMembers",
  "pendingPayments"
];

statistics.forEach(id => {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = "—";
  }
});

// ======================================
// REVENUE CHART
// ======================================

const chartCanvas = document.getElementById("revenueChart");

if (chartCanvas && typeof Chart !== "undefined") {

  new Chart(chartCanvas, {
    type: "line",

    data: {
      labels: [],
      datasets: [{
        label: "Verified membership revenue",
        data: [],
        borderWidth: 2,
        tension: 0.3
      }]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          display: true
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

// ======================================
// ADMIN LOGOUT
// ======================================

const logoutButton = document.getElementById("adminLogout");

if (logoutButton) {

  logoutButton.addEventListener("click", () => {

    alert(
      "Secure administrator login will be enabled in Stage 2 and Stage 3."
    );

  });

}

// ======================================
// APPLICATION STATUS
// ======================================

console.log("HeartLink administration interface loaded.");
console.log("Administrator authentication: pending.");
console.log("Database connection: pending.");
