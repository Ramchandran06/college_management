// Enhanced Timetable JavaScript with Ultra Modern Calendar-Based Interface

document.addEventListener("DOMContentLoaded", () => {
  initializeTimetablePage();
});

// Global variables
let currentTimetable = [];
let filteredTimetable = [];
let currentPage = 1;
let itemsPerPage = 20;
let currentView = "calendar";
let editingClassId = null;

// Time slots for the timetable
const timeSlots = [
  "09:00-10:00",
  "10:00-11:00",
  "11:00-12:00",
  "12:00-13:00",
  "14:00-15:00",
  "15:00-16:00",
  "16:00-17:00",
  "17:00-18:00",
];

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// Initialize the timetable page
function initializeTimetablePage() {
  loadTimetableData();
  loadFilterOptions();
  updateStats();
  setupEventListeners();
  loadSampleData(); // Load sample data if empty
}

// Load sample data for demonstration
function loadSampleData() {
  const existingStudents = storageManager.getAll("students");
  const existingFaculty = storageManager.getAll("faculty");
  const existingTimetable = storageManager.getAll("timetable");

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
    ];

    sampleStudents.forEach((student) => {
      storageManager.create("students", student);
    });
  }

  // Create sample faculty if none exist
  if (existingFaculty.length === 0) {
    const sampleFaculty = [
      {
        id: 1,
        name: "Dr. Alice Brown",
        employeeId: "FAC001",
        department: "Computer Science",
        email: "alice.brown@college.edu",
        specialization: "Web Development",
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        name: "Dr. James White",
        employeeId: "FAC002",
        department: "Commerce",
        email: "james.white@college.edu",
        specialization: "Financial Accounting",
        createdAt: new Date().toISOString(),
      },
      {
        id: 3,
        name: "Prof. Mary Lee",
        employeeId: "FAC003",
        department: "English",
        email: "mary.lee@college.edu",
        specialization: "Literature",
        createdAt: new Date().toISOString(),
      },
      {
        id: 4,
        name: "Dr. Raj Kumar",
        employeeId: "FAC004",
        department: "Computer Science",
        email: "raj.kumar@college.edu",
        specialization: "Data Structures",
        createdAt: new Date().toISOString(),
      },
      {
        id: 5,
        name: "Dr. Priya Singh",
        employeeId: "FAC005",
        department: "Commerce",
        email: "priya.singh@college.edu",
        specialization: "Business Management",
        createdAt: new Date().toISOString(),
      },
    ];

    sampleFaculty.forEach((faculty) => {
      storageManager.create("faculty", faculty);
    });
  }

  // Create sample timetable if none exist
  if (existingTimetable.length === 0) {
    const courses = ["B.Sc. Computer Science", "B.Com", "B.A. English"];
    const subjects = {
      "B.Sc. Computer Science": [
        "Web Development",
        "Data Structures",
        "Database Systems",
        "Programming",
        "Software Engineering",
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
        "Grammar",
      ],
    };

    const faculty = storageManager.getAll("faculty");
    const rooms = [
      "Room 101",
      "Room 102",
      "Lab A",
      "Lab B",
      "Seminar Hall",
      "Computer Lab",
      "Library Hall",
    ];
    const classTypes = ["Lecture", "Lab", "Tutorial", "Seminar"];

    const sampleTimetable = [];
    let classId = 1;

    days.forEach((day, dayIndex) => {
      timeSlots.forEach((timeSlot, slotIndex) => {
        // Not every slot should have a class (realistic timetable)
        if (Math.random() > 0.3) {
          const course = courses[Math.floor(Math.random() * courses.length)];
          const courseSubjects = subjects[course];
          const subject =
            courseSubjects[Math.floor(Math.random() * courseSubjects.length)];
          const facultyMember =
            faculty[Math.floor(Math.random() * faculty.length)];
          const room = rooms[Math.floor(Math.random() * rooms.length)];
          const classType =
            classTypes[Math.floor(Math.random() * classTypes.length)];

          sampleTimetable.push({
            id: classId++,
            course: course,
            subject: subject,
            faculty: facultyMember.name,
            facultyId: facultyMember.employeeId,
            room: room,
            day: day,
            timeSlot: timeSlot,
            classType: classType,
            duration: 60,
            notes:
              classType === "Lab"
                ? "Bring lab manuals"
                : classType === "Tutorial"
                ? "Interactive session"
                : "",
            createdAt: new Date().toISOString(),
          });
        }
      });
    });

    sampleTimetable.forEach((classEntry) => {
      storageManager.create("timetable", classEntry);
    });
  }
}

