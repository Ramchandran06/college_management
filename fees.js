// Enhanced Fees JavaScript with Ultra Modern Financial Card-Based Interface

document.addEventListener("DOMContentLoaded", () => {
  initializeFeesPage();
});

// Global variables
let currentFees = [];
let filteredFees = [];
let currentPage = 1;
let itemsPerPage = 12;
let currentView = "cards";
let editingFeeId = null;

// Initialize the fees page
function initializeFeesPage() {
  loadFeesData();
  loadFilterOptions();
  updateStats();
  setupEventListeners();
  loadSampleData(); // Load sample data if empty
}

// Load sample data for demonstration
function loadSampleData() {
  const existingStudents = storageManager.getAll("students");
  const existingFees = storageManager.getAll("fees");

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

  // Create sample fee records if none exist
  if (existingFees.length === 0) {
    const students = storageManager.getAll("students");
    const feeTypes = [
      { type: "Tuition Fee", baseAmount: 50000 },
      { type: "Exam Fee", baseAmount: 5000 },
      { type: "Library Fee", baseAmount: 2000 },
      { type: "Lab Fee", baseAmount: 8000 },
      { type: "Hostel Fee", baseAmount: 25000 },
      { type: "Transport Fee", baseAmount: 12000 },
    ];

    const paymentMethods = [
      "Cash",
      "Bank Transfer",
      "UPI",
      "Credit Card",
      "Cheque",
    ];
    const sampleFees = [];

    students.forEach((student, index) => {
      feeTypes.forEach((feeType, feeIndex) => {
        const amount = feeType.baseAmount + index * 1000;
        const paidAmount =
          Math.random() > 0.3 ? amount : Math.floor(amount * Math.random());
        const status =
          paidAmount >= amount
            ? "Paid"
            : paidAmount > 0
            ? "Partial"
            : Math.random() > 0.7
            ? "Overdue"
            : "Pending";

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + feeIndex * 30 - index * 5);

        let paidDate = null;
        if (status === "Paid" || status === "Partial") {
          paidDate = new Date();
          paidDate.setDate(paidDate.getDate() - Math.floor(Math.random() * 30));
        }

        sampleFees.push({
          id: sampleFees.length + 1,
          studentId: student.studentId,
          studentName: student.name,
          course: student.course,
          feeType: feeType.type,
          totalAmount: amount,
          paidAmount: paidAmount,
          dueDate: dueDate.toISOString().split("T")[0],
          paidDate: paidDate ? paidDate.toISOString().split("T")[0] : null,
          status: status,
          paymentMethod:
            status === "Paid" || status === "Partial"
              ? paymentMethods[
                  Math.floor(Math.random() * paymentMethods.length)
                ]
              : null,
          transactionId:
            status === "Paid" || status === "Partial"
              ? `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`
              : null,
          remarks:
            status === "Paid"
              ? "Payment completed successfully"
              : status === "Overdue"
              ? "Payment overdue, please contact student"
              : "",
          createdAt: new Date().toISOString(),
        });
      });
    });

    sampleFees.forEach((fee) => {
      storageManager.create("fees", fee);
    });
  }
}

// Setup event listeners
function setupEventListeners() {
  const feesSearch = document.getElementById("feesSearch");
  const courseFilter = document.getElementById("courseFilter");
  const feeTypeFilter = document.getElementById("feeTypeFilter");
  const statusFilter = document.getElementById("statusFilter");
  const dateRangeFilter = document.getElementById("dateRangeFilter");

  feesSearch?.addEventListener("input", (e) => {
    searchFees(e.target.value);
  });

  courseFilter?.addEventListener("change", applyFilters);
  feeTypeFilter?.addEventListener("change", applyFilters);
  statusFilter?.addEventListener("change", applyFilters);
  dateRangeFilter?.addEventListener("change", applyFilters);

  const paymentForm = document.getElementById("paymentForm");
  paymentForm?.addEventListener("submit", handlePaymentFormSubmit);

  // Payment preview functionality
  const totalAmount = document.getElementById("totalAmount");
  const paidAmount = document.getElementById("paidAmount");

  totalAmount?.addEventListener("input", updatePaymentPreview);
  paidAmount?.addEventListener("input", updatePaymentPreview);

  const overlay = document.getElementById("overlay");
  overlay?.addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    sidebar?.classList.remove("open");
    overlay?.classList.remove("active");
  });
}

