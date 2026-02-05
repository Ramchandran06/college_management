// Enhanced Courses JavaScript with Ultra Modern Features

document.addEventListener("DOMContentLoaded", () => {
  initializeCoursesPage();
});

// Global variables
let currentCourses = [];
let filteredCourses = [];
let currentPage = 1;
let itemsPerPage = 10;
let editingCourseId = null;

// Initialize the courses page
function initializeCoursesPage() {
  loadCoursesList();
  loadFilterOptions();
  updateStats();
  setupEventListeners();
  loadSampleData(); // Load sample data if empty
}

// Load sample data for demonstration
function loadSampleData() {
  const existingCourses = storageManager.getAll("courses");
  if (existingCourses.length === 0) {
    const sampleCourses = [
      {
        id: 1,
        name: "Bachelor of Science in Computer Science",
        code: "CS-101",
        degreeType: "Bachelor",
        department: "Computer Science",
        duration: "3",
        subjects:
          "Data Structures, Algorithms, Web Development, Database Systems, Software Engineering, Operating Systems",
        maxEnrollment: 60,
        currentEnrollment: 45,
        description:
          "Comprehensive program covering modern computer science concepts and practical applications",
        createdAt: new Date("2024-08-15").toISOString(),
      },
      {
        id: 2,
        name: "Bachelor of Commerce",
        code: "COMM-201",
        degreeType: "Bachelor",
        department: "Commerce",
        duration: "3",
        subjects:
          "Financial Accounting, Corporate Law, Business Management, Economics, Marketing, Statistics",
        maxEnrollment: 80,
        currentEnrollment: 72,
        description:
          "Business and commerce program focusing on practical skills and industry knowledge",
        createdAt: new Date("2024-07-20").toISOString(),
      },
      {
        id: 3,
        name: "Bachelor of Arts in English Literature",
        code: "ENG-301",
        degreeType: "Bachelor",
        department: "English",
        duration: "3",
        subjects:
          "British Literature, American Literature, Modern Poetry, Creative Writing, Linguistics, Literary Criticism",
        maxEnrollment: 40,
        currentEnrollment: 28,
        description:
          "Literary studies program exploring classical and contemporary works",
        createdAt: new Date("2024-09-01").toISOString(),
      },
      {
        id: 4,
        name: "Master of Business Administration",
        code: "MBA-401",
        degreeType: "Master",
        department: "Management",
        duration: "2",
        subjects:
          "Strategic Management, Finance, Marketing, Operations, Human Resources, Business Analytics",
        maxEnrollment: 30,
        currentEnrollment: 25,
        description:
          "Advanced business management program for leadership development",
        createdAt: new Date("2024-06-10").toISOString(),
      },
      {
        id: 5,
        name: "Diploma in Digital Marketing",
        code: "DM-501",
        degreeType: "Diploma",
        department: "Management",
        duration: "1",
        subjects:
          "SEO, Social Media Marketing, Content Marketing, Google Analytics, Email Marketing, PPC Advertising",
        maxEnrollment: 25,
        currentEnrollment: 18,
        description:
          "Practical digital marketing skills for modern business needs",
        createdAt: new Date("2024-08-25").toISOString(),
      },
    ];

    sampleCourses.forEach((course) => {
      storageManager.create("courses", course);
    });
  }
}

// Setup event listeners
function setupEventListeners() {
  const searchInput = document.getElementById("courseSearchInput");
  searchInput?.addEventListener("input", (e) => {
    searchCourses(e.target.value);
  });

  const degreeFilter = document.getElementById("degreeFilter");
  const durationFilter = document.getElementById("durationFilter");

  degreeFilter?.addEventListener("change", applyFilters);
  durationFilter?.addEventListener("change", applyFilters);

  const courseForm = document.getElementById("courseForm");
  courseForm?.addEventListener("submit", handleCourseFormSubmit);

  const overlay = document.getElementById("overlay");
  overlay?.addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    sidebar?.classList.remove("open");
    overlay?.classList.remove("active");
  });
}

