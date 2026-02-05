// Enhanced Attendance JavaScript with Ultra Modern Features

document.addEventListener("DOMContentLoaded", () => {
  initializeAttendancePage();
});

// Global variables
let currentAttendance = [];
let filteredAttendance = [];
let currentPage = 1;
let itemsPerPage = 10;
let selectedStudents = [];

// Initialize the attendance page
function initializeAttendancePage() {
  loadAttendanceData();
  loadFilterOptions();
  updateStats();
  setupEventListeners();
  setTodayDate();
  loadSampleData(); // Load sample data if empty
}

// Set today's date as default
function setTodayDate() {
  const today = new Date().toISOString().split("T")[0];
  const dateInput = document.getElementById("attendanceDate");
  const modalDateInput = document.getElementById("modalDateSelect");

  if (dateInput) dateInput.value = today;
  if (modalDateInput) modalDateInput.value = today;
}

// Load sample data for demonstration
function loadSampleData() {
  const existingStudents = storageManager.getAll("students");
  const existingAttendance = storageManager.getAll("attendance");

  // Create sample students if none exist
  if (existingStudents.length === 0) {
    const sampleStudents = [
      {
        id: 1,
        name: "Dharma Raj",
        studentId: "2023001",
        course: "B.Sc.Computer Science",
        class: "3rd Year",
        email: "dharma.raj@college.edu",
        phone: "9876543210",
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        name: "Raji ",
        studentId: "2023002",
        course: "B.Com",
        class: "2nd Year",
        email: "raji.k@college.edu",
        phone: "9876543211",
        createdAt: new Date().toISOString(),
      },
      {
        id: 3,
        name: "Ram Kumar",
        studentId: "2023003",
        course: "B.A. English",
        class: "1st Year",
        email: "ram.kumar@college.edu",
        phone: "9876543212",
        createdAt: new Date().toISOString(),
      },
      {
        id: 4,
        name: "Kathir Vel",
        studentId: "2023004",
        course: "B.Sc.Computer Science",
        class: "2nd Year",
        email: "kathir.vel@college.edu",
        phone: "9876543213",
        createdAt: new Date().toISOString(),
      },
      {
        id: 5,
        name: "Karthi",
        studentId: "2023005",
        course: "B.Com",
        class: "1st Year",
        email: "karthi.k@college.edu",
        phone: "9876543214",
        createdAt: new Date().toISOString(),
      },
      {
        id: 6,
        name: "Chandran S",
        studentId: "2023006",
        course: "B.A. English",
        class: "3rd Year",
        email: "chandran.s@college.edu",
        phone: "9876543215",
        createdAt: new Date().toISOString(),
      },
    ];

    sampleStudents.forEach((student) => {
      storageManager.create("students", student);
    });
  }

  // Create sample attendance if none exist
  if (existingAttendance.length === 0) {
    const today = new Date().toISOString().split("T")[0];
    const students = storageManager.getAll("students");

    const sampleAttendance = students.map((student, index) => ({
      id: index + 1,
      studentId: student.studentId,
      studentName: student.name,
      course: student.course,
      class: student.class,
      date: today,
      timeSlot: "morning",
      status: index % 3 === 0 ? "Present" : index % 3 === 1 ? "Absent" : "Late",
      timeIn:
        index % 3 === 0 ? "09:15:00" : index % 3 === 2 ? "09:45:00" : null,
      remarks: "",
      createdAt: new Date().toISOString(),
    }));

    sampleAttendance.forEach((attendance) => {
      storageManager.create("attendance", attendance);
    });
  }
}

// Setup event listeners
function setupEventListeners() {
  const attendanceDate = document.getElementById("attendanceDate");
  const timeSlot = document.getElementById("timeSlot");
  const courseFilter = document.getElementById("courseFilter");
  const classFilter = document.getElementById("classFilter");

  attendanceDate?.addEventListener("change", applyFilters);
  timeSlot?.addEventListener("change", applyFilters);
  courseFilter?.addEventListener("change", applyFilters);
  classFilter?.addEventListener("change", applyFilters);

  const attendanceForm = document.getElementById("attendanceForm");
  attendanceForm?.addEventListener("submit", handleAttendanceFormSubmit);

  const overlay = document.getElementById("overlay");
  overlay?.addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    sidebar?.classList.remove("open");
    overlay?.classList.remove("active");
  });
}

// Load attendance data from localStorage
function loadAttendanceData() {
  currentAttendance = storageManager.getAll("attendance");
  filteredAttendance = [...currentAttendance];
  renderAttendanceTable();
  updateStats();
}

