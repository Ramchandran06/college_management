document.addEventListener("DOMContentLoaded", () => {
  initializeDashboard();
});

// Dashboard initialization
function initializeDashboard() {
  setupMobileMenu();
  loadDashboardStats();
  loadRecentActivity();
  setupCharts();
  setupModalHandlers();

  // Add some sample notifications
  addSampleNotifications();
}

// Mobile menu setup
function setupMobileMenu() {
  const overlay = document.getElementById("overlay");

  overlay?.addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    sidebar?.classList.remove("open");
    overlay?.classList.remove("active");
  });
}

// Load dashboard statistics from localStorage
function loadDashboardStats() {
  const stats = storageManager.getDashboardStats();
  const statsGrid = document.getElementById("statsGrid");

  if (!statsGrid) return;

  const statsData = [
    {
      title: "Total Students",
      value: stats.totalStudents || 0,
      change: "+12%",
      changeType: "positive",
      icon: "fas fa-user-graduate",
      color: "var(--primary-color)",
    },
    {
      title: "Total Faculty",
      value: stats.totalFaculty || 0,
      change: "+5%",
      changeType: "positive",
      icon: "fas fa-chalkboard-teacher",
      color: "var(--success-color)",
    },
    {
      title: "Active Courses",
      value: stats.totalCourses || 0,
      change: "+2%",
      changeType: "positive",
      icon: "fas fa-book",
      color: "var(--info-color)",
    },
    {
      title: "Today's Attendance",
      value: `${stats.todayAttendance || 0}%`,
      change: "+3%",
      changeType: "positive",
      icon: "fas fa-clipboard-check",
      color: "var(--warning-color)",
    },
  ];

  statsGrid.innerHTML = statsData
    .map(
      (stat) => `
    <div class="stat-card animate-fade-in">
      <div class="stat-header">
        <h3 class="stat-title">${stat.title}</h3>
        <div class="stat-icon" style="background: ${stat.color};">
          <i class="${stat.icon}"></i>
        </div>
      </div>
      <div class="stat-value">${stat.value}</div>
      <div class="stat-change ${stat.changeType}">
        <i class="fas fa-arrow-${
          stat.changeType === "positive" ? "up" : "down"
        }"></i>
        <span>${stat.change} from last month</span>
      </div>
    </div>
  `
    )
    .join("");
}

// Load recent activity
function loadRecentActivity() {
  const activityList = document.getElementById("activityList");
  if (!activityList) return;

  // Get recent activities from different collections
  const students = storageManager.getAll("students").slice(-3);
  const faculty = storageManager.getAll("faculty").slice(-2);
  const courses = storageManager.getAll("courses").slice(-2);

  const activities = [
    ...students.map((student) => ({
      type: "success",
      icon: "fas fa-user-plus",
      title: "New Student Enrolled",
      description: `${student.name} enrolled in ${student.course}`,
      time: formatTime(student.createdAt),
    })),
    ...faculty.map((faculty) => ({
      type: "info",
      icon: "fas fa-user-tie",
      title: "New Faculty Added",
      description: `${faculty.name} joined ${faculty.department} department`,
      time: formatTime(faculty.createdAt),
    })),
    ...courses.map((course) => ({
      type: "warning",
      icon: "fas fa-book-plus",
      title: "New Course Added",
      description: `${course.name} course is now available`,
      time: formatTime(course.createdAt),
    })),
  ].slice(0, 5);

  if (activities.length === 0) {
    activityList.innerHTML = `
      <div class="activity-item">
        <div class="activity-icon info">
          <i class="fas fa-info-circle"></i>
        </div>
        <div class="activity-content">
          <h4>No Recent Activity</h4>
          <p>Start adding students, faculty, or courses to see activity here.</p>
        </div>
      </div>
    `;
    return;
  }

  activityList.innerHTML = activities
    .map(
      (activity) => `
    <div class="activity-item">
      <div class="activity-icon ${activity.type}">
        <i class="${activity.icon}"></i>
      </div>
      <div class="activity-content">
        <h4>${activity.title}</h4>
        <p>${activity.description}</p>
        <div class="activity-time">${activity.time}</div>
      </div>
    </div>
  `
    )
    .join("");
}

// Setup charts
function setupCharts() {
  setupEnrollmentChart();
  setupAttendanceChart();
}