// Setup event listeners
function setupEventListeners() {
  const timetableSearch = document.getElementById("timetableSearch");
  const courseFilter = document.getElementById("courseFilter");
  const facultyFilter = document.getElementById("facultyFilter");
  const roomFilter = document.getElementById("roomFilter");
  const dayFilter = document.getElementById("dayFilter");

  timetableSearch?.addEventListener("input", (e) => {
    searchTimetable(e.target.value);
  });

  courseFilter?.addEventListener("change", applyFilters);
  facultyFilter?.addEventListener("change", applyFilters);
  roomFilter?.addEventListener("change", applyFilters);
  dayFilter?.addEventListener("change", applyFilters);

  const classForm = document.getElementById("classForm");
  classForm?.addEventListener("submit", handleClassFormSubmit);

  // Conflict detection
  const daySelect = document.getElementById("daySelect");
  const timeSlotSelect = document.getElementById("timeSlotSelect");
  const facultySelect = document.getElementById("facultySelect");
  const roomInput = document.getElementById("roomInput");

  [daySelect, timeSlotSelect, facultySelect, roomInput].forEach((element) => {
    element?.addEventListener("change", checkForConflicts);
  });

  const overlay = document.getElementById("overlay");
  overlay?.addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    sidebar?.classList.remove("open");
    overlay?.classList.remove("active");
  });
}

// Load timetable data from localStorage
function loadTimetableData() {
  currentTimetable = storageManager.getAll("timetable");
  filteredTimetable = [...currentTimetable];
  renderTimetableDisplay();
  updateStats();
}

// Load filter options
function loadFilterOptions() {
  const courseFilter = document.getElementById("courseFilter");
  const facultyFilter = document.getElementById("facultyFilter");
  const roomFilter = document.getElementById("roomFilter");
  const courseSelect = document.getElementById("courseSelect");
  const facultySelect = document.getElementById("facultySelect");

  if (courseFilter || courseSelect) {
    const courses = [
      ...new Set(currentTimetable.map((cls) => cls.course)),
    ].filter((course) => course);
    const courseOptions = courses
      .map((course) => `<option value="${course}">${course}</option>`)
      .join("");

    if (courseFilter) {
      courseFilter.innerHTML =
        '<option value="all">All Courses</option>' + courseOptions;
    }

    if (courseSelect) {
      courseSelect.innerHTML =
        '<option value="">Select Course</option>' + courseOptions;
    }
  }

  if (facultyFilter || facultySelect) {
    const faculty = storageManager.getAll("faculty");
    const facultyOptions = faculty
      .map((fac) => `<option value="${fac.name}">${fac.name}</option>`)
      .join("");

    if (facultyFilter) {
      facultyFilter.innerHTML =
        '<option value="all">All Faculty</option>' + facultyOptions;
    }

    if (facultySelect) {
      facultySelect.innerHTML =
        '<option value="">Select Faculty</option>' + facultyOptions;
    }
  }

  if (roomFilter) {
    const rooms = [...new Set(currentTimetable.map((cls) => cls.room))].filter(
      (room) => room
    );
    const roomOptions = rooms
      .map((room) => `<option value="${room}">${room}</option>`)
      .join("");
    roomFilter.innerHTML =
      '<option value="all">All Rooms</option>' + roomOptions;
  }
}