// Load filter options
function loadFilterOptions() {
  const courseFilter = document.getElementById("courseFilter");
  const modalCourseSelect = document.getElementById("modalCourseSelect");

  if (courseFilter || modalCourseSelect) {
    const students = storageManager.getAll("students");
    const courses = [
      ...new Set(students.map((student) => student.course)),
    ].filter((course) => course);

    const courseOptions = courses
      .map((course) => `<option value="${course}">${course}</option>`)
      .join("");

    if (courseFilter) {
      courseFilter.innerHTML =
        '<option value="all">All Courses</option>' + courseOptions;
    }

    if (modalCourseSelect) {
      modalCourseSelect.innerHTML =
        '<option value="">Select Course</option>' + courseOptions;
    }
  }
}

function applyFilters() {
  const selectedDate = document.getElementById("attendanceDate")?.value;
  const selectedTimeSlot = document.getElementById("timeSlot")?.value || "all";
  const selectedCourse =
    document.getElementById("courseFilter")?.value || "all";
  const selectedClass = document.getElementById("classFilter")?.value || "all";

  filteredAttendance = currentAttendance.filter((record) => {
    const matchesDate = !selectedDate || record.date === selectedDate;
    const matchesTimeSlot =
      selectedTimeSlot === "all" || record.timeSlot === selectedTimeSlot;
    const matchesCourse =
      selectedCourse === "all" || record.course === selectedCourse;
    const matchesClass =
      selectedClass === "all" || record.class === selectedClass;

    return matchesDate && matchesTimeSlot && matchesCourse && matchesClass;
  });

  currentPage = 1;
  renderAttendanceTable();
  updateStats();
}

// Clear all filters
function clearFilters() {
  const today = new Date().toISOString().split("T")[0];

  document.getElementById("attendanceDate").value = today;
  document.getElementById("timeSlot").value = "all";
  document.getElementById("courseFilter").value = "all";
  document.getElementById("classFilter").value = "all";

  filteredAttendance = [...currentAttendance];
  currentPage = 1;
  renderAttendanceTable();
  updateStats();
}

