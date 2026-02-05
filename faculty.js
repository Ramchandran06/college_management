// Enhanced Faculty JavaScript with Perfect Table Rendering

document.addEventListener("DOMContentLoaded", () => {
  initializeFacultyPage();
});

// Global variables
let currentFaculty = [];
let filteredFaculty = [];
let currentPage = 1;
let itemsPerPage = 10;
let editingFacultyId = null;

// Initialize the faculty page
function initializeFacultyPage() {
  loadFacultyList();
  loadDepartmentFilter();
  updateStats();
  setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
  const searchInput = document.getElementById("facultySearchInput");
  searchInput?.addEventListener("input", (e) => {
    searchFaculty(e.target.value);
  });

  const departmentFilter = document.getElementById("departmentFilter");
  const experienceFilter = document.getElementById("experienceFilter");

  departmentFilter?.addEventListener("change", applyFilters);
  experienceFilter?.addEventListener("change", applyFilters);

  const facultyForm = document.getElementById("facultyForm");
  facultyForm?.addEventListener("submit", handleFacultyFormSubmit);

  const overlay = document.getElementById("overlay");
  overlay?.addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    sidebar?.classList.remove("open");
    overlay?.classList.remove("active");
  });
}

// Load faculty list from localStorage
function loadFacultyList() {
  currentFaculty = storageManager.getAll("faculty");
  filteredFaculty = [...currentFaculty];
  renderFacultyTable();
  updateStats();
}

// Load department filter options
function loadDepartmentFilter() {
  const departmentFilter = document.getElementById("departmentFilter");
  if (!departmentFilter) return;

  const departments = [
    ...new Set(currentFaculty.map((faculty) => faculty.department)),
  ];
  departmentFilter.innerHTML = '<option value="">All Departments</option>';

  departments.forEach((department) => {
    const option = document.createElement("option");
    option.value = department;
    option.textContent = department;
    departmentFilter.appendChild(option);
  });
}

// Search faculty
function searchFaculty(query) {
  if (!query.trim()) {
    filteredFaculty = [...currentFaculty];
  } else {
    const searchTerm = query.toLowerCase();
    filteredFaculty = currentFaculty.filter(
      (faculty) =>
        faculty.name.toLowerCase().includes(searchTerm) ||
        faculty.email.toLowerCase().includes(searchTerm) ||
        faculty.department.toLowerCase().includes(searchTerm) ||
        faculty.qualification?.toLowerCase().includes(searchTerm) ||
        faculty.specialization?.toLowerCase().includes(searchTerm) ||
        faculty.phone?.toLowerCase().includes(searchTerm) ||
        faculty.id.toString().includes(searchTerm)
    );
  }

  currentPage = 1;
  renderFacultyTable();
}

// Apply filters
function applyFilters() {
  const departmentFilter = document.getElementById("departmentFilter").value;
  const experienceFilter = document.getElementById("experienceFilter").value;
  const searchInput = document.getElementById("facultySearchInput").value;

  filteredFaculty = currentFaculty.filter((faculty) => {
    const matchesDepartment =
      !departmentFilter || faculty.department === departmentFilter;

    let matchesExperience = true;
    if (experienceFilter) {
      const experience = extractExperienceYears(faculty.experience);
      switch (experienceFilter) {
        case "0-5":
          matchesExperience = experience >= 0 && experience <= 5;
          break;
        case "6-10":
          matchesExperience = experience >= 6 && experience <= 10;
          break;
        case "11-15":
          matchesExperience = experience >= 11 && experience <= 15;
          break;
        case "16+":
          matchesExperience = experience >= 16;
          break;
      }
    }

    let matchesSearch = true;
    if (searchInput.trim()) {
      const searchTerm = searchInput.toLowerCase();
      matchesSearch =
        faculty.name.toLowerCase().includes(searchTerm) ||
        faculty.email.toLowerCase().includes(searchTerm) ||
        faculty.department.toLowerCase().includes(searchTerm) ||
        faculty.qualification?.toLowerCase().includes(searchTerm) ||
        faculty.specialization?.toLowerCase().includes(searchTerm) ||
        faculty.phone?.toLowerCase().includes(searchTerm) ||
        faculty.id.toString().includes(searchTerm);
    }

    return matchesDepartment && matchesExperience && matchesSearch;
  });

  currentPage = 1;
  renderFacultyTable();
}

// Extract experience years from string
function extractExperienceYears(experienceStr) {
  if (!experienceStr) return 0;
  const match = experienceStr.match(/\d+/);
  return match ? parseInt(match[0]) : 0;
}