// Load fees data from localStorage
function loadFeesData() {
  currentFees = storageManager.getAll("fees");
  filteredFees = [...currentFees];
  renderFeesDisplay();
  updateStats();
}

// Load filter options
function loadFilterOptions() {
  const courseFilter = document.getElementById("courseFilter");
  const studentSelect = document.getElementById("studentSelect");

  if (courseFilter || studentSelect) {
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
  }
}

// Search fees
function searchFees(query) {
  if (!query.trim()) {
    filteredFees = [...currentFees];
  } else {
    const searchTerm = query.toLowerCase();
    filteredFees = currentFees.filter(
      (fee) =>
        fee.studentName?.toLowerCase().includes(searchTerm) ||
        fee.studentId?.toLowerCase().includes(searchTerm) ||
        fee.feeType?.toLowerCase().includes(searchTerm) ||
        fee.course?.toLowerCase().includes(searchTerm) ||
        fee.transactionId?.toLowerCase().includes(searchTerm) ||
        fee.paymentMethod?.toLowerCase().includes(searchTerm)
    );
  }

  currentPage = 1;
  renderFeesDisplay();
}

// Apply filters
function applyFilters() {
  const searchTerm = document.getElementById("feesSearch")?.value || "";
  const selectedCourse =
    document.getElementById("courseFilter")?.value || "all";
  const selectedFeeType =
    document.getElementById("feeTypeFilter")?.value || "all";
  const selectedStatus =
    document.getElementById("statusFilter")?.value || "all";
  const selectedDateRange =
    document.getElementById("dateRangeFilter")?.value || "all";

  filteredFees = currentFees.filter((fee) => {
    const matchesSearch =
      !searchTerm.trim() ||
      fee.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fee.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fee.feeType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fee.course?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fee.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fee.paymentMethod?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCourse =
      selectedCourse === "all" || fee.course === selectedCourse;
    const matchesFeeType =
      selectedFeeType === "all" || fee.feeType === selectedFeeType;
    const matchesStatus =
      selectedStatus === "all" || fee.status === selectedStatus;

    let matchesDateRange = true;
    if (selectedDateRange !== "all") {
      const today = new Date();
      const feeDate = new Date(fee.paidDate || fee.dueDate);

      switch (selectedDateRange) {
        case "today":
          matchesDateRange = feeDate.toDateString() === today.toDateString();
          break;
        case "week":
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDateRange = feeDate >= weekAgo;
          break;
        case "month":
          matchesDateRange =
            feeDate.getMonth() === today.getMonth() &&
            feeDate.getFullYear() === today.getFullYear();
          break;
        case "quarter":
          const quarter = Math.floor(today.getMonth() / 3);
          const feeQuarter = Math.floor(feeDate.getMonth() / 3);
          matchesDateRange =
            feeQuarter === quarter &&
            feeDate.getFullYear() === today.getFullYear();
          break;
        case "year":
          matchesDateRange = feeDate.getFullYear() === today.getFullYear();
          break;
      }
    }

    return (
      matchesSearch &&
      matchesCourse &&
      matchesFeeType &&
      matchesStatus &&
      matchesDateRange
    );
  });

  currentPage = 1;
  renderFeesDisplay();
}

// Clear all filters
function clearAllFilters() {
  document.getElementById("feesSearch").value = "";
  document.getElementById("courseFilter").value = "all";
  document.getElementById("feeTypeFilter").value = "all";
  document.getElementById("statusFilter").value = "all";
  document.getElementById("dateRangeFilter").value = "all";

  filteredFees = [...currentFees];
  currentPage = 1;
  renderFeesDisplay();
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
  renderFeesDisplay();
}

// Render fees display (cards or table)
function renderFeesDisplay() {
  if (currentView === "cards") {
    renderPaymentCards();
  } else {
    renderPaymentTable();
  }
  updatePagination();
}