// Search timetable
function searchTimetable(query) {
  if (!query.trim()) {
    filteredTimetable = [...currentTimetable];
  } else {
    const searchTerm = query.toLowerCase();
    filteredTimetable = currentTimetable.filter(
      (cls) =>
        cls.course?.toLowerCase().includes(searchTerm) ||
        cls.subject?.toLowerCase().includes(searchTerm) ||
        cls.faculty?.toLowerCase().includes(searchTerm) ||
        cls.room?.toLowerCase().includes(searchTerm) ||
        cls.classType?.toLowerCase().includes(searchTerm) ||
        cls.day?.toLowerCase().includes(searchTerm)
    );
  }

  currentPage = 1;
  renderTimetableDisplay();
}

// Apply filters
function applyFilters() {
  const searchTerm = document.getElementById("timetableSearch")?.value || "";
  const selectedCourse =
    document.getElementById("courseFilter")?.value || "all";
  const selectedFaculty =
    document.getElementById("facultyFilter")?.value || "all";
  const selectedRoom = document.getElementById("roomFilter")?.value || "all";
  const selectedDay = document.getElementById("dayFilter")?.value || "all";

  filteredTimetable = currentTimetable.filter((cls) => {
    const matchesSearch =
      !searchTerm.trim() ||
      cls.course?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.faculty?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.room?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.classType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.day?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCourse =
      selectedCourse === "all" || cls.course === selectedCourse;
    const matchesFaculty =
      selectedFaculty === "all" || cls.faculty === selectedFaculty;
    const matchesRoom = selectedRoom === "all" || cls.room === selectedRoom;
    const matchesDay = selectedDay === "all" || cls.day === selectedDay;

    return (
      matchesSearch &&
      matchesCourse &&
      matchesFaculty &&
      matchesRoom &&
      matchesDay
    );
  });

  currentPage = 1;
  renderTimetableDisplay();
}

// Clear all filters
function clearAllFilters() {
  document.getElementById("timetableSearch").value = "";
  document.getElementById("courseFilter").value = "all";
  document.getElementById("facultyFilter").value = "all";
  document.getElementById("roomFilter").value = "all";
  document.getElementById("dayFilter").value = "all";

  filteredTimetable = [...currentTimetable];
  currentPage = 1;
  renderTimetableDisplay();
}

// Switch between calendar and list view
function switchView(viewType) {
  currentView = viewType;

  const calendarViewBtn = document.getElementById("calendarViewBtn");
  const listViewBtn = document.getElementById("listViewBtn");
  const calendarView = document.getElementById("calendarView");
  const listView = document.getElementById("listView");

  if (viewType === "calendar") {
    calendarViewBtn?.classList.add("active");
    listViewBtn?.classList.remove("active");
    if (calendarView) calendarView.style.display = "block";
    if (listView) listView.style.display = "none";
  } else {
    listViewBtn?.classList.add("active");
    calendarViewBtn?.classList.remove("active");
    if (listView) listView.style.display = "block";
    if (calendarView) calendarView.style.display = "none";
    itemsPerPage = 12;
  }

  renderTimetableDisplay();
}

// Render timetable display (calendar or list)
function renderTimetableDisplay() {
  if (currentView === "calendar") {
    renderCalendarView();
  } else {
    renderListView();
  }
  updateScheduleInfo();
}