// Load courses list from localStorage
function loadCoursesList() {
  currentCourses = storageManager.getAll("courses");
  filteredCourses = [...currentCourses];
  renderCoursesTable();
  updateStats();
}

// Load filter options
function loadFilterOptions() {
  // Filter options are static for courses
  // Could be dynamic based on existing data if needed
}

// Search courses
function searchCourses(query) {
  if (!query.trim()) {
    filteredCourses = [...currentCourses];
  } else {
    const searchTerm = query.toLowerCase();
    filteredCourses = currentCourses.filter(
      (course) =>
        course.name.toLowerCase().includes(searchTerm) ||
        course.code.toLowerCase().includes(searchTerm) ||
        course.department?.toLowerCase().includes(searchTerm) ||
        course.degreeType?.toLowerCase().includes(searchTerm) ||
        course.subjects?.toLowerCase().includes(searchTerm) ||
        course.description?.toLowerCase().includes(searchTerm)
    );
  }

  currentPage = 1;
  renderCoursesTable();
}

// Apply filters
function applyFilters() {
  const degreeFilter = document.getElementById("degreeFilter").value;
  const durationFilter = document.getElementById("durationFilter").value;
  const searchInput = document.getElementById("courseSearchInput").value;

  filteredCourses = currentCourses.filter((course) => {
    const matchesDegree = !degreeFilter || course.degreeType === degreeFilter;
    const matchesDuration =
      !durationFilter || course.duration === durationFilter;

    let matchesSearch = true;
    if (searchInput.trim()) {
      const searchTerm = searchInput.toLowerCase();
      matchesSearch =
        course.name.toLowerCase().includes(searchTerm) ||
        course.code.toLowerCase().includes(searchTerm) ||
        course.department?.toLowerCase().includes(searchTerm) ||
        course.degreeType?.toLowerCase().includes(searchTerm) ||
        course.subjects?.toLowerCase().includes(searchTerm) ||
        course.description?.toLowerCase().includes(searchTerm);
    }

    return matchesDegree && matchesDuration && matchesSearch;
  });

  currentPage = 1;
  renderCoursesTable();
}

// Clear all filters
function clearFilters() {
  document.getElementById("degreeFilter").value = "";
  document.getElementById("durationFilter").value = "";
  document.getElementById("courseSearchInput").value = "";

  filteredCourses = [...currentCourses];
  currentPage = 1;
  renderCoursesTable();
}