// Enrollment chart
function setupEnrollmentChart() {
  const ctx = document.getElementById("enrollmentChart");
  if (!ctx) return;

  const students = storageManager.getAll("students");

  // Count students by course
  const courseCounts = students.reduce((acc, student) => {
    acc[student.course] = (acc[student.course] || 0) + 1;
    return acc;
  }, {});

  const courseNames = Object.keys(courseCounts);
  const enrollmentData = Object.values(courseCounts);

  // Default data if no students
  const defaultCourses = ["B.Sc. IT", "B.Com.", "B.A. English", "BBA"];
  const defaultData = [450, 320, 280, 200];

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: courseNames.length > 0 ? courseNames : defaultCourses,
      datasets: [
        {
          label: "Student Count",
          data: enrollmentData.length > 0 ? enrollmentData : defaultData,
          backgroundColor: [
            "rgba(102, 126, 234, 0.8)",
            "rgba(118, 75, 162, 0.8)",
            "rgba(240, 147, 251, 0.8)",
            "rgba(16, 185, 129, 0.8)",
          ],
          borderColor: [
            "rgba(102, 126, 234, 1)",
            "rgba(118, 75, 162, 1)",
            "rgba(240, 147, 251, 1)",
            "rgba(16, 185, 129, 1)",
          ],
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          titleColor: "white",
          bodyColor: "white",
          borderColor: "rgba(102, 126, 234, 1)",
          borderWidth: 1,
          cornerRadius: 8,
          displayColors: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: "rgba(0, 0, 0, 0.05)",
          },
          ticks: {
            color: "#6b7280",
          },
        },
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: "#6b7280",
          },
        },
      },
      animation: {
        duration: 1000,
        easing: "easeOutQuart",
      },
    },
  });
}

// Attendance chart
function setupAttendanceChart() {
  const ctx = document.getElementById("attendanceChart");
  if (!ctx) return;

  new Chart(ctx, {
    type: "line",
    data: {
      labels: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      datasets: [
        {
          label: "Attendance %",
          data: [88, 92, 85, 95, 90],
          borderColor: "rgba(102, 126, 234, 1)",
          backgroundColor: "rgba(102, 126, 234, 0.1)",
          tension: 0.4,
          fill: true,
          pointBackgroundColor: "rgba(102, 126, 234, 1)",
          pointBorderColor: "white",
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          titleColor: "white",
          bodyColor: "white",
          borderColor: "rgba(102, 126, 234, 1)",
          borderWidth: 1,
          cornerRadius: 8,
          displayColors: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: {
            color: "rgba(0, 0, 0, 0.05)",
          },
          ticks: {
            color: "#6b7280",
            callback: function (value) {
              return value + "%";
            },
          },
        },
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: "#6b7280",
          },
        },
      },
      animation: {
        duration: 1000,
        easing: "easeOutQuart",
      },
    },
  });
}

// Modal handlers
function setupModalHandlers() {
  const addForm = document.getElementById("addForm");
  addForm?.addEventListener("submit", handleAddFormSubmit);
}

// Open add modal
function openAddModal(type) {
  const modal = document.getElementById("addModal");
  const modalTitle = document.getElementById("modalTitle");
  const formFields = document.getElementById("formFields");

  if (!modal || !modalTitle || !formFields) return;

  modalTitle.textContent = `Add New ${capitalizeFirst(type)}`;

  // Generate form fields based on type
  const fields = getFormFields(type);
  formFields.innerHTML = fields
    .map(
      (field) => `
    <div class="form-group">
      <label class="form-label" for="${field.name}">${field.label}</label>
      ${generateFormInput(field)}
    </div>
  `
    )
    .join("");

  modal.classList.add("show");
  modal.dataset.type = type;
}

// Close modal
function closeModal() {
  const modal = document.getElementById("addModal");
  const addForm = document.getElementById("addForm");

  modal?.classList.remove("show");
  addForm?.reset();
}

// Get form fields based on type
function getFormFields(type) {
  const fieldMaps = {
    student: [
      { name: "name", label: "Full Name", type: "text", required: true },
      { name: "email", label: "Email Address", type: "email", required: true },
      { name: "phone", label: "Phone Number", type: "tel", required: true },
      {
        name: "course",
        label: "Course",
        type: "select",
        options: ["B.Sc. IT", "B.Com.", "B.A. English", "BBA"],
        required: true,
      },
      {
        name: "year",
        label: "Year",
        type: "select",
        options: ["1st Year", "2nd Year", "3rd Year"],
        required: true,
      },
      { name: "address", label: "Address", type: "textarea", required: true },
    ],
    faculty: [
      { name: "name", label: "Full Name", type: "text", required: true },
      { name: "email", label: "Email Address", type: "email", required: true },
      { name: "phone", label: "Phone Number", type: "tel", required: true },
      {
        name: "department",
        label: "Department",
        type: "select",
        options: ["Computer Science", "Commerce", "English", "Management"],
        required: true,
      },
      {
        name: "qualification",
        label: "Qualification",
        type: "text",
        required: true,
      },
      { name: "experience", label: "Experience", type: "text", required: true },
    ],
    course: [
      { name: "name", label: "Course Name", type: "text", required: true },
      { name: "code", label: "Course Code", type: "text", required: true },
      { name: "duration", label: "Duration", type: "text", required: true },
      { name: "fees", label: "Fees", type: "text", required: true },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
      },
    ],
  };

  return fieldMaps[type] || [];
}