// Render calendar view
function renderCalendarView() {
  const calendarGrid = document.getElementById("calendarGrid");
  const emptyState = document.getElementById("emptyState");

  if (!calendarGrid) return;

  if (filteredTimetable.length === 0) {
    calendarGrid.innerHTML = "";
    if (emptyState) emptyState.style.display = "flex";
    return;
  } else {
    if (emptyState) emptyState.style.display = "none";
  }

  // Create calendar grid
  let gridHTML = "";

  // Header row
  gridHTML += '<div class="time-header">Time</div>';
  days.forEach((day) => {
    gridHTML += `<div class="day-header">${day}</div>`;
  });

  // Time slots rows
  timeSlots.forEach((timeSlot) => {
    gridHTML += `<div class="time-slot">${formatTimeSlot(timeSlot)}</div>`;

    days.forEach((day) => {
      const classForSlot = filteredTimetable.find(
        (cls) => cls.day === day && cls.timeSlot === timeSlot
      );

      if (classForSlot) {
        gridHTML += `
          <div class="class-cell">
            <div class="class-slot ${classForSlot.classType.toLowerCase()}" onclick="viewClassDetails(${
          classForSlot.id
        })">
              <div class="class-info">
                <div class="class-subject">${classForSlot.subject}</div>
                <div class="class-course">${classForSlot.course}</div>
              </div>
              <div class="class-details">
                <div class="class-faculty">${classForSlot.faculty}</div>
                <div class="class-room">${classForSlot.room}</div>
              </div>
            </div>
          </div>
        `;
      } else {
        gridHTML += `
          <div class="class-cell empty" onclick="quickAddClass('${day}', '${timeSlot}')">
            <i class="fas fa-plus" style="color: #d1d5db;"></i>
          </div>
        `;
      }
    });
  });

  calendarGrid.innerHTML = gridHTML;
}

// Render list view
function renderListView() {
  const container = document.getElementById("classesCardsContainer");
  const emptyState = document.getElementById("emptyState");

  if (!container) return;

  // Calculate pagination
  const totalItems = filteredTimetable.length;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredTimetable.slice(startIndex, endIndex);

  // Show/hide empty state
  if (filteredTimetable.length === 0) {
    container.innerHTML = "";
    if (emptyState) emptyState.style.display = "flex";
  } else {
    if (emptyState) emptyState.style.display = "none";

    container.innerHTML = currentItems
      .map(
        (cls) => `
      <div class="class-card ${cls.classType.toLowerCase()}">
        <div class="class-card-header">
          <div class="class-card-info">
            <div class="class-card-type">${cls.classType || "Lecture"}</div>
            <div class="class-card-subject">${
              cls.subject || "Unknown Subject"
            }</div>
            <div class="class-card-course">${
              cls.course || "Unknown Course"
            }</div>
          </div>
          <div class="class-card-time">
            <div class="day-badge">${cls.day}</div>
            <div class="time-display">${formatTimeSlot(cls.timeSlot)}</div>
          </div>
        </div>
        
        <div class="class-card-body">
          <div class="class-card-details">
            <div class="detail-item">
              <div class="detail-label">Faculty</div>
              <div class="detail-value">${cls.faculty || "TBA"}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">Room</div>
              <div class="detail-value">${cls.room || "TBA"}</div>
            </div>
          </div>
        </div>
        
        <div class="class-card-actions">
          <button class="card-action-btn view-details-btn" onclick="viewClassDetails(${
            cls.id
          })">
            <i class="fas fa-eye"></i>
            Details
          </button>
          <button class="card-action-btn edit-class-btn" onclick="editClassSchedule(${
            cls.id
          })">
            <i class="fas fa-edit"></i>
            Edit
          </button>
          <button class="card-action-btn delete-class-btn" onclick="deleteClassSchedule(${
            cls.id
          })">
            <i class="fas fa-trash"></i>
            Delete
          </button>
        </div>
      </div>
    `
      )
      .join("");
  }
}

// Format time slot for display
function formatTimeSlot(timeSlot) {
  if (!timeSlot) return "";
  const [start, end] = timeSlot.split("-");
  const formatTime = (time) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };
  return `${formatTime(start)} - ${formatTime(end)}`;
}

// Update schedule info
function updateScheduleInfo() {
  const scheduleInfo = document.getElementById("scheduleInfo");
  if (scheduleInfo) {
    scheduleInfo.textContent = `Showing ${filteredTimetable.length} classes`;
  }
}

