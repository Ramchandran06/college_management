document.addEventListener("DOMContentLoaded", () => {
  initializeStudentsPage();
});

// Global variables
let currentStudents = [];
let filteredStudents = [];
let currentPage = 1;
let itemsPerPage = 10;
let editingStudentId = null;

// Initialize the students page
function initializeStudentsPage() {
  loadStudentsList();
  loadCourseFilter();
  updateStats();
  setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
  // Search functionality
  const searchInput = document.getElementById("studentSearchInput");
  searchInput?.addEventListener("input", (e) => {
    searchStudents(e.target.value);
  });

  // Filter functionality
  const courseFilter = document.getElementById("courseFilter");
  const yearFilter = document.getElementById("yearFilter");

  courseFilter?.addEventListener("change", applyFilters);
  yearFilter?.addEventListener("change", applyFilters);

  // Form submission
  const studentForm = document.getElementById("studentForm");
  studentForm?.addEventListener("submit", handleStudentFormSubmit);

  // Mobile menu overlay
  const overlay = document.getElementById("overlay");
  overlay?.addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    sidebar?.classList.remove("open");
    overlay?.classList.remove("active");
  });
}

// Load students list from localStorage
function loadStudentsList() {
  currentStudents = storageManager.getAll("students");
  filteredStudents = [...currentStudents];
  renderStudentsTable();
  updateStats();
}

// Load course filter options
function loadCourseFilter() {
  const courseFilter = document.getElementById("courseFilter");
  if (!courseFilter) return;

  const courses = [
    ...new Set(currentStudents.map((student) => student.course)),
  ];
  courseFilter.innerHTML = '<option value="">All Courses</option>';

  courses.forEach((course) => {
    const option = document.createElement("option");
    option.value = course;
    option.textContent = course;
    courseFilter.appendChild(option);
  });
}

// Search students
function searchStudents(query) {
  if (!query.trim()) {
    filteredStudents = [...currentStudents];
  } else {
    const searchTerm = query.toLowerCase();
    filteredStudents = currentStudents.filter(
      (student) =>
        student.name.toLowerCase().includes(searchTerm) ||
        student.email.toLowerCase().includes(searchTerm) ||
        student.course.toLowerCase().includes(searchTerm) ||
        student.phone?.toLowerCase().includes(searchTerm) ||
        student.id.toString().includes(searchTerm)
    );
  }

  currentPage = 1;
  renderStudentsTable();
}

// Apply filters
function applyFilters() {
  const courseFilter = document.getElementById("courseFilter").value;
  const yearFilter = document.getElementById("yearFilter").value;
  const searchInput = document.getElementById("studentSearchInput").value;

  filteredStudents = currentStudents.filter((student) => {
    const matchesCourse = !courseFilter || student.course === courseFilter;
    const matchesYear = !yearFilter || student.year === yearFilter;

    let matchesSearch = true;
    if (searchInput.trim()) {
      const searchTerm = searchInput.toLowerCase();
      matchesSearch =
        student.name.toLowerCase().includes(searchTerm) ||
        student.email.toLowerCase().includes(searchTerm) ||
        student.course.toLowerCase().includes(searchTerm) ||
        student.phone?.toLowerCase().includes(searchTerm) ||
        student.id.toString().includes(searchTerm);
    }

    return matchesCourse && matchesYear && matchesSearch;
  });

  currentPage = 1;
  renderStudentsTable();
}

// Clear all filters
function clearFilters() {
  document.getElementById("courseFilter").value = "";
  document.getElementById("yearFilter").value = "";
  document.getElementById("studentSearchInput").value = "";

  filteredStudents = [...currentStudents];
  currentPage = 1;
  renderStudentsTable();
}

