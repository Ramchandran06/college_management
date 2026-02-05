// Enhanced Exams JavaScript with Ultra Modern Card-Based Interface

document.addEventListener("DOMContentLoaded", () => {
  initializeExamsPage();
});

// Global variables
let currentExams = [];
let filteredExams = [];
let currentPage = 1;
let itemsPerPage = 12;
let currentView = "cards";
let editingExamId = null;

// Initialize the exams page
function initializeExamsPage() {
  loadExamsData();
  loadFilterOptions();
  updateStats();
  setupEventListeners();
  loadSampleData(); // Load sample data if empty
}

// Load sample data for demonstration
function loadSampleData() {
  const existingStudents = storageManager.getAll("students");
  const existingExams = storageManager.getAll("exams");

  // Create sample students if none exist
  if (existingStudents.length === 0) {
    const sampleStudents = [
      {
        id: 1,
        name: "Dharma Raj",
        studentId: "2023001",
        course: "B.Sc. Computer Science",
        email: "dharma.raj@college.edu",
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        name: "Raji Krishnan",
        studentId: "2023002",
        course: "B.Com",
        email: "raji.k@college.edu",
        createdAt: new Date().toISOString(),
      },
      {
        id: 3,
        name: "Ram Kumar",
        studentId: "2023003",
        course: "B.A. English",
        email: "ram.kumar@college.edu",
        createdAt: new Date().toISOString(),
      },
      {
        id: 4,
        name: "Kathir Vel",
        studentId: "2023004",
        course: "B.Sc. Computer Science",
        email: "kathir.vel@college.edu",
        createdAt: new Date().toISOString(),
      },
      {
        id: 5,
        name: "Karthi Keyan",
        studentId: "2023005",
        course: "B.Com",
        email: "karthi.k@college.edu",
        createdAt: new Date().toISOString(),
      },
    ];

    sampleStudents.forEach((student) => {
      storageManager.create("students", student);
    });
  }

  // Create sample exam results if none exist
  if (existingExams.length === 0) {
    const students = storageManager.getAll("students");
    const subjects = {
      "B.Sc. Computer Science": [
        "Data Structures",
        "Algorithms",
        "Database Systems",
        "Web Development",
        "Operating Systems",
      ],
      "B.Com": [
        "Financial Accounting",
        "Business Law",
        "Economics",
        "Marketing",
        "Statistics",
      ],
      "B.A. English": [
        "British Literature",
        "American Literature",
        "Creative Writing",
        "Linguistics",
        "Literary Theory",
      ],
    };

    const examTypes = ["Mid-Term", "End-Term", "Internal", "Assignment"];
    const sampleExams = [];

    students.forEach((student, index) => {
      const courseSubjects = subjects[student.course] || ["General Subject"];

      courseSubjects.slice(0, 3).forEach((subject, subIndex) => {
        examTypes.slice(0, 2).forEach((examType, examIndex) => {
          const baseScore = 60 + index * 8 + subIndex * 5 + examIndex * 3;
          const score = Math.min(
            100,
            baseScore + Math.floor(Math.random() * 20)
          );

          sampleExams.push({
            id: sampleExams.length + 1,
            studentId: student.studentId,
            studentName: student.name,
            course: student.course,
            examType: examType,
            subject: subject,
            maxMarks: 100,
            obtainedMarks: score,
            examDate: new Date(2024, 8, 15 + index * 2 + examIndex)
              .toISOString()
              .split("T")[0],
            remarks:
              score >= 90
                ? "Excellent performance"
                : score >= 75
                ? "Good work"
                : score >= 60
                ? "Satisfactory"
                : "Needs improvement",
            createdAt: new Date().toISOString(),
          });
        });
      });
    });

    sampleExams.forEach((exam) => {
      storageManager.create("exams", exam);
    });
  }
}