// Update statistics
function updateStats() {
  const totalClasses = document.getElementById("totalClasses");
  const activeCourses = document.getElementById("activeCourses");
  const facultyUtilization = document.getElementById("facultyUtilization");
  const roomOccupancy = document.getElementById("roomOccupancy");

  if (totalClasses) {
    totalClasses.textContent = currentTimetable.length;
    totalClasses.classList.add("updated");
    setTimeout(() => totalClasses.classList.remove("updated"), 500);
  }

  // Count active courses
  const uniqueCourses = [
    ...new Set(currentTimetable.map((cls) => cls.course)),
  ].filter((course) => course);
  if (activeCourses) {
    activeCourses.textContent = uniqueCourses.length;
    activeCourses.classList.add("updated");
    setTimeout(() => activeCourses.classList.remove("updated"), 500);
  }

  // Calculate faculty utilization
  const totalFaculty = storageManager.getAll("faculty").length;
  const activeFaculty = [
    ...new Set(currentTimetable.map((cls) => cls.faculty)),
  ].filter((faculty) => faculty);
  const utilization =
    totalFaculty > 0
      ? Math.round((activeFaculty.length / totalFaculty) * 100)
      : 0;

  if (facultyUtilization) {
    facultyUtilization.textContent = `${utilization}%`;
    facultyUtilization.classList.add("updated");
    setTimeout(() => facultyUtilization.classList.remove("updated"), 500);
  }

  // Calculate room occupancy
  const totalSlots = days.length * timeSlots.length;
  const occupiedSlots = currentTimetable.length;
  const occupancy =
    totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0;

  if (roomOccupancy) {
    roomOccupancy.textContent = `${occupancy}%`;
    roomOccupancy.classList.add("updated");
    setTimeout(() => roomOccupancy.classList.remove("updated"), 500);
  }
}

// Open add class modal
function openAddClassModal() {
  editingClassId = null;
  const modal = document.getElementById("classModal");
  const modalTitle = document.getElementById("classModalTitle");
  const saveBtn = document.getElementById("saveClassBtn");

  if (modalTitle) modalTitle.textContent = "Add Class Schedule";
  if (saveBtn) saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Class';

  const form = document.getElementById("classForm");
  if (form) form.reset();

  hideConflictCheck();
  if (modal) modal.classList.add("show");
}

// Quick add class from empty calendar cell
function quickAddClass(day, timeSlot) {
  openAddClassModal();

  // Pre-fill day and time slot
  const daySelect = document.getElementById("daySelect");
  const timeSlotSelect = document.getElementById("timeSlotSelect");

  if (daySelect) daySelect.value = day;
  if (timeSlotSelect) timeSlotSelect.value = timeSlot;

  checkForConflicts();
}

// Edit class schedule
function editClassSchedule(classId) {
  const classEntry = currentTimetable.find((c) => c.id === classId);
  if (!classEntry) return;

  editingClassId = classId;
  const modal = document.getElementById("classModal");
  const modalTitle = document.getElementById("classModalTitle");
  const saveBtn = document.getElementById("saveClassBtn");

  if (modalTitle) modalTitle.textContent = "Edit Class Schedule";
  if (saveBtn) saveBtn.innerHTML = '<i class="fas fa-save"></i> Update Class';

  // Populate form with class data
  const fields = [
    "courseSelect",
    "subjectInput",
    "facultySelect",
    "roomInput",
    "daySelect",
    "timeSlotSelect",
    "classType",
    "duration",
    "notes",
  ];

  const fieldMap = {
    courseSelect: "course",
    subjectInput: "subject",
    facultySelect: "faculty",
    roomInput: "room",
    daySelect: "day",
    timeSlotSelect: "timeSlot",
    classType: "classType",
    duration: "duration",
    notes: "notes",
  };

  fields.forEach((fieldId) => {
    const element = document.getElementById(fieldId);
    const dataKey = fieldMap[fieldId];
    if (element && classEntry[dataKey] !== undefined) {
      element.value = classEntry[dataKey] || "";
    }
  });

  checkForConflicts();
  if (modal) modal.classList.add("show");
}