// Render students table
function renderStudentsTable() {
  const tableBody = document.getElementById("studentsTableBody");
  const emptyState = document.getElementById("emptyState");

  if (!tableBody) return;

  // Calculate pagination
  const totalItems = filteredStudents.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredStudents.slice(startIndex, endIndex);

  // Show/hide empty state
  if (filteredStudents.length === 0) {
    tableBody.innerHTML = "";
    emptyState.style.display = "flex";
    document.querySelector(".table-container").style.display = "none";
    document.querySelector(".table-footer").style.display = "none";
  } else {
    emptyState.style.display = "none";
    document.querySelector(".table-container").style.display = "block";
    document.querySelector(".table-footer").style.display = "flex";

    // Render table rows
    tableBody.innerHTML = currentItems
      .map(
        (student) => `
      <tr class="table-row" data-student-id="${student.id}">
        <td>
          <input type="checkbox" class="student-checkbox" value="${student.id}">
        </td>
        <td>
          <div class="student-id">${student.id}</div>
        </td>
        <td>
          <div class="student-info">
            <div class="student-avatar">
              ${student.name.charAt(0).toUpperCase()}
            </div>
            <div class="student-details">
              <div class="student-name">${student.name}</div>
              <div class="student-gender">${
                student.gender || "Not specified"
              }</div>
            </div>
          </div>
        </td>
        <td>
          <span class="course-badge">${student.course}</span>
        </td>
        <td>
          <span class="year-badge">${student.year}</span>
        </td>
        <td>
          <div class="contact-info">
            <div class="email">${student.email}</div>
          </div>
        </td>
        <td>
          <div class="contact-info">
            <div class="phone">${student.phone || "Not provided"}</div>
          </div>
        </td>
        <td>
          <div class="date-info">
            ${formatDate(student.createdAt)}
          </div>
        </td>
        <td>
          <div class="action-buttons">
            <button class="action-btn view-btn" onclick="viewStudent(${
              student.id
            })" title="View Details">
              <i class="fas fa-eye"></i>
            </button>
            <button class="action-btn edit-btn" onclick="editStudent(${
              student.id
            })" title="Edit Student">
              <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete-btn" onclick="deleteStudent(${
              student.id
            })" title="Delete Student">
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

// Update table info
function updateTableInfo(total, start, end) {
  const tableInfo = document.getElementById("tableInfo");
  if (tableInfo) {
    const showing = Math.min(end, total);
    tableInfo.textContent = `Showing ${
      start + 1
    }-${showing} of ${total} students`;
  }
}

// Update pagination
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
      <button class="pagination-btn" onclick="changePage(${currentPage - 1})">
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
      <button class="pagination-btn" onclick="changePage(${currentPage + 1})">
        <i class="fas fa-chevron-right"></i>
      </button>
    `;
  }

  pagination.innerHTML = paginationHTML;
}

// Change page
function changePage(page) {
  currentPage = page;
  renderStudentsTable();
}

// Update statistics
function updateStats() {
  const totalCount = document.getElementById("totalStudentsCount");
  const newCount = document.getElementById("newStudentsCount");
  const coursesCount = document.getElementById("coursesCount");

  if (totalCount) totalCount.textContent = currentStudents.length;

  // Count new students (added in current month)
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const newStudents = currentStudents.filter((student) => {
    const createdDate = new Date(student.createdAt);
    return (
      createdDate.getMonth() === currentMonth &&
      createdDate.getFullYear() === currentYear
    );
  });

  if (newCount) newCount.textContent = newStudents.length;

  // Count unique courses
  const uniqueCourses = [
    ...new Set(currentStudents.map((student) => student.course)),
  ];
  if (coursesCount) coursesCount.textContent = uniqueCourses.length;
}

// Open add student modal
function openAddStudentModal() {
  editingStudentId = null;
  const modal = document.getElementById("studentModal");
  const modalTitle = document.getElementById("studentModalTitle");
  const saveBtn = document.getElementById("saveStudentBtn");

  modalTitle.textContent = "Add New Student";
  saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Student';

  document.getElementById("studentForm").reset();
  modal.classList.add("show");
}

// Edit student
function editStudent(studentId) {
  const student = currentStudents.find((s) => s.id === studentId);
  if (!student) return;

  editingStudentId = studentId;
  const modal = document.getElementById("studentModal");
  const modalTitle = document.getElementById("studentModalTitle");
  const saveBtn = document.getElementById("saveStudentBtn");

  modalTitle.textContent = "Edit Student";
  saveBtn.innerHTML = '<i class="fas fa-save"></i> Update Student';

  // Populate form with student data
  document.getElementById("studentName").value = student.name || "";
  document.getElementById("studentEmail").value = student.email || "";
  document.getElementById("studentPhone").value = student.phone || "";
  document.getElementById("studentCourse").value = student.course || "";
  document.getElementById("studentYear").value = student.year || "";
  document.getElementById("studentGender").value = student.gender || "";
  document.getElementById("studentAddress").value = student.address || "";

  modal.classList.add("show");
}

// View student details (placeholder)
function viewStudent(studentId) {
  const student = currentStudents.find((s) => s.id === studentId);
  if (!student) return;

  showNotification(`Viewing details for ${student.name}`, "info");
  // You can implement a detailed view modal here
}

// Delete student
function deleteStudent(studentId) {
  const student = currentStudents.find((s) => s.id === studentId);
  if (!student) return;

  const deleteModal = document.getElementById("deleteModal");
  const confirmBtn = document.getElementById("confirmDeleteBtn");

  deleteModal.classList.add("show");

  confirmBtn.onclick = () => {
    const result = storageManager.delete("students", studentId);
    if (result.success) {
      showNotification("Student deleted successfully!", "success");
      loadStudentsList();
      closeDeleteModal();
    } else {
      showNotification("Error deleting student: " + result.error, "error");
    }
  };
}

// Close student modal
function closeStudentModal() {
  const modal = document.getElementById("studentModal");
  modal.classList.remove("show");
  document.getElementById("studentForm").reset();
  editingStudentId = null;
}

// Close delete modal
function closeDeleteModal() {
  const modal = document.getElementById("deleteModal");
  modal.classList.remove("show");
  document.getElementById("confirmDeleteBtn").onclick = null;
}

// Handle student form submission
function handleStudentFormSubmit(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const studentData = Object.fromEntries(formData.entries());

  // Validation
  if (
    !studentData.name ||
    !studentData.email ||
    !studentData.phone ||
    !studentData.course ||
    !studentData.year
  ) {
    showNotification("Please fill in all required fields", "error");
    return;
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(studentData.email)) {
    showNotification("Please enter a valid email address", "error");
    return;
  }

  // Phone validation
  const phoneRegex = /^\d{10}$/;
  if (!phoneRegex.test(studentData.phone.replace(/\D/g, ""))) {
    showNotification("Please enter a valid 10-digit phone number", "error");
    return;
  }

  let result;

  if (editingStudentId) {
    // Update existing student
    result = storageManager.update("students", editingStudentId, studentData);
    if (result.success) {
      showNotification("Student updated successfully!", "success");
    }
  } else {
    // Check for duplicate email
    const existingStudent = currentStudents.find(
      (s) => s.email === studentData.email
    );
    if (existingStudent) {
      showNotification("A student with this email already exists", "error");
      return;
    }

    // Add new student
    result = storageManager.create("students", studentData);
    if (result.success) {
      showNotification("Student added successfully!", "success");
    }
  }

  if (result.success) {
    loadStudentsList();
    closeStudentModal();
  } else {
    showNotification("Error saving student: " + result.error, "error");
  }
}

// Toggle select all checkboxes
function toggleSelectAll() {
  const selectAllCheckbox = document.getElementById("selectAll");
  const checkboxes = document.querySelectorAll(".student-checkbox");

  checkboxes.forEach((checkbox) => {
    checkbox.checked = selectAllCheckbox.checked;
  });
}

// Export students data
function exportStudents() {
  if (currentStudents.length === 0) {
    showNotification("No students to export", "warning");
    return;
  }

  storageManager.exportData("students");
}

// Refresh students list
function refreshStudentsList() {
  showNotification("Refreshing students list...", "info");
  setTimeout(() => {
    loadStudentsList();
    clearFilters();
    showNotification("Students list refreshed!", "success");
  }, 1000);
}

// Format date for display
function formatDate(dateString) {
  if (!dateString) return "N/A";

  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Show notification function (reusing from dashboard)
function showNotification(message, type = "info") {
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
      .notification-warning { border-left-color: var(--warning-color); }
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
      .notification-warning i { color: var(--warning-color); }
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

  document.body.appendChild(notification);

  setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = "slideInRight 0.3s ease-out reverse";
      setTimeout(() => notification.remove(), 300);
    }
  }, 5000);
}

// Make functions globally available
window.openAddStudentModal = openAddStudentModal;
window.editStudent = editStudent;
window.viewStudent = viewStudent;
window.deleteStudent = deleteStudent;
window.closeStudentModal = closeStudentModal;
window.closeDeleteModal = closeDeleteModal;
window.toggleSelectAll = toggleSelectAll;
window.exportStudents = exportStudents;
window.refreshStudentsList = refreshStudentsList;
window.clearFilters = clearFilters;
window.changePage = changePage;