// Clear all filters
function clearFilters() {
  document.getElementById("departmentFilter").value = "";
  document.getElementById("experienceFilter").value = "";
  document.getElementById("facultySearchInput").value = "";

  filteredFaculty = [...currentFaculty];
  currentPage = 1;
  renderFacultyTable();
}

// Perfect table rendering with enhanced alignment
function renderFacultyTable() {
  const tableBody = document.getElementById("facultyTableBody");
  const emptyState = document.getElementById("emptyState");
  const tableContainer = document.querySelector(".table-container");
  const tableFooter = document.querySelector(".table-footer");

  if (!tableBody) return;

  // Calculate pagination
  const totalItems = filteredFaculty.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredFaculty.slice(startIndex, endIndex);

  // Show/hide empty state
  if (filteredFaculty.length === 0) {
    tableBody.innerHTML = "";
    if (emptyState) emptyState.style.display = "flex";
    if (tableContainer) tableContainer.style.display = "none";
    if (tableFooter) tableFooter.style.display = "none";
  } else {
    if (emptyState) emptyState.style.display = "none";
    if (tableContainer) tableContainer.style.display = "block";
    if (tableFooter) tableFooter.style.display = "flex";

    // Enhanced table rows with perfect alignment
    tableBody.innerHTML = currentItems
      .map(
        (faculty) => `
      <tr class="table-row" data-faculty-id="${faculty.id}">
        <td>
          <input type="checkbox" class="faculty-checkbox" value="${faculty.id}">
        </td>
        <td>
          <div class="faculty-id">${faculty.id || generateFacultyId()}</div>
        </td>
        <td>
          <div class="faculty-info">
            <div class="faculty-avatar">
              ${faculty.name ? faculty.name.charAt(0).toUpperCase() : "F"}
            </div>
            <div class="faculty-details">
              <div class="faculty-name">${faculty.name || "Unknown"}</div>
              <div class="faculty-specialization">${
                faculty.specialization || "General"
              }</div>
            </div>
          </div>
        </td>
        <td>
          <span class="department-badge">${
            faculty.department || "Not Specified"
          }</span>
        </td>
        <td>
          <span class="qualification-badge">${
            faculty.qualification || "N/A"
          }</span>
        </td>
        <td>
          <span class="experience-badge">${
            faculty.experience || "0 years"
          }</span>
        </td>
        <td>
          <div class="contact-info">
            <div class="email">${faculty.email || "No email"}</div>
            <div class="phone">${faculty.phone || "No phone"}</div>
          </div>
        </td>
        <td>
          <div class="date-info">
            ${formatDate(faculty.createdAt)}
          </div>
        </td>
        <td>
          <div class="action-buttons">
            <button class="action-btn view-btn" onclick="viewFaculty(${
              faculty.id
            })" title="View Profile">
              <i class="fas fa-eye"></i>
            </button>
            <button class="action-btn edit-btn" onclick="editFaculty(${
              faculty.id
            })" title="Edit Faculty">
              <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete-btn" onclick="deleteFaculty(${
              faculty.id
            })" title="Delete Faculty">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `
      )
      .join("");
  }

  // Update table info and pagination
  updateTableInfo(totalItems, startIndex, endIndex);
  updatePagination(totalPages);
}

// Generate faculty ID if not exists
function generateFacultyId() {
  const timestamp = Date.now().toString().slice(-6);
  return `FAC${timestamp}`;
}

// Update table info
function updateTableInfo(total, start, end) {
  const tableInfo = document.getElementById("tableInfo");
  if (tableInfo) {
    const showing = Math.min(end, total);
    tableInfo.textContent = `Showing ${
      start + 1
    }-${showing} of ${total} faculty members`;
  }
}

// Enhanced pagination
function updatePagination(totalPages) {
  const pagination = document.getElementById("pagination");
  if (!pagination || totalPages <= 1) {
    pagination.innerHTML = "";
    return;
  }

  let paginationHTML = "";

  // Previous button
  if (currentPage > 1) {
    paginationHTML += `
      <button class="pagination-btn" onclick="changePage(${
        currentPage - 1
      })" title="Previous Page">
        <i class="fas fa-chevron-left"></i>
      </button>
    `;
  }

  // Page numbers
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === currentPage ||
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      paginationHTML += `
        <button class="pagination-btn ${
          i === currentPage ? "active" : ""
        }" onclick="changePage(${i})">
          ${i}
        </button>
      `;
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      paginationHTML += '<span class="pagination-dots">...</span>';
    }
  }

  // Next button
  if (currentPage < totalPages) {
    paginationHTML += `
      <button class="pagination-btn" onclick="changePage(${
        currentPage + 1
      })" title="Next Page">
        <i class="fas fa-chevron-right"></i>
      </button>
    `;
  }

  pagination.innerHTML = paginationHTML;
}