// Render payment cards
function renderPaymentCards() {
  const container = document.getElementById("paymentCardsContainer");
  const emptyState = document.getElementById("emptyState");

  if (!container) return;

  // Calculate pagination
  const totalItems = filteredFees.length;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredFees.slice(startIndex, endIndex);

  // Show/hide empty state
  if (filteredFees.length === 0) {
    container.innerHTML = "";
    if (emptyState) emptyState.style.display = "flex";
  } else {
    if (emptyState) emptyState.style.display = "none";

    container.innerHTML = currentItems
      .map((fee) => {
        const balance = fee.totalAmount - fee.paidAmount;
        const statusClass = fee.status.toLowerCase();

        return `
        <div class="payment-card status-${statusClass}">
          <div class="payment-card-header">
            <div class="payment-info">
              <div class="fee-type">${fee.feeType || "N/A"}</div>
              <div class="fee-amount">₹${formatCurrency(fee.totalAmount)}</div>
              <div class="payment-dates">
                Due: ${formatDate(fee.dueDate)} ${
          fee.paidDate ? `| Paid: ${formatDate(fee.paidDate)}` : ""
        }
              </div>
            </div>
            <div class="status-display">
              <div class="status-badge status-${statusClass}">${
          fee.status
        }</div>
              ${
                fee.paymentMethod
                  ? `<div class="payment-method">${fee.paymentMethod}</div>`
                  : ""
              }
            </div>
          </div>
          
          <div class="payment-card-body">
            <div class="student-info-card">
              <div class="student-avatar-card">
                ${
                  fee.studentName
                    ? fee.studentName.charAt(0).toUpperCase()
                    : "S"
                }
              </div>
              <div class="student-details-card">
                <div class="student-name-card">${
                  fee.studentName || "Unknown Student"
                }</div>
                <div class="student-id-card">${fee.studentId || "N/A"} • ${
          fee.course || "N/A"
        }</div>
              </div>
            </div>
            
            <div class="payment-breakdown">
              <div class="breakdown-item">
                <div class="breakdown-label">Paid Amount</div>
                <div class="breakdown-value">₹${formatCurrency(
                  fee.paidAmount
                )}</div>
              </div>
              <div class="breakdown-item">
                <div class="breakdown-label">Balance</div>
                <div class="breakdown-value">₹${formatCurrency(balance)}</div>
              </div>
            </div>
          </div>
          
          <div class="payment-card-actions">
            <button class="card-action-btn view-details-btn" onclick="viewPaymentDetails(${
              fee.id
            })">
              <i class="fas fa-eye"></i>
              Details
            </button>
            <button class="card-action-btn edit-payment-btn" onclick="editPaymentRecord(${
              fee.id
            })">
              <i class="fas fa-edit"></i>
              Edit
            </button>
            <button class="card-action-btn delete-payment-btn" onclick="deletePaymentRecord(${
              fee.id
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

  updateRecordsInfo(filteredFees.length, startIndex, endIndex);
}

// Render payment table
function renderPaymentTable() {
  const tableBody = document.getElementById("feesTableBody");
  const emptyState = document.getElementById("emptyState");

  if (!tableBody) return;

  // Calculate pagination
  const totalItems = filteredFees.length;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredFees.slice(startIndex, endIndex);

  // Show/hide empty state
  if (filteredFees.length === 0) {
    tableBody.innerHTML = "";
    if (emptyState) emptyState.style.display = "flex";
  } else {
    if (emptyState) emptyState.style.display = "none";

    tableBody.innerHTML = currentItems
      .map((fee) => {
        const statusClass = fee.status.toLowerCase();

        return `
        <tr class="table-row">
          <td>
            <div class="student-info-table">
              <div class="student-name">${fee.studentName || "Unknown"}</div>
              <div class="student-id">${fee.studentId || "N/A"}</div>
            </div>
          </td>
          <td>
            <div class="fee-type-name">${fee.feeType || "N/A"}</div>
          </td>
          <td>
            <div class="amount-display">
              <div class="total-amount">₹${formatCurrency(
                fee.totalAmount
              )}</div>
              <div class="paid-amount">Paid: ₹${formatCurrency(
                fee.paidAmount
              )}</div>
            </div>
          </td>
          <td>
            <span class="status-badge status-${statusClass}">${
          fee.status
        }</span>
          </td>
          <td>
            <div class="date-display">${formatDate(fee.dueDate)}</div>
          </td>
          <td>
            <div class="date-display">${
              fee.paidDate ? formatDate(fee.paidDate) : "—"
            }</div>
          </td>
          <td>
            <div class="table-actions">
              <button class="table-action-btn view-btn" onclick="viewPaymentDetails(${
                fee.id
              })" title="View Details">
                <i class="fas fa-eye"></i>
              </button>
              <button class="table-action-btn edit-btn" onclick="editPaymentRecord(${
                fee.id
              })" title="Edit Payment">
                <i class="fas fa-edit"></i>
              </button>
              <button class="table-action-btn delete-btn" onclick="deletePaymentRecord(${
                fee.id
              })" title="Delete Payment">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
      })
      .join("");
  }

  updateRecordsInfo(filteredFees.length, startIndex, endIndex);
}