// View class details
function viewClassDetails(classId) {
  const classEntry = currentTimetable.find((c) => c.id === classId);
  if (!classEntry) return;

  const detailsModal = document.getElementById("detailsModal");
  const detailsContent = document.getElementById("classDetailsContent");
  const editFromDetailsBtn = document.getElementById("editFromDetailsBtn");

  if (detailsContent) {
    detailsContent.innerHTML = `
      <div class="class-details-header">
        <div class="class-icon-large">
          <i class="fas fa-chalkboard-teacher"></i>
        </div>
        <div class="class-info">
          <h2>${classEntry.subject || "Unknown Subject"}</h2>
          <p class="class-type">${classEntry.classType || "Lecture"} - ${
      classEntry.course || "Unknown Course"
    }</p>
          <p class="schedule-info">${classEntry.day} | ${formatTimeSlot(
      classEntry.timeSlot
    )}</p>
        </div>
      </div>
      
      <div class="class-details-grid">
        <div class="detail-item">
          <label>Course</label>
          <span>${classEntry.course || "Not specified"}</span>
        </div>
        <div class="detail-item">
          <label>Subject</label>
          <span>${classEntry.subject || "Not specified"}</span>
        </div>
        <div class="detail-item">
          <label>Faculty</label>
          <span>${classEntry.faculty || "Not assigned"}</span>
        </div>
        <div class="detail-item">
          <label>Room</label>
          <span>${classEntry.room || "Not assigned"}</span>
        </div>
        <div class="detail-item">
          <label>Day</label>
          <span>${classEntry.day || "Not scheduled"}</span>
        </div>
        <div class="detail-item">
          <label>Time</label>
          <span>${formatTimeSlot(classEntry.timeSlot)}</span>
        </div>
        <div class="detail-item">
          <label>Class Type</label>
          <span>${classEntry.classType || "Lecture"}</span>
        </div>
        <div class="detail-item">
          <label>Duration</label>
          <span>${classEntry.duration || 60} minutes</span>
        </div>
        ${
          classEntry.notes
            ? `
          <div class="detail-item full-width">
            <label>Notes</label>
            <span>${classEntry.notes}</span>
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
      editClassSchedule(classId);
    };
  }

  if (detailsModal) detailsModal.classList.add("show");
}

// Delete class schedule
function deleteClassSchedule(classId) {
  const classEntry = currentTimetable.find((c) => c.id === classId);
  if (!classEntry) return;

  const deleteModal = document.getElementById("deleteModal");
  const confirmBtn = document.getElementById("confirmDeleteBtn");

  if (deleteModal) deleteModal.classList.add("show");

  if (confirmBtn) {
    confirmBtn.onclick = () => {
      const result = storageManager.delete("timetable", classId);
      if (result.success) {
        showNotification("Class schedule deleted successfully!", "success");
        loadTimetableData();
        closeDeleteModal();
      } else {
        showNotification(
          "Error deleting class schedule: " + result.error,
          "error"
        );
      }
    };
  }
}

// Check for scheduling conflicts
function checkForConflicts() {
  const day = document.getElementById("daySelect")?.value;
  const timeSlot = document.getElementById("timeSlotSelect")?.value;
  const faculty = document.getElementById("facultySelect")?.value;
  const room = document.getElementById("roomInput")?.value;
  const conflictCheck = document.getElementById("conflictCheck");
  const conflictMessage = document.getElementById("conflictMessage");

  if (!day || !timeSlot || !conflictCheck || !conflictMessage) return;

  const conflicts = currentTimetable.filter((cls) => {
    // Skip current editing class
    if (editingClassId && cls.id === editingClassId) return false;

    return (
      cls.day === day &&
      cls.timeSlot === timeSlot &&
      ((faculty && cls.faculty === faculty) || (room && cls.room === room))
    );
  });

  if (conflicts.length > 0) {
    conflictCheck.style.display = "block";
    const conflictReasons = [];
    if (conflicts.some((c) => c.faculty === faculty)) {
      conflictReasons.push(`Faculty "${faculty}" is already scheduled`);
    }
    if (conflicts.some((c) => c.room === room)) {
      conflictReasons.push(`Room "${room}" is already occupied`);
    }
    conflictMessage.textContent = conflictReasons.join(" and ");
  } else {
    conflictCheck.style.display = "none";
  }
}