// Render attendance table
function renderAttendanceTable() {
  const tableBody = document.getElementById("attendanceTableBody");
  const emptyState = document.getElementById("emptyState");
  const tableContainer = document.querySelector(".table-container");
  const tableFooter = document.querySelector(".table-footer");

  if (!tableBody) return;

  // Calculate pagination
  const totalItems = filteredAttendance.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredAttendance.slice(startIndex, endIndex);

  // Show/hide empty state
  if (filteredAttendance.length === 0) {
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
        (record) => `
      <tr class="table-row" data-record-id="${record.id}">
       
        <td>
          <div class="student-id">${record.studentId || "N/A"}</div>
        </td>
        <td>
          <div class="student-info">
            <div class="student-avatar">
              ${
                record.studentName
                  ? record.studentName.charAt(0).toUpperCase()
                  : "S"
              }
            </div>
            <div class="student-details">
              <div class="student-name">${
                record.studentName || "Unknown Student"
              }</div>
              <div class="student-email">${getStudentEmail(
                record.studentId
              )}</div>
            </div>
          </div>
        </td>
        <td>
          <span class="course-badge">${record.course || "N/A"}</span>
        </td>
        <td>
          <span class="class-badge">${record.class || "N/A"}</span>
        </td>
        <td>
          <span class="time-badge">${record.timeIn || "--:--"}</span>
        </td>
        <td>
          <span class="status-badge status-${record.status.toLowerCase()}">${
          record.status
        }</span>
        </td>
        <td>
          <div class="action-buttons">
            <button class="action-btn mark-btn" onclick="quickMarkAttendance(${
              record.id
            })" title="Quick Mark">
              <i class="fas fa-check"></i>
            </button>
            <button class="action-btn history-btn" onclick="viewAttendanceHistory('${
              record.studentId
            }')" title="View History">
              <i class="fas fa-history"></i>
            </button>
            <button class="action-btn edit-btn" onclick="editAttendanceRecord(${
              record.id
            })" title="Edit Record">
              <i class="fas fa-edit"></i>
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

// Get student email by student ID
function getStudentEmail(studentId) {
  const students = storageManager.getAll("students");
  const student = students.find((s) => s.studentId === studentId);
  return student ? student.email : "No email";
}

// Update table info
function updateTableInfo(total, start, end) {
  const tableInfo = document.getElementById("tableInfo");
  if (tableInfo) {
    const showing = Math.min(end, total);
    tableInfo.textContent = `Showing ${
      start + 1
    }-${showing} of ${total} attendance records`;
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
  renderAttendanceTable();

  // Smooth scroll to table top
  const tableCard = document.querySelector(".table-card");
  if (tableCard) {
    tableCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Update statistics
function updateStats() {
  const today = new Date().toISOString().split("T")[0];
  const selectedDate =
    document.getElementById("attendanceDate")?.value || today;

  // Filter attendance for selected date
  const todayAttendance = currentAttendance.filter(
    (record) => record.date === selectedDate
  );

  const presentCount = todayAttendance.filter(
    (record) => record.status === "Present"
  ).length;
  const absentCount = todayAttendance.filter(
    (record) => record.status === "Absent"
  ).length;
  const lateCount = todayAttendance.filter(
    (record) => record.status === "Late"
  ).length;
  const totalCount = todayAttendance.length;

  // Update stat cards
  const presentElement = document.getElementById("presentCount");
  const absentElement = document.getElementById("absentCount");
  const lateElement = document.getElementById("lateCount");
  const totalElement = document.getElementById("totalCount");
  const presentPercentage = document.getElementById("presentPercentage");
  const absentPercentage = document.getElementById("absentPercentage");

  if (presentElement) {
    presentElement.textContent = presentCount;
    presentElement.classList.add("updated");
    setTimeout(() => presentElement.classList.remove("updated"), 500);
  }

  if (absentElement) {
    absentElement.textContent = absentCount;
    absentElement.classList.add("updated");
    setTimeout(() => absentElement.classList.remove("updated"), 500);
  }

  if (lateElement) {
    lateElement.textContent = lateCount;
    lateElement.classList.add("updated");
    setTimeout(() => lateElement.classList.remove("updated"), 500);
  }

  if (totalElement) {
    totalElement.textContent = totalCount;
    totalElement.classList.add("updated");
    setTimeout(() => totalElement.classList.remove("updated"), 500);
  }

  // Update percentages
  if (presentPercentage && totalCount > 0) {
    presentPercentage.textContent = `${Math.round(
      (presentCount / totalCount) * 100
    )}%`;
  }

  if (absentPercentage && totalCount > 0) {
    absentPercentage.textContent = `${Math.round(
      (absentCount / totalCount) * 100
    )}%`;
  }
}

// Open mark attendance modal
function openMarkAttendanceModal() {
  const modal = document.getElementById("attendanceModal");
  const form = document.getElementById("attendanceForm");

  if (form) form.reset();
  setTodayDate();

  if (modal) modal.classList.add("show");
}

// Load students for selected course
function loadStudentsForCourse() {
  const courseSelect = document.getElementById("modalCourseSelect");
  const classSelect = document.getElementById("modalClassSelect");
  const studentsList = document.getElementById("studentsList");

  const selectedCourse = courseSelect?.value;
  const selectedClass = classSelect?.value;

  if (!selectedCourse || !selectedClass || !studentsList) return;

  const students = storageManager.getAll("students");
  const filteredStudents = students.filter(
    (student) =>
      student.course === selectedCourse && student.class === selectedClass
  );

  if (filteredStudents.length === 0) {
    studentsList.innerHTML =
      '<p style="text-align: center; color: #6b7280;">No students found for selected course and class.</p>';
    return;
  }

  studentsList.innerHTML = filteredStudents
    .map(
      (student) => `
    <div class="student-item" data-student-id="${student.studentId}">
      <div class="student-item-info">
        <div class="student-item-avatar">
          ${student.name.charAt(0).toUpperCase()}
        </div>
        <div class="student-item-details">
          <h4>${student.name}</h4>
          <p>${student.studentId} • ${student.email}</p>
        </div>
      </div>
      <div class="attendance-controls">
        <button type="button" class="status-btn present" onclick="setStudentStatus('${
          student.studentId
        }', 'Present')">
          Present
        </button>
        <button type="button" class="status-btn absent" onclick="setStudentStatus('${
          student.studentId
        }', 'Absent')">
          Absent
        </button>
        <button type="button" class="status-btn late" onclick="setStudentStatus('${
          student.studentId
        }', 'Late')">
          Late
        </button>
      </div>
    </div>
  `
    )
    .join("");
}

// Set student status
function setStudentStatus(studentId, status) {
  const studentItem = document.querySelector(
    `[data-student-id="${studentId}"]`
  );
  if (!studentItem) return;

  const buttons = studentItem.querySelectorAll(".status-btn");
  buttons.forEach((btn) => btn.classList.remove("active"));

  const selectedButton = studentItem.querySelector(
    `.status-btn.${status.toLowerCase()}`
  );
  if (selectedButton) {
    selectedButton.classList.add("active");
    selectedButton.dataset.status = status;
  }
}

// Mark all students present
function markAllPresent() {
  const studentItems = document.querySelectorAll(".student-item");
  studentItems.forEach((item) => {
    const studentId = item.dataset.studentId;
    setStudentStatus(studentId, "Present");
  });

  showNotification("All students marked as present!", "success");
}

// Handle attendance form submission
function handleAttendanceFormSubmit(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const attendanceData = Object.fromEntries(formData.entries());

  // Validate required fields
  if (
    !attendanceData.course ||
    !attendanceData.class ||
    !attendanceData.date ||
    !attendanceData.timeSlot
  ) {
    showNotification("Please fill in all required fields", "error");
    return;
  }

  // Get student attendance data
  const studentItems = document.querySelectorAll(".student-item");
  if (studentItems.length === 0) {
    showNotification("Please select a course and class first", "error");
    return;
  }

  let savedCount = 0;

  studentItems.forEach((item) => {
    const studentId = item.dataset.studentId;
    const studentName = item.querySelector(
      ".student-item-details h4"
    ).textContent;
    const statusBtn = item.querySelector(".status-btn.active");

    if (statusBtn) {
      const status = statusBtn.dataset.status || statusBtn.textContent;
      const timeIn =
        status === "Present"
          ? getCurrentTime()
          : status === "Late"
          ? getCurrentTime()
          : null;

      const attendanceRecord = {
        studentId: studentId,
        studentName: studentName,
        course: attendanceData.course,
        class: attendanceData.class,
        date: attendanceData.date,
        timeSlot: attendanceData.timeSlot,
        status: status,
        timeIn: timeIn,
        remarks: "",
        createdAt: new Date().toISOString(),
      };

      // Check if record already exists
      const existingRecord = currentAttendance.find(
        (record) =>
          record.studentId === studentId &&
          record.date === attendanceData.date &&
          record.timeSlot === attendanceData.timeSlot
      );

      if (existingRecord) {
        storageManager.update(
          "attendance",
          existingRecord.id,
          attendanceRecord
        );
      } else {
        storageManager.create("attendance", attendanceRecord);
      }

      savedCount++;
    }
  });

  if (savedCount > 0) {
    showNotification(`Attendance saved for ${savedCount} students!`, "success");
    loadAttendanceData();
    closeAttendanceModal();
  } else {
    showNotification(
      "Please mark attendance for at least one student",
      "warning"
    );
  }
}

// Get current time
function getCurrentTime() {
  const now = new Date();
  return now.toTimeString().split(" ")[0];
}

// Quick mark attendance
function quickMarkAttendance(recordId) {
  const record = currentAttendance.find((r) => r.id === recordId);
  if (!record) return;

  // Cycle through statuses: Present -> Absent -> Late -> Present
  let newStatus;
  switch (record.status) {
    case "Present":
      newStatus = "Absent";
      break;
    case "Absent":
      newStatus = "Late";
      break;
    case "Late":
      newStatus = "Present";
      break;
    default:
      newStatus = "Present";
  }

  const updatedRecord = {
    ...record,
    status: newStatus,
    timeIn:
      newStatus === "Present" || newStatus === "Late" ? getCurrentTime() : null,
  };

  const result = storageManager.update("attendance", recordId, updatedRecord);
  if (result.success) {
    showNotification(`Status updated to ${newStatus}`, "success");
    loadAttendanceData();
  }
}

// View attendance history
function viewAttendanceHistory(studentId) {
  const historyModal = document.getElementById("historyModal");
  const historyContent = document.getElementById("historyContent");

  if (!historyModal || !historyContent) return;

  const studentRecords = currentAttendance.filter(
    (record) => record.studentId === studentId
  );
  const student = storageManager
    .getAll("students")
    .find((s) => s.studentId === studentId);

  if (studentRecords.length === 0) {
    historyContent.innerHTML =
      '<p style="text-align: center; color: #6b7280;">No attendance history found.</p>';
  } else {
    historyContent.innerHTML = `
      <div class="history-header">
        <h3>${student ? student.name : "Unknown Student"} (${studentId})</h3>
        <p>Attendance History - ${studentRecords.length} records</p>
      </div>
      <div class="history-list">
        ${studentRecords
          .map(
            (record) => `
          <div class="history-item">
            <div class="history-date">${formatDate(record.date)}</div>
            <div class="history-details">
              <span class="status-badge status-${record.status.toLowerCase()}">${
              record.status
            }</span>
              <span class="time-badge">${record.timeIn || "--:--"}</span>
              <span class="course-info">${record.course} - ${
              record.class
            }</span>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  }

  historyModal.classList.add("show");
}

// Edit attendance record
function editAttendanceRecord(recordId) {
  // This would open a modal to edit the specific record
  showNotification("Edit functionality will be implemented soon", "info");
}

// Bulk mark attendance
function bulkMarkAttendance() {
  const checkboxes = document.querySelectorAll(".attendance-checkbox:checked");
  if (checkboxes.length === 0) {
    showNotification("Please select students first", "warning");
    return;
  }

  selectedStudents = Array.from(checkboxes).map((cb) => parseInt(cb.value));

  const bulkModal = document.getElementById("bulkModal");
  const selectedCount = document.getElementById("selectedCount");

  if (selectedCount) selectedCount.textContent = selectedStudents.length;
  if (bulkModal) bulkModal.classList.add("show");
}

// Bulk mark status
function bulkMarkStatus(status) {
  if (selectedStudents.length === 0) return;

  let updatedCount = 0;

  selectedStudents.forEach((recordId) => {
    const record = currentAttendance.find((r) => r.id === recordId);
    if (record) {
      const updatedRecord = {
        ...record,
        status: status,
        timeIn:
          status === "Present" || status === "Late" ? getCurrentTime() : null,
      };

      const result = storageManager.update(
        "attendance",
        recordId,
        updatedRecord
      );
      if (result.success) updatedCount++;
    }
  });

  if (updatedCount > 0) {
    showNotification(`${updatedCount} students marked as ${status}`, "success");
    loadAttendanceData();
    closeBulkModal();
  }
}

// Modal functions
function closeAttendanceModal() {
  const modal = document.getElementById("attendanceModal");
  if (modal) modal.classList.remove("show");

  const form = document.getElementById("attendanceForm");
  if (form) form.reset();

  const studentsList = document.getElementById("studentsList");
  if (studentsList) studentsList.innerHTML = "";
}

function closeBulkModal() {
  const modal = document.getElementById("bulkModal");
  if (modal) modal.classList.remove("show");
  selectedStudents = [];
}

function closeHistoryModal() {
  const modal = document.getElementById("historyModal");
  if (modal) modal.classList.remove("show");
}

// Utility functions
function toggleSelectAll() {
  const selectAllCheckbox = document.getElementById("selectAll");
  const checkboxes = document.querySelectorAll(".attendance-checkbox");

  if (selectAllCheckbox && checkboxes) {
    checkboxes.forEach((checkbox) => {
      checkbox.checked = selectAllCheckbox.checked;
    });
  }
}

function exportAttendance() {
  if (filteredAttendance.length === 0) {
    showNotification("No attendance data to export", "warning");
    return;
  }

  try {
    const csvData = filteredAttendance.map((record) => ({
      "Student ID": record.studentId,
      "Student Name": record.studentName,
      Course: record.course,
      Class: record.class,
      Date: record.date,
      "Time Slot": record.timeSlot,
      Status: record.status,
      "Time In": record.timeIn || "",
      Remarks: record.remarks || "",
    }));

    const csv = convertToCSV(csvData);
    downloadCSV(
      csv,
      `attendance-report-${new Date().toISOString().split("T")[0]}.csv`
    );

    showNotification("Attendance report exported successfully!", "success");
  } catch (error) {
    showNotification("Error exporting data: " + error.message, "error");
  }
}

function refreshAttendance() {
  showNotification("Refreshing attendance data...", "info");
  setTimeout(() => {
    loadAttendanceData();
    clearFilters();
    showNotification("Attendance data refreshed successfully!", "success");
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

// Convert array to CSV
function convertToCSV(data) {
  if (!data.length) return "";

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers.map((header) => `"${row[header] || ""}"`).join(",")
    ),
  ].join("\n");

  return csvContent;
}

// Download CSV file
function downloadCSV(csv, filename) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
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
window.openMarkAttendanceModal = openMarkAttendanceModal;
window.loadStudentsForCourse = loadStudentsForCourse;
window.setStudentStatus = setStudentStatus;
window.markAllPresent = markAllPresent;
window.closeAttendanceModal = closeAttendanceModal;
window.closeBulkModal = closeBulkModal;
window.closeHistoryModal = closeHistoryModal;
window.quickMarkAttendance = quickMarkAttendance;
window.viewAttendanceHistory = viewAttendanceHistory;
window.editAttendanceRecord = editAttendanceRecord;
window.bulkMarkAttendance = bulkMarkAttendance;
window.bulkMarkStatus = bulkMarkStatus;
window.toggleSelectAll = toggleSelectAll;
window.exportAttendance = exportAttendance;
window.refreshAttendance = refreshAttendance;
window.clearFilters = clearFilters;
window.changePage = changePage;