// Setup event listeners
function setupEventListeners() {
  const examSearch = document.getElementById("examSearch");
  const courseFilter = document.getElementById("courseFilter");
  const examTypeFilter = document.getElementById("examTypeFilter");
  const gradeFilter = document.getElementById("gradeFilter");

  examSearch?.addEventListener("input", (e) => {
    searchExams(e.target.value);
  });

  courseFilter?.addEventListener("change", applyFilters);
  examTypeFilter?.addEventListener("change", applyFilters);
  gradeFilter?.addEventListener("change", applyFilters);

  const examForm = document.getElementById("examForm");
  examForm?.addEventListener("submit", handleExamFormSubmit);

  // Grade preview functionality
  const obtainedMarks = document.getElementById("obtainedMarks");
  const maxMarks = document.getElementById("maxMarks");

  obtainedMarks?.addEventListener("input", updateGradePreview);
  maxMarks?.addEventListener("input", updateGradePreview);

  const overlay = document.getElementById("overlay");
  overlay?.addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    sidebar?.classList.remove("open");
    overlay?.classList.remove("active");
  });
}

// Load exams data from localStorage
function loadExamsData() {
  currentExams = storageManager.getAll("exams");
  filteredExams = [...currentExams];
  renderExamsDisplay();
  updateStats();
}

// Load filter options
function loadFilterOptions() {
  const courseFilter = document.getElementById("courseFilter");
  const studentSelect = document.getElementById("studentSelect");
  const subjectSelect = document.getElementById("subjectSelect");

  if (courseFilter || studentSelect || subjectSelect) {
    const students = storageManager.getAll("students");
    const courses = [
      ...new Set(students.map((student) => student.course)),
    ].filter((course) => course);

    if (courseFilter) {
      const courseOptions = courses
        .map((course) => `<option value="${course}">${course}</option>`)
        .join("");
      courseFilter.innerHTML =
        '<option value="all">All Courses</option>' + courseOptions;
    }

    if (studentSelect) {
      const studentOptions = students
        .map(
          (student) =>
            `<option value="${student.studentId}">${student.name} (${student.studentId})</option>`
        )
        .join("");
      studentSelect.innerHTML =
        '<option value="">Select Student</option>' + studentOptions;
    }

    if (subjectSelect) {
      const subjects = [
        ...new Set(currentExams.map((exam) => exam.subject)),
      ].filter((subject) => subject);
      const subjectOptions = subjects
        .map((subject) => `<option value="${subject}">${subject}</option>`)
        .join("");
      subjectSelect.innerHTML =
        '<option value="">Select Subject</option>' + subjectOptions;
    }
  }
}

// Search exams
function searchExams(query) {
  if (!query.trim()) {
    filteredExams = [...currentExams];
  } else {
    const searchTerm = query.toLowerCase();
    filteredExams = currentExams.filter(
      (exam) =>
        exam.studentName?.toLowerCase().includes(searchTerm) ||
        exam.studentId?.toLowerCase().includes(searchTerm) ||
        exam.examType?.toLowerCase().includes(searchTerm) ||
        exam.subject?.toLowerCase().includes(searchTerm) ||
        exam.course?.toLowerCase().includes(searchTerm)
    );
  }

  currentPage = 1;
  renderExamsDisplay();
}

// Apply filters
function applyFilters() {
  const searchTerm = document.getElementById("examSearch")?.value || "";
  const selectedCourse =
    document.getElementById("courseFilter")?.value || "all";
  const selectedExamType =
    document.getElementById("examTypeFilter")?.value || "all";
  const selectedGrade = document.getElementById("gradeFilter")?.value || "all";

  filteredExams = currentExams.filter((exam) => {
    const matchesSearch =
      !searchTerm.trim() ||
      exam.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.examType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.course?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCourse =
      selectedCourse === "all" || exam.course === selectedCourse;
    const matchesExamType =
      selectedExamType === "all" || exam.examType === selectedExamType;

    let matchesGrade = true;
    if (selectedGrade !== "all") {
      const grade = calculateGrade(exam.obtainedMarks, exam.maxMarks);
      matchesGrade = grade.letter === selectedGrade;
    }

    return matchesSearch && matchesCourse && matchesExamType && matchesGrade;
  });

  currentPage = 1;
  renderExamsDisplay();
}