// Hide conflict check
function hideConflictCheck() {
  const conflictCheck = document.getElementById("conflictCheck");
  if (conflictCheck) conflictCheck.style.display = "none";
}

// Handle class form submission
function handleClassFormSubmit(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const classData = Object.fromEntries(formData.entries());

  // Enhanced validation
  const requiredFields = [
    "course",
    "subject",
    "faculty",
    "room",
    "day",
    "timeSlot",
  ];
  const missingFields = requiredFields.filter(
    (field) => !classData[field] || !classData[field].trim()
  );

  if (missingFields.length > 0) {
    showNotification(
      `Please fill in all required fields: ${missingFields.join(", ")}`,
      "error"
    );
    return;
  }

  // Check for conflicts before saving
  const conflicts = currentTimetable.filter((cls) => {
    if (editingClassId && cls.id === editingClassId) return false;

    return (
      cls.day === classData.day &&
      cls.timeSlot === classData.timeSlot &&
      (cls.faculty === classData.faculty || cls.room === classData.room)
    );
  });

  if (conflicts.length > 0) {
    showNotification(
      "Schedule conflict detected! Please resolve conflicts before saving.",
      "error"
    );
    return;
  }

  // Set default values
  if (!classData.classType) classData.classType = "Lecture";
  if (!classData.duration) classData.duration = 60;

  let result;

  if (editingClassId) {
    // Update existing class
    result = storageManager.update("timetable", editingClassId, classData);
    if (result.success) {
      showNotification("Class schedule updated successfully!", "success");
    }
  } else {
    // Add new class
    result = storageManager.create("timetable", classData);
    if (result.success) {
      showNotification("Class schedule added successfully!", "success");
    }
  }

  if (result.success) {
    loadTimetableData();
    closeClassModal();
  } else {
    showNotification("Error saving class schedule: " + result.error, "error");
  }
}

// Modal functions
function closeClassModal() {
  const modal = document.getElementById("classModal");
  if (modal) modal.classList.remove("show");

  const form = document.getElementById("classForm");
  if (form) form.reset();

  hideConflictCheck();
  editingClassId = null;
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
function exportTimetable() {
  if (filteredTimetable.length === 0) {
    showNotification("No timetable data to export", "warning");
    return;
  }

  try {
    const csvData = filteredTimetable.map((cls) => ({
      Day: cls.day,
      Time: formatTimeSlot(cls.timeSlot),
      Course: cls.course,
      Subject: cls.subject,
      Faculty: cls.faculty,
      Room: cls.room,
      "Class Type": cls.classType,
      "Duration (min)": cls.duration,
      Notes: cls.notes || "",
    }));

    const csv = convertToCSV(csvData);
    downloadCSV(csv, `timetable-${new Date().toISOString().split("T")[0]}.csv`);

    showNotification("Timetable exported successfully!", "success");
  } catch (error) {
    showNotification("Error exporting timetable: " + error.message, "error");
  }
}

function printTimetable() {
  showNotification("Print functionality will be implemented soon", "info");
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

  setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = "slideInRight 0.3s ease-out reverse";
      setTimeout(() => notification.remove(), 300);
    }
  }, 5000);
}

window.openAddClassModal = openAddClassModal;
window.quickAddClass = quickAddClass;
window.editClassSchedule = editClassSchedule;
window.viewClassDetails = viewClassDetails;
window.deleteClassSchedule = deleteClassSchedule;
window.closeClassModal = closeClassModal;
window.closeDetailsModal = closeDetailsModal;
window.closeDeleteModal = closeDeleteModal;
window.switchView = switchView;
window.clearAllFilters = clearAllFilters;
window.exportTimetable = exportTimetable;
window.printTimetable = printTimetable;