// Format currency for display
function formatCurrency(amount) {
  if (!amount) return "0";
  return amount.toLocaleString("en-IN");
}

// Update records info
function updateRecordsInfo(total, start, end) {
  const recordsInfo = document.getElementById("recordsInfo");
  if (recordsInfo) {
    const showing = Math.min(end, total);
    recordsInfo.textContent = `Showing ${
      start + 1
    }-${showing} of ${total} records`;
  }
}

// Update pagination
function updatePagination() {
  const pagination = document.getElementById("pagination");
  const totalPages = Math.ceil(filteredFees.length / itemsPerPage);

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
  renderFeesDisplay();

  // Smooth scroll to records
  const recordsSection = document.querySelector(".records-section");
  if (recordsSection) {
    recordsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Update statistics
function updateStats() {
  const totalCollected = document.getElementById("totalCollected");
  const pendingAmount = document.getElementById("pendingAmount");
  const collectionRate = document.getElementById("collectionRate");
  const monthlyTarget = document.getElementById("monthlyTarget");

  // Calculate total collected
  const collected = currentFees.reduce(
    (sum, fee) => sum + (fee.paidAmount || 0),
    0
  );
  if (totalCollected) {
    totalCollected.textContent = `₹${formatCurrency(collected)}`;
    totalCollected.classList.add("updated");
    setTimeout(() => totalCollected.classList.remove("updated"), 500);
  }

  // Calculate pending amount
  const pending = currentFees.reduce(
    (sum, fee) => sum + (fee.totalAmount - (fee.paidAmount || 0)),
    0
  );
  if (pendingAmount) {
    pendingAmount.textContent = `₹${formatCurrency(pending)}`;
    pendingAmount.classList.add("updated");
    setTimeout(() => pendingAmount.classList.remove("updated"), 500);
  }

  // Calculate collection rate
  const totalAmount = currentFees.reduce(
    (sum, fee) => sum + fee.totalAmount,
    0
  );
  const rate =
    totalAmount > 0 ? Math.round((collected / totalAmount) * 100) : 0;
  if (collectionRate) {
    collectionRate.textContent = `${rate}%`;
    collectionRate.classList.add("updated");
    setTimeout(() => collectionRate.classList.remove("updated"), 500);
  }

  // Calculate monthly target (current month collections)
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyCollected = currentFees
    .filter((fee) => {
      if (!fee.paidDate) return false;
      const paidDate = new Date(fee.paidDate);
      return (
        paidDate.getMonth() === currentMonth &&
        paidDate.getFullYear() === currentYear
      );
    })
    .reduce((sum, fee) => sum + (fee.paidAmount || 0), 0);

  if (monthlyTarget) {
    monthlyTarget.textContent = `₹${formatCurrency(monthlyCollected)}`;
    monthlyTarget.classList.add("updated");
    setTimeout(() => monthlyTarget.classList.remove("updated"), 500);
  }
}

// Open add payment modal
function openAddPaymentModal() {
  editingFeeId = null;
  const modal = document.getElementById("paymentModal");
  const modalTitle = document.getElementById("paymentModalTitle");
  const saveBtn = document.getElementById("savePaymentBtn");

  if (modalTitle) modalTitle.textContent = "Add Payment Record";
  if (saveBtn) saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Payment';

  const form = document.getElementById("paymentForm");
  if (form) form.reset();

  // Set today's date as default due date
  const dueDate = document.getElementById("dueDate");
  if (dueDate) {
    const today = new Date();
    today.setDate(today.getDate() + 30); // Default to 30 days from now
    dueDate.value = today.toISOString().split("T")[0];
  }

  hidePaymentPreview();
  if (modal) modal.classList.add("show");
}

// Edit payment record
function editPaymentRecord(feeId) {
  const fee = currentFees.find((f) => f.id === feeId);
  if (!fee) return;

  editingFeeId = feeId;
  const modal = document.getElementById("paymentModal");
  const modalTitle = document.getElementById("paymentModalTitle");
  const saveBtn = document.getElementById("savePaymentBtn");

  if (modalTitle) modalTitle.textContent = "Edit Payment Record";
  if (saveBtn) saveBtn.innerHTML = '<i class="fas fa-save"></i> Update Payment';

  // Populate form with fee data
  const fields = [
    "studentSelect",
    "feeTypeSelect",
    "totalAmount",
    "paidAmount",
    "dueDate",
    "paidDate",
    "paymentMethod",
    "transactionId",
    "remarks",
  ];

  const fieldMap = {
    studentSelect: "studentId",
    feeTypeSelect: "feeType",
    totalAmount: "totalAmount",
    paidAmount: "paidAmount",
    dueDate: "dueDate",
    paidDate: "paidDate",
    paymentMethod: "paymentMethod",
    transactionId: "transactionId",
    remarks: "remarks",
  };

  fields.forEach((fieldId) => {
    const element = document.getElementById(fieldId);
    const dataKey = fieldMap[fieldId];
    if (element && fee[dataKey] !== undefined) {
      element.value = fee[dataKey] || "";
    }
  });

  updatePaymentPreview();
  if (modal) modal.classList.add("show");
}

// View payment details
function viewPaymentDetails(feeId) {
  const fee = currentFees.find((f) => f.id === feeId);
  if (!fee) return;

  const detailsModal = document.getElementById("detailsModal");
  const detailsContent = document.getElementById("paymentDetailsContent");
  const editFromDetailsBtn = document.getElementById("editFromDetailsBtn");

  if (detailsContent) {
    const balance = fee.totalAmount - fee.paidAmount;
    const statusClass = fee.status.toLowerCase();

    detailsContent.innerHTML = `
      <div class="payment-details-header">
        <div class="payment-icon-large">
          <i class="fas fa-receipt"></i>
        </div>
        <div class="payment-info">
          <h2>${fee.feeType || "Unknown Fee"}</h2>
          <p class="fee-amount">₹${formatCurrency(fee.totalAmount)}</p>
          <p class="student-info">${fee.studentName || "Unknown"} (${
      fee.studentId || "N/A"
    })</p>
        </div>
      </div>
      
      <div class="payment-details-grid">
        <div class="detail-item">
          <label>Student Name</label>
          <span>${fee.studentName || "Not specified"}</span>
        </div>
        <div class="detail-item">
          <label>Student ID</label>
          <span>${fee.studentId || "Not specified"}</span>
        </div>
        <div class="detail-item">
          <label>Course</label>
          <span>${fee.course || "Not specified"}</span>
        </div>
        <div class="detail-item">
          <label>Fee Type</label>
          <span>${fee.feeType || "Not specified"}</span>
        </div>
        <div class="detail-item">
          <label>Total Amount</label>
          <span>₹${formatCurrency(fee.totalAmount)}</span>
        </div>
        <div class="detail-item">
          <label>Paid Amount</label>
          <span>₹${formatCurrency(fee.paidAmount)}</span>
        </div>
        <div class="detail-item">
          <label>Balance</label>
          <span>₹${formatCurrency(balance)}</span>
        </div>
        <div class="detail-item">
          <label>Status</label>
          <span class="status-badge status-${statusClass}">${fee.status}</span>
        </div>
        <div class="detail-item">
          <label>Due Date</label>
          <span>${formatDate(fee.dueDate)}</span>
        </div>
        <div class="detail-item">
          <label>Paid Date</label>
          <span>${fee.paidDate ? formatDate(fee.paidDate) : "Not paid"}</span>
        </div>
        ${
          fee.paymentMethod
            ? `
          <div class="detail-item">
            <label>Payment Method</label>
            <span>${fee.paymentMethod}</span>
          </div>
        `
            : ""
        }
        ${
          fee.transactionId
            ? `
          <div class="detail-item">
            <label>Transaction ID</label>
            <span>${fee.transactionId}</span>
          </div>
        `
            : ""
        }
        ${
          fee.remarks
            ? `
          <div class="detail-item full-width">
            <label>Remarks</label>
            <span>${fee.remarks}</span>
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
      editPaymentRecord(feeId);
    };
  }

  if (detailsModal) detailsModal.classList.add("show");
}

// Delete payment record
function deletePaymentRecord(feeId) {
  const fee = currentFees.find((f) => f.id === feeId);
  if (!fee) return;

  const deleteModal = document.getElementById("deleteModal");
  const confirmBtn = document.getElementById("confirmDeleteBtn");

  if (deleteModal) deleteModal.classList.add("show");

  if (confirmBtn) {
    confirmBtn.onclick = () => {
      const result = storageManager.delete("fees", feeId);
      if (result.success) {
        showNotification("Payment record deleted successfully!", "success");
        loadFeesData();
        closeDeleteModal();
      } else {
        showNotification(
          "Error deleting payment record: " + result.error,
          "error"
        );
      }
    };
  }
}

// Update payment preview in modal
function updatePaymentPreview() {
  const totalAmount = document.getElementById("totalAmount")?.value;
  const paidAmount = document.getElementById("paidAmount")?.value;
  const paymentPreview = document.getElementById("paymentPreview");
  const previewDetails = document.getElementById("previewDetails");

  if (totalAmount && paidAmount && paymentPreview && previewDetails) {
    const total = parseFloat(totalAmount);
    const paid = parseFloat(paidAmount);
    const balance = total - paid;
    const status =
      paid >= total ? "Paid" : paid > 0 ? "Partial Payment" : "Pending";

    previewDetails.innerHTML = `
      <strong>Total:</strong> ₹${formatCurrency(total)}<br>
      <strong>Paid:</strong> ₹${formatCurrency(paid)}<br>
      <strong>Balance:</strong> ₹${formatCurrency(balance)}<br>
      <strong>Status:</strong> ${status}
    `;

    paymentPreview.style.display = "block";
  }
}

// Hide payment preview
function hidePaymentPreview() {
  const paymentPreview = document.getElementById("paymentPreview");
  if (paymentPreview) paymentPreview.style.display = "none";
}

// Handle payment form submission
function handlePaymentFormSubmit(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const paymentData = Object.fromEntries(formData.entries());

  // Enhanced validation
  const requiredFields = [
    "studentId",
    "feeType",
    "totalAmount",
    "paidAmount",
    "dueDate",
  ];
  const missingFields = requiredFields.filter(
    (field) => !paymentData[field] || !paymentData[field].toString().trim()
  );

  if (missingFields.length > 0) {
    showNotification(
      `Please fill in all required fields: ${missingFields.join(", ")}`,
      "error"
    );
    return;
  }

  // Validate amounts
  const totalAmount = parseFloat(paymentData.totalAmount);
  const paidAmount = parseFloat(paymentData.paidAmount);

  if (totalAmount <= 0) {
    showNotification("Total amount must be greater than 0", "error");
    return;
  }

  if (paidAmount < 0 || paidAmount > totalAmount) {
    showNotification("Paid amount must be between 0 and total amount", "error");
    return;
  }

  // Calculate status
  let status = "Pending";
  if (paidAmount >= totalAmount) {
    status = "Paid";
  } else if (paidAmount > 0) {
    status = "Partial";
  } else {
    const dueDate = new Date(paymentData.dueDate);
    const today = new Date();
    if (dueDate < today) {
      status = "Overdue";
    }
  }

  paymentData.status = status;
  paymentData.totalAmount = totalAmount;
  paymentData.paidAmount = paidAmount;

  // Get student details
  const students = storageManager.getAll("students");
  const student = students.find((s) => s.studentId === paymentData.studentId);

  if (student) {
    paymentData.studentName = student.name;
    paymentData.course = student.course;
  }

  let result;

  if (editingFeeId) {
    // Update existing payment
    result = storageManager.update("fees", editingFeeId, paymentData);
    if (result.success) {
      showNotification("Payment record updated successfully!", "success");
    }
  } else {
    // Add new payment
    result = storageManager.create("fees", paymentData);
    if (result.success) {
      showNotification("Payment record added successfully!", "success");
    }
  }

  if (result.success) {
    loadFeesData();
    closePaymentModal();
  } else {
    showNotification("Error saving payment record: " + result.error, "error");
  }
}

// Modal functions
function closePaymentModal() {
  const modal = document.getElementById("paymentModal");
  if (modal) modal.classList.remove("show");

  const form = document.getElementById("paymentForm");
  if (form) form.reset();

  hidePaymentPreview();
  editingFeeId = null;
}

function closeDetailsModal() {
  const modal = document.getElementById("detailsModal");
  if (modal) modal.classList.remove("show");
}

function closeDeleteModal() {
  const modal = document.getElementById("deleteModal");
  if (modal) modal.classList.remove("show");

  const confirmBtn = document.getElementById("confirmDeleteBtn");
  if (confirmBtn) confirmBtn.onclick = null;
}

// Utility functions
function exportFeesData() {
  if (filteredFees.length === 0) {
    showNotification("No fees data to export", "warning");
    return;
  }

  try {
    const csvData = filteredFees.map((fee) => {
      const balance = fee.totalAmount - fee.paidAmount;
      return {
        "Student ID": fee.studentId,
        "Student Name": fee.studentName,
        Course: fee.course,
        "Fee Type": fee.feeType,
        "Total Amount": fee.totalAmount,
        "Paid Amount": fee.paidAmount,
        Balance: balance,
        Status: fee.status,
        "Due Date": fee.dueDate,
        "Paid Date": fee.paidDate || "",
        "Payment Method": fee.paymentMethod || "",
        "Transaction ID": fee.transactionId || "",
        Remarks: fee.remarks || "",
      };
    });

    const csv = convertToCSV(csvData);
    downloadCSV(
      csv,
      `fees-report-${new Date().toISOString().split("T")[0]}.csv`
    );

    showNotification("Fees data exported successfully!", "success");
  } 
  catch (error){
    showNotification("Error exporting data: " + error.message, "error");
  }
}

function generateReport() {
  showNotification("Generating comprehensive fees report...", "info");
  // This could generate a more detailed report
  setTimeout(() => {
    exportFeesData();
  }, 1000);
}

function generateReceipt() {
  showNotification(
    "Receipt generation feature will be implemented soon as possible",
    "info"
  );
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
    `;
    document.head.appendChild(styles);
  }

  document.body.appendChild(notification);
  //  Auto remove after 10 seconds
  // Auto remove after 5 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = "slideInRight 0.3s ease-out reverse";
      setTimeout(() => notification.remove(), 300);
    }
  }, 5000);
}

// Make functions globally available
window.openAddPaymentModal = openAddPaymentModal;
window.editPaymentRecord = editPaymentRecord;
window.viewPaymentDetails = viewPaymentDetails;
window.deletePaymentRecord = deletePaymentRecord;
window.closePaymentModal = closePaymentModal;
window.closeDetailsModal = closeDetailsModal;
window.closeDeleteModal = closeDeleteModal;
window.switchView = switchView;
window.clearAllFilters = clearAllFilters;
window.exportFeesData = exportFeesData;
window.generateReport = generateReport;
window.generateReceipt = generateReceipt;
window.changePage = changePage;