// Clear all filters
function clearAllFilters() {
  document.getElementById("examSearch").value = "";
  document.getElementById("courseFilter").value = "all";
  document.getElementById("examTypeFilter").value = "all";
  document.getElementById("gradeFilter").value = "all";

  filteredExams = [...currentExams];
  currentPage = 1;
  renderExamsDisplay();
}

// Switch between card and table view
function switchView(viewType) {
  currentView = viewType;

  const cardViewBtn = document.getElementById("cardViewBtn");
  const tableViewBtn = document.getElementById("tableViewBtn");
  const cardView = document.getElementById("cardView");
  const tableView = document.getElementById("tableView");

  if (viewType === "cards") {
    cardViewBtn?.classList.add("active");
    tableViewBtn?.classList.remove("active");
    if (cardView) cardView.style.display = "block";
    if (tableView) tableView.style.display = "none";
    itemsPerPage = 12;
  } else {
    tableViewBtn?.classList.add("active");
    cardViewBtn?.classList.remove("active");
    if (tableView) tableView.style.display = "block";
    if (cardView) cardView.style.display = "none";
    itemsPerPage = 10;
  }

  currentPage = 1;
  renderExamsDisplay();
}

// Render exams display (cards or table)
function renderExamsDisplay() {
  if (currentView === "cards") {
    renderExamCards();
  } else {
    renderExamTable();
  }
  updatePagination();
}

// Render exam cards
function renderExamCards() {
  const container = document.getElementById("examCardsContainer");
  const emptyState = document.getElementById("emptyState");

  if (!container) return;

  // Calculate pagination
  const totalItems = filteredExams.length;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredExams.slice(startIndex, endIndex);

  // Show/hide empty state
  if (filteredExams.length === 0) {
    container.innerHTML = "";
    if (emptyState) emptyState.style.display = "flex";
  } else {
    if (emptyState) emptyState.style.display = "none";

    container.innerHTML = currentItems
      .map((exam) => {
        const grade = calculateGrade(exam.obtainedMarks, exam.maxMarks);
        const gradeClass = grade.letter.toLowerCase().replace("+", "");

        return `
        <div class="exam-card grade-${gradeClass}">
          <div class="exam-card-header">
            <div class="exam-info">
              <div class="exam-type">${exam.examType || "N/A"}</div>
              <div class="exam-subject">${
                exam.subject || "Unknown Subject"
              }</div>
              <div class="exam-date">${formatDate(exam.examDate)}</div>
            </div>
            <div class="grade-display">
              <div class="grade-circle grade-${gradeClass}">
                ${grade.letter}
              </div>
              <div class="grade-percentage">${grade.percentage}%</div>
            </div>
          </div>
          
          <div class="exam-card-body">
            <div class="student-info-card">
              <div class="student-avatar-card">
                ${
                  exam.studentName
                    ? exam.studentName.charAt(0).toUpperCase()
                    : "S"
                }
              </div>
              <div class="student-details-card">
                <div class="student-name-card">${
                  exam.studentName || "Unknown Student"
                }</div>
                <div class="student-id-card">${exam.studentId || "N/A"}</div>
              </div>
            </div>
            
            <div class="score-info">
              <div class="score-display">
                <div class="score-label">Obtained</div>
                <div class="score-value">${exam.obtainedMarks || 0}</div>
              </div>
              <div class="score-display">
                <div class="score-label">Maximum</div>
                <div class="score-value">${exam.maxMarks || 100}</div>
              </div>
              <div class="score-display">
                <div class="score-label">Percentage</div>
                <div class="score-value">${grade.percentage}%</div>
              </div>
            </div>
          </div>
          
          <div class="exam-card-actions">
            <button class="card-action-btn view-details-btn" onclick="viewExamDetails(${
              exam.id
            })">
              <i class="fas fa-eye"></i>
              Details
            </button>
            <button class="card-action-btn edit-result-btn" onclick="editExamResult(${
              exam.id
            })">
              <i class="fas fa-edit"></i>
              Edit
            </button>
            <button class="card-action-btn delete-result-btn" onclick="deleteExamResult(${
              exam.id
            })">
              <i class="fas fa-trash"></i>
              Delete
            </button>
          </div>
        </div>
      `;
      })
      .join("");
  }

  updateResultsInfo(filteredExams.length, startIndex, endIndex);
}