// Generate form input HTML
function generateFormInput(field) {
  const baseAttrs = `
    id="${field.name}"
    name="${field.name}"
    ${field.required ? "required" : ""}
    class="form-input"
  `;

  switch (field.type) {
    case "select":
      return `
        <select ${baseAttrs} class="form-select">
          <option value="">Select ${field.label}</option>
          ${field.options
            .map((option) => `<option value="${option}">${option}</option>`)
            .join("")}
        </select>
      `;
    case "textarea":
      return `<textarea ${baseAttrs} class="form-textarea" placeholder="Enter ${field.label}"></textarea>`;
    default:
      return `<input ${baseAttrs} type="${field.type}" placeholder="Enter ${field.label}" />`;
  }
}

// Handle add form submission
function handleAddFormSubmit(e) {
  e.preventDefault();

  const modal = document.getElementById("addModal");
  const type = modal?.dataset.type;

  if (!type) return;

  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData.entries());

  // Validate required fields
  const fields = getFormFields(type);
  const requiredFields = fields.filter((field) => field.required);

  for (const field of requiredFields) {
    if (!data[field.name] || data[field.name].trim() === "") {
      showNotification(`Please fill in the ${field.label} field`, "error");
      return;
    }
  }

  // Save to localStorage
  const result = storageManager.create(type + "s", data);

  if (result.success) {
    showNotification(`${capitalizeFirst(type)} added successfully!`, "success");
    closeModal();

    // Refresh dashboard data
    setTimeout(() => {
      loadDashboardStats();
      loadRecentActivity();
      setupEnrollmentChart(); // Refresh chart with new data
    }, 500);
  } else {
    showNotification(`Error adding ${type}: ${result.error}`, "error");
  }
}

// Generate report (placeholder)
function generateReport() {
  const stats = storageManager.getDashboardStats();

  showNotification("Generating comprehensive report...", "info");

  setTimeout(() => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      stats: stats,
      students: storageManager.getAll("students").length,
      faculty: storageManager.getAll("faculty").length,
      courses: storageManager.getAll("courses").length,
    };

    // Create and download report
    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `college_report_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showNotification(
      "Report generated and downloaded successfully!",
      "success"
    );
  }, 2000);
}

// Add sample notifications
function addSampleNotifications() {
  if (typeof commonHeaderInstance === "undefined") return;

  const existingNotifications = JSON.parse(
    localStorage.getItem("notifications") || "[]"
  );

  if (existingNotifications.length === 0) {
    // Add some sample notifications
    const sampleNotifications = [
      {
        title: "Welcome to Dashboard",
        message: "Your modern admin dashboard is ready to use!",
        icon: "fas fa-star",
      },
      {
        title: "System Update",
        message: "Dashboard has been updated with new features.",
        icon: "fas fa-sync",
      },
    ];

    sampleNotifications.forEach((notification) => {
      setTimeout(() => {
        commonHeaderInstance.addNotification(notification);
      }, 1000);
    });
  }
}

// Utility functions
function capitalizeFirst(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;

  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
  return date.toLocaleDateString();
}

function showNotification(message, type = "info") {
  // Create notification element
  const notification = document.createElement("div");
  notification.className = `notification-toast notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <i class="fas fa-${
        type === "success"
          ? "check-circle"
          : type === "error"
          ? "exclamation-circle"
          : "info-circle"
      }"></i>
      <span>${message}</span>
    </div>
    <button class="notification-close" onclick="this.parentElement.remove()">&times;</button>
  `;

  // Add styles if not already added
  if (!document.getElementById("notification-styles")) {
    const styles = document.createElement("style");
    styles.id = "notification-styles";
    styles.textContent = `
      .notification-toast {
        position: fixed;
        top: 90px;
        right: 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        padding: 16px;
        max-width: 400px;
        border-left: 4px solid;
        animation: slideInRight 0.3s ease-out;
      }
      .notification-success { border-left-color: var(--success-color); }
      .notification-error { border-left-color: var(--error-color); }
      .notification-info { border-left-color: var(--info-color); }
      .notification-content {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .notification-content i {
        font-size: 18px;
      }
      .notification-success i { color: var(--success-color); }
      .notification-error i { color: var(--error-color); }
      .notification-info i { color: var(--info-color); }
      .notification-close {
        position: absolute;
        top: 8px;
        right: 8px;
        background: none;
        border: none;
        font-size: 18px;
        cursor: pointer;
        color: #9ca3af;
      }
      .notification-close:hover { color: #6b7280; }
      @keyframes slideInRight {
        from {
          opacity: 0;
          transform: translateX(100%);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
    `;
    document.head.appendChild(styles);
  }

  // Add to page
  document.body.appendChild(notification);

  // Auto remove after 5 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = "slideInRight 0.3s ease-out reverse";
      setTimeout(() => notification.remove(), 300);
    }
  }, 5000);
}

// Make functions globally available
window.openAddModal = openAddModal;
window.closeModal = closeModal;
window.generateReport = generateReport;