// Change page
function changePage(page) {
  currentPage = page;
  renderFacultyTable();

  // Smooth scroll to table top
  const tableCard = document.querySelector(".table-card");
  if (tableCard) {
    tableCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Update statistics with enhanced calculations
function updateStats() {
  const totalCount = document.getElementById("totalFacultyCount");
  const newCount = document.getElementById("newFacultyCount");
  const departmentsCount = document.getElementById("departmentsCount");
  const avgExperienceCount = document.getElementById("avgExperienceCount");

  if (totalCount) {
    totalCount.textContent = currentFaculty.length;
    totalCount.classList.add("updated");
    setTimeout(() => totalCount.classList.remove("updated"), 500);
  }

  // Count new faculty (added in current month)
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const newFaculty = currentFaculty.filter((faculty) => {
    const createdDate = new Date(faculty.createdAt);
    return (
      createdDate.getMonth() === currentMonth &&
      createdDate.getFullYear() === currentYear
    );
  });

  if (newCount) {
    newCount.textContent = newFaculty.length;
    newCount.classList.add("updated");
    setTimeout(() => newCount.classList.remove("updated"), 500);
  }

  // Count unique departments
  const uniqueDepartments = [
    ...new Set(currentFaculty.map((faculty) => faculty.department)),
  ].filter((dept) => dept);
  if (departmentsCount) {
    departmentsCount.textContent = uniqueDepartments.length;
    departmentsCount.classList.add("updated");
    setTimeout(() => departmentsCount.classList.remove("updated"), 500);
  }

  // Calculate average experience
  const totalExperience = currentFaculty.reduce((sum, faculty) => {
    return sum + extractExperienceYears(faculty.experience);
  }, 0);
  const avgExperience =
    currentFaculty.length > 0
      ? Math.round(totalExperience / currentFaculty.length)
      : 0;
  if (avgExperienceCount) {
    avgExperienceCount.textContent = `${avgExperience}`;
    avgExperienceCount.classList.add("updated");
    setTimeout(() => avgExperienceCount.classList.remove("updated"), 500);
  }
}

// Open add faculty modal
function openAddFacultyModal() {
  editingFacultyId = null;
  const modal = document.getElementById("facultyModal");
  const modalTitle = document.getElementById("facultyModalTitle");
  const saveBtn = document.getElementById("saveFacultyBtn");

  if (modalTitle) modalTitle.textContent = "Add New Faculty Member";
  if (saveBtn)
    saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Faculty Member';

  const form = document.getElementById("facultyForm");
  if (form) form.reset();

  if (modal) modal.classList.add("show");
}

// Edit faculty
function editFaculty(facultyId) {
  const faculty = currentFaculty.find((f) => f.id === facultyId);
  if (!faculty) return;

  editingFacultyId = facultyId;
  const modal = document.getElementById("facultyModal");
  const modalTitle = document.getElementById("facultyModalTitle");
  const saveBtn = document.getElementById("saveFacultyBtn");

  if (modalTitle) modalTitle.textContent = "Edit Faculty Member";
  if (saveBtn)
    saveBtn.innerHTML = '<i class="fas fa-save"></i> Update Faculty Member';

  // Populate form with faculty data
  const fields = [
    "facultyName",
    "facultyEmail",
    "facultyPhone",
    "facultyDepartment",
    "facultyQualification",
    "facultyExperience",
    "facultySpecialization",
    "facultyGender",
    "facultyAddress",
  ];

  const fieldMap = {
    facultyName: "name",
    facultyEmail: "email",
    facultyPhone: "phone",
    facultyDepartment: "department",
    facultyQualification: "qualification",
    facultyExperience: "experience",
    facultySpecialization: "specialization",
    facultyGender: "gender",
    facultyAddress: "address",
  };

  fields.forEach((fieldId) => {
    const element = document.getElementById(fieldId);
    const dataKey = fieldMap[fieldId];
    if (element && faculty[dataKey] !== undefined) {
      element.value = faculty[dataKey] || "";
    }
  });

  if (modal) modal.classList.add("show");
}

// View faculty profile
function viewFaculty(facultyId) {
  const faculty = currentFaculty.find((f) => f.id === facultyId);
  if (!faculty) return;

  const profileModal = document.getElementById("profileModal");
  const profileContent = document.getElementById("facultyProfileContent");
  const editFromProfileBtn = document.getElementById("editFromProfileBtn");

  if (profileContent) {
    profileContent.innerHTML = `
      <div class="profile-header">
        <div class="profile-avatar-large">
          ${faculty.name ? faculty.name.charAt(0).toUpperCase() : "F"}
        </div>
        <div class="profile-details">
          <h2>${faculty.name || "Unknown Faculty"}</h2>
          <p class="profile-title">${faculty.qualification || "N/A"} - ${
      faculty.department || "Unknown Department"
    }</p>
          <p class="profile-specialization">${
            faculty.specialization || "General Faculty"
          }</p>
        </div>
      </div>
      
      <div class="profile-info-grid">
        <div class="info-item">
          <label>Employee ID</label>
          <span>${faculty.id || "N/A"}</span>
        </div>
        <div class="info-item">
          <label>Department</label>
          <span>${faculty.department || "Not specified"}</span>
        </div>
        <div class="info-item">
          <label>Qualification</label>
          <span>${faculty.qualification || "Not specified"}</span>
        </div>
        <div class="info-item">
          <label>Experience</label>
          <span>${faculty.experience || "Not specified"}</span>
        </div>
        <div class="info-item">
          <label>Email</label>
          <span>${faculty.email || "Not provided"}</span>
        </div>
        <div class="info-item">
          <label>Phone</label>
          <span>${faculty.phone || "Not provided"}</span>
        </div>
        <div class="info-item">
          <label>Gender</label>
          <span>${faculty.gender || "Not specified"}</span>
        </div>
        <div class="info-item">
          <label>Joined Date</label>
          <span>${formatDate(faculty.createdAt)}</span>
        </div>
        ${
          faculty.address
            ? `
          <div class="info-item full-width">
            <label>Address</label>
            <span>${faculty.address}</span>
          </div>
        `
            : ""
        }
      </div>
    `;
  }

  if (editFromProfileBtn) {
    editFromProfileBtn.onclick = () => {
      closeProfileModal();
      editFaculty(facultyId);
    };
  }

  if (profileModal) profileModal.classList.add("show");
}

// Delete faculty
function deleteFaculty(facultyId) {
  const faculty = currentFaculty.find((f) => f.id === facultyId);
  if (!faculty) return;

  const deleteModal = document.getElementById("deleteModal");
  const confirmBtn = document.getElementById("confirmDeleteBtn");

  if (deleteModal) deleteModal.classList.add("show");

  if (confirmBtn) {
    confirmBtn.onclick = () => {
      const result = storageManager.delete("faculty", facultyId);
      if (result.success) {
        showNotification("Faculty member deleted successfully!", "success");
        loadFacultyList();
        closeDeleteModal();
      } else {
        showNotification("Error deleting faculty: " + result.error, "error");
      }
    };
  }
}

// Modal functions
function closeFacultyModal() {
  const modal = document.getElementById("facultyModal");
  if (modal) modal.classList.remove("show");

  const form = document.getElementById("facultyForm");
  if (form) form.reset();

  editingFacultyId = null;
}

function closeDeleteModal() {
  const modal = document.getElementById("deleteModal");
  if (modal) modal.classList.remove("show");

  const confirmBtn = document.getElementById("confirmDeleteBtn");
  if (confirmBtn) confirmBtn.onclick = null;
}

function closeProfileModal() {
  const modal = document.getElementById("profileModal");
  if (modal) modal.classList.remove("show");
}

// Handle form submission
function handleFacultyFormSubmit(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const facultyData = Object.fromEntries(formData.entries());

  // Enhanced validation
  const requiredFields = [
    "name",
    "email",
    "phone",
    "department",
    "qualification",
    "experience",
  ];
  const missingFields = requiredFields.filter(
    (field) => !facultyData[field] || !facultyData[field].trim()
  );

  if (missingFields.length > 0) {
    showNotification(
      `Please fill in all required fields: ${missingFields.join(", ")}`,
      "error"
    );
    return;
  }

  // Enhanced email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(facultyData.email)) {
    showNotification("Please enter a valid email address", "error");
    return;
  }

  // Enhanced phone validation
  const phoneRegex = /^[\d\s\+\-\(\)]{10,15}$/;
  if (!phoneRegex.test(facultyData.phone.replace(/\D/g, ""))) {
    showNotification("Please enter a valid phone number", "error");
    return;
  }

  let result;

  if (editingFacultyId) {
    // Update existing faculty
    result = storageManager.update("faculty", editingFacultyId, facultyData);
    if (result.success) {
      showNotification("Faculty member updated successfully!", "success");
    }
  } else {
    // Check for duplicate email
    const existingFaculty = currentFaculty.find(
      (f) => f.email === facultyData.email
    );
    if (existingFaculty) {
      showNotification(
        "A faculty member with this email already exists",
        "error"
      );
      return;
    }

    // Add new faculty
    result = storageManager.create("faculty", facultyData);
    if (result.success) {
      showNotification("Faculty member added successfully!", "success");
    }
  }

  if (result.success) {
    loadFacultyList();
    closeFacultyModal();
  } else {
    showNotification("Error saving faculty: " + result.error, "error");
  }
}

// Utility functions
function toggleSelectAll() {
  const selectAllCheckbox = document.getElementById("selectAll");
  const checkboxes = document.querySelectorAll(".faculty-checkbox");

  if (selectAllCheckbox && checkboxes) {
    checkboxes.forEach((checkbox) => {
      checkbox.checked = selectAllCheckbox.checked;
    });
  }
}

function exportFaculty() {
  if (currentFaculty.length === 0) {
    showNotification("No faculty data to export", "warning");
    return;
  }

  try {
    storageManager.exportData("faculty");
    showNotification("Faculty data exported successfully!", "success");
  } catch (error) {
    showNotification("Error exporting data: " + error.message, "error");
  }
}

function refreshFacultyList() {
  showNotification("Refreshing faculty list...", "info");
  setTimeout(() => {
    loadFacultyList();
    clearFilters();
    showNotification("Faculty list refreshed successfully!", "success");
  }, 1000);
}

// Format date for display
function formatDate(dateString) {
  if (!dateString) return "N/A";

  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch (error) {
    return "Invalid Date";
  }
}

// Enhanced notification system
function showNotification(message, type = "info") {
  // Remove existing notifications
  const existingNotifications = document.querySelectorAll(
    ".notification-toast"
  );
  existingNotifications.forEach((notification) => notification.remove());

  const notification = document.createElement("div");
  notification.className = `notification-toast notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <i class="fas fa-${
        type === "success"
          ? "check-circle"
          : type === "error"
          ? "exclamation-circle"
          : type === "warning"
          ? "exclamation-triangle"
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
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-strong);
        z-index: 10000;
        padding: var(--space-lg);
        max-width: 400px;
        border-left: 4px solid;
        animation: slideInRight 0.3s ease-out;
        backdrop-filter: blur(10px);
      }
      .notification-success { 
        border-left-color: #10b981; 
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.05), rgba(16, 185, 129, 0.02));
      }
      .notification-error { 
        border-left-color: #ef4444; 
        background: linear-gradient(135deg, rgba(239, 68, 68, 0.05), rgba(239, 68, 68, 0.02));
      }
      .notification-warning { 
        border-left-color: #f59e0b; 
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.05), rgba(245, 158, 11, 0.02));
      }
      .notification-info { 
        border-left-color: #3b82f6; 
        background: linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(59, 130, 246, 0.02));
      }
      .notification-content {
        display: flex;
        align-items: center;
        gap: var(--space-md);
      }
      .notification-content i {
        font-size: 1.2rem;
        flex-shrink: 0;
      }
      .notification-success i { color: #10b981; }
      .notification-error i { color: #ef4444; }
      .notification-warning i { color: #f59e0b; }
      .notification-info i { color: #3b82f6; }
      .notification-close {
        position: absolute;
        top: var(--space-sm);
        right: var(--space-sm);
        background: none;
        border: none;
        font-size: 1.2rem;
        cursor: pointer;
        color: #9ca3af;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.2s ease;
      }
      .notification-close:hover { 
        color: #6b7280; 
        background: rgba(0, 0, 0, 0.05);
      }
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
      .stat-value.updated {
        animation: pulse 0.5s ease-in-out;
      }
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }
    `;
    document.head.appendChild(styles);
  }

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
window.openAddFacultyModal = openAddFacultyModal;
window.editFaculty = editFaculty;
window.viewFaculty = viewFaculty;
window.deleteFaculty = deleteFaculty;
window.closeFacultyModal = closeFacultyModal;
window.closeDeleteModal = closeDeleteModal;
window.closeProfileModal = closeProfileModal;
window.toggleSelectAll = toggleSelectAll;
window.exportFaculty = exportFaculty;
window.refreshFacultyList = refreshFacultyList;
window.clearFilters = clearFilters;
window.changePage = changePage;