// Render exam table
function renderExamTable() {
  const tableBody = document.getElementById("examTableBody");
  const emptyState = document.getElementById("emptyState");

  if (!tableBody) return;

  // Calculate pagination
  const totalItems = filteredExams.length;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredExams.slice(startIndex, endIndex);

  // Show/hide empty state
  if (filteredExams.length === 0) {
    tableBody.innerHTML = "";
    if (emptyState) emptyState.style.display = "flex";
  } else {
    if (emptyState) emptyState.style.display = "none";

    tableBody.innerHTML = currentItems
      .map((exam) => {
        const grade = calculateGrade(exam.obtainedMarks, exam.maxMarks);

        return `
        <tr class="table-row">
          <td>
            <div class="student-info-table">
              <div class="student-name">${exam.studentName || "Unknown"}</div>
              <div class="student-id">${exam.studentId || "N/A"}</div>
            </div>
          </td>
          <td>
            <div class="exam-type-badge">${exam.examType || "N/A"}</div>
          </td>
          <td>
            <div class="subject-name">${exam.subject || "N/A"}</div>
          </td>
          <td>
            <div class="score-display">
              ${exam.obtainedMarks || 0}/${exam.maxMarks || 100}
            </div>
          </td>
          <td>
            <span class="grade-badge grade-${grade.letter
              .toLowerCase()
              .replace("+", "")}">${grade.letter}</span>
          </td>
          <td>
            <div class="exam-date">${formatDate(exam.examDate)}</div>
          </td>
          <td>
            <div class="table-actions">
              <button class="table-action-btn view-btn" onclick="viewExamDetails(${
                exam.id
              })" title="View Details">
                <i class="fas fa-eye"></i>
              </button>
              <button class="table-action-btn edit-btn" onclick="editExamResult(${
                exam.id
              })" title="Edit Result">
                <i class="fas fa-edit"></i>
              </button>
              <button class="table-action-btn delete-btn" onclick="deleteExamResult(${
                exam.id
              })" title="Delete Result">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
      })
      .join("");
  }

  updateResultsInfo(filteredExams.length, startIndex, endIndex);
}

// Calculate grade from marks
function calculateGrade(obtained, maximum) {
  const percentage = maximum > 0 ? Math.round((obtained / maximum) * 100) : 0;
  let letter = "F";

  if (percentage >= 90) letter = "A+";
  else if (percentage >= 80) letter = "A";
  else if (percentage >= 70) letter = "B+";
  else if (percentage >= 60) letter = "B";
  else if (percentage >= 50) letter = "C";
  else letter = "F";

  return { letter, percentage };
}

// Update results info
function updateResultsInfo(total, start, end) {
  const resultsInfo = document.getElementById("resultsInfo");
  if (resultsInfo) {
    const showing = Math.min(end, total);
    resultsInfo.textContent = `Showing ${
      start + 1
    }-${showing} of ${total} results`;
  }
}

// Update pagination
function updatePagination() {
  const pagination = document.getElementById("pagination");
  const totalPages = Math.ceil(filteredExams.length / itemsPerPage);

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
  renderExamsDisplay();

  // Smooth scroll to results
  const resultsSection = document.querySelector(".results-section");
  if (resultsSection) {
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Update statistics
function updateStats() {
  const totalCount = document.getElementById("totalExamsCount");
  const averageScore = document.getElementById("averageScore");
  const passRate = document.getElementById("passRate");
  const topPerformers = document.getElementById("topPerformers");

  if (totalCount) {
    totalCount.textContent = currentExams.length;
    totalCount.classList.add("updated");
    setTimeout(() => totalCount.classList.remove("updated"), 500);
  }

  // Calculate average score
  if (currentExams.length > 0) {
    const totalPercentage = currentExams.reduce((sum, exam) => {
      const percentage =
        exam.maxMarks > 0 ? (exam.obtainedMarks / exam.maxMarks) * 100 : 0;
      return sum + percentage;
    }, 0);
    const avg = Math.round(totalPercentage / currentExams.length);

    if (averageScore) {
      averageScore.textContent = `${avg}`;
      averageScore.classList.add("updated");
      setTimeout(() => averageScore.classList.remove("updated"), 500);
    }
  }

  // Calculate pass rate (assuming 50% is passing)
  const passedExams = currentExams.filter((exam) => {
    const percentage =
      exam.maxMarks > 0 ? (exam.obtainedMarks / exam.maxMarks) * 100 : 0;
    return percentage >= 50;
  });

  const passPercentage =
    currentExams.length > 0
      ? Math.round((passedExams.length / currentExams.length) * 100)
      : 0;
  if (passRate) {
    passRate.textContent = `${passPercentage}%`;
    passRate.classList.add("updated");
    setTimeout(() => passRate.classList.remove("updated"), 500);
  }

  // Count top performers (A+ grades)
  const topPerformersCount = currentExams.filter((exam) => {
    const percentage =
      exam.maxMarks > 0 ? (exam.obtainedMarks / exam.maxMarks) * 100 : 0;
    return percentage >= 90;
  }).length;

  if (topPerformers) {
    topPerformers.textContent = topPerformersCount;
    topPerformers.classList.add("updated");
    setTimeout(() => topPerformers.classList.remove("updated"), 500);
  }
}

// Open add exam modal
function openAddExamModal() {
  editingExamId = null;
  const modal = document.getElementById("examModal");
  const modalTitle = document.getElementById("examModalTitle");
  const saveBtn = document.getElementById("saveExamBtn");

  if (modalTitle) modalTitle.textContent = "Add Exam Result";
  if (saveBtn)
    saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Exam Result';

  const form = document.getElementById("examForm");
  if (form) form.reset();

  // Set today's date as default
  const examDate = document.getElementById("examDate");
  if (examDate) {
    examDate.value = new Date().toISOString().split("T")[0];
  }

  hideGradePreview();
  if (modal) modal.classList.add("show");
}

// Edit exam result
function editExamResult(examId) {
  const exam = currentExams.find((e) => e.id === examId);
  if (!exam) return;

  editingExamId = examId;
  const modal = document.getElementById("examModal");
  const modalTitle = document.getElementById("examModalTitle");
  const saveBtn = document.getElementById("saveExamBtn");

  if (modalTitle) modalTitle.textContent = "Edit Exam Result";
  if (saveBtn)
    saveBtn.innerHTML = '<i class="fas fa-save"></i> Update Exam Result';

  // Populate form with exam data
  const fields = [
    "studentSelect",
    "examType",
    "subjectSelect",
    "maxMarks",
    "obtainedMarks",
    "examDate",
    "remarks",
  ];

  const fieldMap = {
    studentSelect: "studentId",
    examType: "examType",
    subjectSelect: "subject",
    maxMarks: "maxMarks",
    obtainedMarks: "obtainedMarks",
    examDate: "examDate",
    remarks: "remarks",
  };

  fields.forEach((fieldId) => {
    const element = document.getElementById(fieldId);
    const dataKey = fieldMap[fieldId];
    if (element && exam[dataKey] !== undefined) {
      element.value = exam[dataKey] || "";
    }
  });

  updateGradePreview();
  if (modal) modal.classList.add("show");
}

// View exam details
function viewExamDetails(examId) {
  const exam = currentExams.find((e) => e.id === examId);
  if (!exam) return;

  const gradeModal = document.getElementById("gradeModal");
  const gradeContent = document.getElementById("gradeDetailsContent");
  const editFromGradeBtn = document.getElementById("editFromGradeBtn");

  if (gradeContent) {
    const grade = calculateGrade(exam.obtainedMarks, exam.maxMarks);
    const gradeClass = grade.letter.toLowerCase().replace("+", "");

    gradeContent.innerHTML = `
      <div class="grade-details-header">
        <div class="grade-circle-large grade-${gradeClass}">
          ${grade.letter}
        </div>
        <div class="grade-info">
          <h2>${exam.subject || "Unknown Subject"}</h2>
          <p class="exam-type">${exam.examType || "N/A"} - ${formatDate(
      exam.examDate
    )}</p>
          <p class="student-info">${exam.studentName || "Unknown"} (${
      exam.studentId || "N/A"
    })</p>
        </div>
      </div>
      
      <div class="grade-details-grid">
        <div class="detail-item">
          <label>Course</label>
          <span>${exam.course || "Not specified"}</span>
        </div>
        <div class="detail-item">
          <label>Subject</label>
          <span>${exam.subject || "Not specified"}</span>
        </div>
        <div class="detail-item">
          <label>Exam Type</label>
          <span>${exam.examType || "Not specified"}</span>
        </div>
        <div class="detail-item">
          <label>Exam Date</label>
          <span>${formatDate(exam.examDate)}</span>
        </div>
        <div class="detail-item">
          <label>Maximum Marks</label>
          <span>${exam.maxMarks || 0}</span>
        </div>
        <div class="detail-item">
          <label>Obtained Marks</label>
          <span>${exam.obtainedMarks || 0}</span>
        </div>
        <div class="detail-item">
          <label>Percentage</label>
          <span>${grade.percentage}%</span>
        </div>
        <div class="detail-item">
          <label>Grade</label>
          <span class="grade-badge grade-${gradeClass}">${grade.letter}</span>
        </div>
        ${
          exam.remarks
            ? `
          <div class="detail-item full-width">
            <label>Remarks</label>
            <span>${exam.remarks}</span>
          </div>
        `
            : ""
        }
      </div>
    `;
  }

  if (editFromGradeBtn) {
    editFromGradeBtn.onclick = () => {
      closeGradeModal();
      editExamResult(examId);
    };
  }

  if (gradeModal) gradeModal.classList.add("show");
}

// Delete exam result
function deleteExamResult(examId) {
  const exam = currentExams.find((e) => e.id === examId);
  if (!exam) return;

  const deleteModal = document.getElementById("deleteModal");
  const confirmBtn = document.getElementById("confirmDeleteBtn");

  if (deleteModal) deleteModal.classList.add("show");

  if (confirmBtn) {
    confirmBtn.onclick = () => {
      const result = storageManager.delete("exams", examId);
      if (result.success) {
        showNotification("Exam result deleted successfully!", "success");
        loadExamsData();
        closeDeleteModal();
      } else {
        showNotification(
          "Error deleting exam result: " + result.error,
          "error"
        );
      }
    };
  }
}

// Update grade preview in modal
function updateGradePreview() {
  const obtainedMarks = document.getElementById("obtainedMarks")?.value;
  const maxMarks = document.getElementById("maxMarks")?.value;
  const gradePreview = document.getElementById("gradePreview");
  const previewGradeDisplay = document.getElementById("previewGradeDisplay");
  const previewPercentage = document.getElementById("previewPercentage");

  if (
    obtainedMarks &&
    maxMarks &&
    gradePreview &&
    previewGradeDisplay &&
    previewPercentage
  ) {
    const grade = calculateGrade(parseInt(obtainedMarks), parseInt(maxMarks));
    const gradeClass = grade.letter.toLowerCase().replace("+", "");

    previewGradeDisplay.className = `preview-grade grade-${gradeClass}`;
    previewGradeDisplay.textContent = grade.letter;
    previewPercentage.textContent = `${grade.percentage}%`;

    gradePreview.style.display = "block";
  }
}

// Hide grade preview
function hideGradePreview() {
  const gradePreview = document.getElementById("gradePreview");
  if (gradePreview) gradePreview.style.display = "none";
}

// Handle exam form submission
function handleExamFormSubmit(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const examData = Object.fromEntries(formData.entries());

  // Enhanced validation
  const requiredFields = [
    "studentId",
    "examType",
    "subject",
    "maxMarks",
    "obtainedMarks",
    "examDate",
  ];
  const missingFields = requiredFields.filter(
    (field) => !examData[field] || !examData[field].toString().trim()
  );

  if (missingFields.length > 0) {
    showNotification(
      `Please fill in all required fields: ${missingFields.join(", ")}`,
      "error"
    );
    return;
  }

  // Validate marks
  const maxMarks = parseInt(examData.maxMarks);
  const obtainedMarks = parseInt(examData.obtainedMarks);

  if (maxMarks <= 0) {
    showNotification("Maximum marks must be greater than 0", "error");
    return;
  }

  if (obtainedMarks < 0 || obtainedMarks > maxMarks) {
    showNotification(
      "Obtained marks must be between 0 and maximum marks",
      "error"
    );
    return;
  }

  // Get student details
  const students = storageManager.getAll("students");
  const student = students.find((s) => s.studentId === examData.studentId);

  if (student) {
    examData.studentName = student.name;
    examData.course = student.course;
  }

  let result;

  if (editingExamId) {
    // Update existing exam
    result = storageManager.update("exams", editingExamId, examData);
    if (result.success) {
      showNotification("Exam result updated successfully!", "success");
    }
  } else {
    // Add new exam
    result = storageManager.create("exams", examData);
    if (result.success) {
      showNotification("Exam result added successfully!", "success");
    }
  }

  if (result.success) {
    loadExamsData();
    closeExamModal();
  } else {
    showNotification("Error saving exam result: " + result.error, "error");
  }
}

// Modal functions
function closeExamModal() {
  const modal = document.getElementById("examModal");
  if (modal) modal.classList.remove("show");

  const form = document.getElementById("examForm");
  if (form) form.reset();

  hideGradePreview();
  editingExamId = null;
}

function closeGradeModal() {
  const modal = document.getElementById("gradeModal");
  if (modal) modal.classList.remove("show");
}

function closeDeleteModal() {
  const modal = document.getElementById("deleteModal");
  if (modal) modal.classList.remove("show");

  const confirmBtn = document.getElementById("confirmDeleteBtn");
  if (confirmBtn) confirmBtn.onclick = null;
}

// Export exam data
function exportExamData() {
  if (filteredExams.length === 0) {
    showNotification("No exam data to export", "warning");
    return;
  }

  try {
    const csvData = filteredExams.map((exam) => {
      const grade = calculateGrade(exam.obtainedMarks, exam.maxMarks);
      return {
        "Student ID": exam.studentId,
        "Student Name": exam.studentName,
        Course: exam.course,
        "Exam Type": exam.examType,
        Subject: exam.subject,
        "Max Marks": exam.maxMarks,
        "Obtained Marks": exam.obtainedMarks,
        Percentage: grade.percentage,
        Grade: grade.letter,
        "Exam Date": exam.examDate,
        Remarks: exam.remarks || "",
      };
    });

    const csv = convertToCSV(csvData);
    downloadCSV(
      csv,
      `exam-results-${new Date().toISOString().split("T")[0]}.csv`
    );

    showNotification("Exam data exported successfully!", "success");
  } catch (error) {
    showNotification("Error exporting data: " + error.message, "error");
  }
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
        border-radius: 16px;
        box-shadow: 0 8px 40px rgba(0, 0, 0, 0.16);
        z-index: 10000;
        padding: 20px;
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
        gap: 16px;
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
        top: 16px;
        right: 16px;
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
      .grade-circle.grade-a { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
      .grade-circle.grade-b { background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); }
      .grade-circle.grade-c { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); }
      .grade-circle.grade-f { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); }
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

window.openAddExamModal = openAddExamModal;
window.editExamResult = editExamResult;
window.viewExamDetails = viewExamDetails;
window.deleteExamResult = deleteExamResult;
window.closeExamModal = closeExamModal;
window.closeGradeModal = closeGradeModal;
window.closeDeleteModal = closeDeleteModal;
window.switchView = switchView;
window.clearAllFilters = clearAllFilters;
window.exportExamData = exportExamData;
window.changePage = changePage;