// Render courses table
function renderCoursesTable() {
  const tableBody = document.getElementById("coursesTableBody");
  const emptyState = document.getElementById("emptyState");
  const tableContainer = document.querySelector(".table-container");
  const tableFooter = document.querySelector(".table-footer");

  if (!tableBody) return;

  // Calculate pagination
  const totalItems = filteredCourses.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredCourses.slice(startIndex, endIndex);

  // Show/hide empty state
  if (filteredCourses.length === 0) {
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
        (course) => `
      <tr class="table-row" data-course-id="${course.id}">
        <td>
          <input type="checkbox" class="course-checkbox" value="${course.id}">
        </td>
        <td>
          <div class="course-code">${course.code || generateCourseCode()}</div>
        </td>
        <td>
          <div class="course-info">
            <div class="course-icon">
              <i class="fas fa-graduation-cap"></i>
            </div>
            <div class="course-details">
              <div class="course-name">${course.name || "Unknown Course"}</div>
              <div class="course-department">${
                course.department || "General"
              }</div>
            </div>
          </div>
        </td>
        <td>
          <span class="degree-badge">${course.degreeType || "N/A"}</span>
        </td>
        <td>
          <span class="duration-badge">${course.duration || "0"} ${
          course.duration == "1" ? "Year" : "Years"
        }</span>
        </td>
        <td>
          <div class="subjects-display">
            ${renderSubjects(course.subjects)}
          </div>
        </td>
        <td>
          <span class="enrollment-badge">
            ${course.currentEnrollment || 0}/${course.maxEnrollment || 0}
          </span>
        </td>
        <td>
          <div class="action-buttons">
            <button class="action-btn view-btn" onclick="viewCourse(${
              course.id
            })" title="View Details">
              <i class="fas fa-eye"></i>
            </button>
            <button class="action-btn edit-btn" onclick="editCourse(${
              course.id
            })" title="Edit Course">
              <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete-btn" onclick="deleteCourse(${
              course.id
            })" title="Delete Course">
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

// Render subjects with smart display
function renderSubjects(subjectsStr) {
  if (!subjectsStr) return '<span class="subjects-count">No subjects</span>';

  const subjects = subjectsStr.split(",").map((s) => s.trim());
  if (subjects.length <= 3) {
    return subjects
      .map((subject) => `<span class="subject-tag">${subject}</span>`)
      .join("");
  } else {
    const visibleSubjects = subjects.slice(0, 2);
    const remainingCount = subjects.length - 2;
    return (
      visibleSubjects
        .map((subject) => `<span class="subject-tag">${subject}</span>`)
        .join("") +
      `<span class="subjects-count" onclick="showAllSubjects('${subjectsStr}')">+${remainingCount} more</span>`
    );
  }
}

// Show all subjects in modal
function showAllSubjects(subjectsStr) {
  const subjects = subjectsStr.split(",").map((s) => s.trim());
  showNotification(`All Subjects: ${subjects.join(", ")}`, "info");
}

// Generate course code if not exists
function generateCourseCode() {
  const timestamp = Date.now().toString().slice(-4);
  return `CRS${timestamp}`;
}

// Update table info
function updateTableInfo(total, start, end) {
  const tableInfo = document.getElementById("tableInfo");
  if (tableInfo) {
    const showing = Math.min(end, total);
    tableInfo.textContent = `Showing ${
      start + 1
    }-${showing} of ${total} courses`;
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
  renderCoursesTable();

  // Smooth scroll to table top
  const tableCard = document.querySelector(".table-card");
  if (tableCard) {
    tableCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Update statistics
function updateStats() {
  const totalCount = document.getElementById("totalCoursesCount");
  const subjectsCount = document.getElementById("totalSubjectsCount");
  const degreeTypesCount = document.getElementById("degreeTypesCount");
  const avgDurationCount = document.getElementById("avgDurationCount");

  if (totalCount) {
    totalCount.textContent = currentCourses.length;
    totalCount.classList.add("updated");
    setTimeout(() => totalCount.classList.remove("updated"), 500);
  }

  // Count total subjects
  const allSubjects = currentCourses.reduce((acc, course) => {
    if (course.subjects) {
      const subjects = course.subjects.split(",").map((s) => s.trim());
      return acc + subjects.length;
    }
    return acc;
  }, 0);

  if (subjectsCount) {
    subjectsCount.textContent = allSubjects;
    subjectsCount.classList.add("updated");
    setTimeout(() => subjectsCount.classList.remove("updated"), 500);
  }

  // Count unique degree types
  const uniqueDegreeTypes = [
    ...new Set(currentCourses.map((course) => course.degreeType)),
  ].filter((type) => type);
  if (degreeTypesCount) {
    degreeTypesCount.textContent = uniqueDegreeTypes.length;
    degreeTypesCount.classList.add("updated");
    setTimeout(() => degreeTypesCount.classList.remove("updated"), 500);
  }

  // Calculate average duration
  const totalDuration = currentCourses.reduce((sum, course) => {
    return sum + (parseInt(course.duration) || 0);
  }, 0);
  const avgDuration =
    currentCourses.length > 0
      ? Math.round(totalDuration / currentCourses.length)
      : 0;
  if (avgDurationCount) {
    avgDurationCount.textContent = `${avgDuration}`;
    avgDurationCount.classList.add("updated");
    setTimeout(() => avgDurationCount.classList.remove("updated"), 500);
  }
}

// Open add course modal
function openAddCourseModal() {
  editingCourseId = null;
  const modal = document.getElementById("courseModal");
  const modalTitle = document.getElementById("courseModalTitle");
  const saveBtn = document.getElementById("saveCourseBtn");

  if (modalTitle) modalTitle.textContent = "Add New Course";
  if (saveBtn) saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Course';

  const form = document.getElementById("courseForm");
  if (form) form.reset();

  if (modal) modal.classList.add("show");
}

// Edit course
function editCourse(courseId) {
  const course = currentCourses.find((c) => c.id === courseId);
  if (!course) return;

  editingCourseId = courseId;
  const modal = document.getElementById("courseModal");
  const modalTitle = document.getElementById("courseModalTitle");
  const saveBtn = document.getElementById("saveCourseBtn");

  if (modalTitle) modalTitle.textContent = "Edit Course";
  if (saveBtn) saveBtn.innerHTML = '<i class="fas fa-save"></i> Update Course';

  // Populate form with course data
  const fields = [
    "courseName",
    "courseCode",
    "degreeType",
    "duration",
    "department",
    "maxEnrollment",
    "subjects",
    "description",
  ];

  const fieldMap = {
    courseName: "name",
    courseCode: "code",
    degreeType: "degreeType",
    duration: "duration",
    department: "department",
    maxEnrollment: "maxEnrollment",
    subjects: "subjects",
    description: "description",
  };

  fields.forEach((fieldId) => {
    const element = document.getElementById(fieldId);
    const dataKey = fieldMap[fieldId];
    if (element && course[dataKey] !== undefined) {
      element.value = course[dataKey] || "";
    }
  });

  if (modal) modal.classList.add("show");
}

// View course details
function viewCourse(courseId) {
  const course = currentCourses.find((c) => c.id === courseId);
  if (!course) return;

  const detailsModal = document.getElementById("detailsModal");
  const detailsContent = document.getElementById("courseDetailsContent");
  const editFromDetailsBtn = document.getElementById("editFromDetailsBtn");

  if (detailsContent) {
    detailsContent.innerHTML = `
      <div class="profile-header">
        <div class="profile-icon-large">
          <i class="fas fa-graduation-cap"></i>
        </div>
        <div class="profile-details">
          <h2>${course.name || "Unknown Course"}</h2>
          <p class="profile-title">${course.degreeType || "N/A"} - ${
      course.duration || "0"
    } ${course.duration == "1" ? "Year" : "Years"}</p>
          <p class="profile-department">${
            course.department || "General Department"
          }</p>
        </div>
      </div>
      
      <div class="profile-info-grid">
        <div class="info-item">
          <label>Course Code</label>
          <span>${course.code || "N/A"}</span>
        </div>
        <div class="info-item">
          <label>Department</label>
          <span>${course.department || "Not specified"}</span>
        </div>
        <div class="info-item">
          <label>Degree Type</label>
          <span>${course.degreeType || "Not specified"}</span>
        </div>
        <div class="info-item">
          <label>Duration</label>
          <span>${course.duration || "0"} ${
      course.duration == "1" ? "Year" : "Years"
    }</span>
        </div>
        <div class="info-item">
          <label>Max Enrollment</label>
          <span>${course.maxEnrollment || "Not specified"}</span>
        </div>
        <div class="info-item">
          <label>Current Enrollment</label>
          <span>${course.currentEnrollment || 0}/${
      course.maxEnrollment || 0
    }</span>
        </div>
        <div class="info-item">
          <label>Created Date</label>
          <span>${formatDate(course.createdAt)}</span>
        </div>
        <div class="info-item">
          <label>Status</label>
          <span class="status-active">Active</span>
        </div>
        ${
          course.subjects
            ? `
          <div class="info-item full-width">
            <label>Subjects/Modules</label>
            <span>${course.subjects}</span>
          </div>
        `
            : ""
        }
        ${
          course.description
            ? `
          <div class="info-item full-width">
            <label>Description</label>
            <span>${course.description}</span>
          </div>
        `
            : ""
        }
      </div>
    `;
  }

  if (editFromDetailsBtn) {
    editFromDetailsBtn.onclick = () => {
      closeDetailsModal();
      editCourse(courseId);
    };
  }

  if (detailsModal) detailsModal.classList.add("show");
}

// Delete course
function deleteCourse(courseId) {
  const course = currentCourses.find((c) => c.id === courseId);
  if (!course) return;

  const deleteModal = document.getElementById("deleteModal");
  const confirmBtn = document.getElementById("confirmDeleteBtn");

  if (deleteModal) deleteModal.classList.add("show");

  if (confirmBtn) {
    confirmBtn.onclick = () => {
      const result = storageManager.delete("courses", courseId);
      if (result.success) {
        showNotification("Course deleted successfully!", "success");
        loadCoursesList();
        closeDeleteModal();
      } else {
        showNotification("Error deleting course: " + result.error, "error");
      }
    };
  }
}

// Modal functions
function closeCourseModal() {
  const modal = document.getElementById("courseModal");
  if (modal) modal.classList.remove("show");

  const form = document.getElementById("courseForm");
  if (form) form.reset();

  editingCourseId = null;
}

function closeDeleteModal() {
  const modal = document.getElementById("deleteModal");
  if (modal) modal.classList.remove("show");

  const confirmBtn = document.getElementById("confirmDeleteBtn");
  if (confirmBtn) confirmBtn.onclick = null;
}

function closeDetailsModal() {
  const modal = document.getElementById("detailsModal");
  if (modal) modal.classList.remove("show");
}

// Handle form submission
function handleCourseFormSubmit(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const courseData = Object.fromEntries(formData.entries());

  // Enhanced validation
  const requiredFields = ["name", "code", "degreeType", "duration", "subjects"];
  const missingFields = requiredFields.filter(
    (field) => !courseData[field] || !courseData[field].trim()
  );

  if (missingFields.length > 0) {
    showNotification(
      `Please fill in all required fields: ${missingFields.join(", ")}`,
      "error"
    );
    return;
  }

  // Validate course code format
  if (!/^[A-Z]{2,4}-\d{3}$/.test(courseData.code)) {
    showNotification("Course code should be in format: ABC-123", "error");
    return;
  }

  // Add current enrollment if not editing
  if (!editingCourseId) {
    courseData.currentEnrollment = 0;
  }

  let result;

  if (editingCourseId) {
    // Update existing course
    result = storageManager.update("courses", editingCourseId, courseData);
    if (result.success) {
      showNotification("Course updated successfully!", "success");
    }
  } else {
    // Check for duplicate course code
    const existingCourse = currentCourses.find(
      (c) => c.code === courseData.code
    );
    if (existingCourse) {
      showNotification("A course with this code already exists", "error");
      return;
    }

    // Add new course
    result = storageManager.create("courses", courseData);
    if (result.success) {
      showNotification("Course added successfully!", "success");
    }
  }

  if (result.success) {
    loadCoursesList();
    closeCourseModal();
  } else {
    showNotification("Error saving course: " + result.error, "error");
  }
}

// Utility functions
function toggleSelectAll() {
  const selectAllCheckbox = document.getElementById("selectAll");
  const checkboxes = document.querySelectorAll(".course-checkbox");

  if (selectAllCheckbox && checkboxes) {
    checkboxes.forEach((checkbox) => {
      checkbox.checked = selectAllCheckbox.checked;
    });
  }
}

function exportCourses() {
  if (currentCourses.length === 0) {
    showNotification("No courses data to export", "warning");
    return;
  }

  try {
    storageManager.exportData("courses");
    showNotification("Courses data exported successfully!", "success");
  } catch (error) {
    showNotification("Error exporting data: " + error.message, "error");
  }
}

function refreshCoursesList() {
  showNotification("Refreshing courses list...", "info");
  setTimeout(() => {
    loadCoursesList();
    clearFilters();
    showNotification("Courses list refreshed successfully!", "success");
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
window.openAddCourseModal = openAddCourseModal;
window.editCourse = editCourse;
window.viewCourse = viewCourse;
window.deleteCourse = deleteCourse;
window.closeCourseModal = closeCourseModal;
window.closeDeleteModal = closeDeleteModal;
window.closeDetailsModal = closeDetailsModal;
window.toggleSelectAll = toggleSelectAll;
window.exportCourses = exportCourses;
window.refreshCoursesList = refreshCoursesList;
window.clearFilters = clearFilters;
window.changePage = changePage;
window.showAllSubjects = showAllSubjects;
