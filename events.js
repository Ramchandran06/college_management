// Enhanced Events JavaScript with Ultra Modern Timeline-Based Interface

document.addEventListener("DOMContentLoaded", () => {
  initializeEventsPage();
});

// Global variables
let currentEvents = [];
let filteredEvents = [];
let currentPage = 1;
let itemsPerPage = 10;
let currentView = "timeline";
let editingEventId = null;

// Initialize the events page
function initializeEventsPage() {
  loadEventsData();
  updateStats();
  setupEventListeners();
  loadSampleData(); // Load sample data if empty
}

// Load sample data for demonstration
function loadSampleData() {
  const existingEvents = storageManager.getAll("events");

  // Create sample events if none exist
  if (existingEvents.length === 0) {
    const sampleEvents = [
      {
        id: 1,
        title: "College Annual Fest 2025",
        description:
          "Join us for the grandest celebration of the year with music, dance, cultural performances, food stalls, and exciting competitions. Multiple events across 3 days featuring students from all departments.",
        date: "2025-12-15",
        time: "09:00",
        type: "Event",
        priority: "High",
        status: "Published",
        location: "Main Campus Grounds",
        duration: "8",
        tags: "cultural, fest, annual, celebration",
        contact:
          "Event Coordinator: Dr. Priya Sharma\nPhone: +91 98765 43210\nEmail: events@college.edu",
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        title: "End Semester Examination Schedule",
        description:
          "The official schedule for end semester examinations has been released. Students are advised to check the examination portal for detailed timetables, venue allocations, and important instructions.",
        date: "2025-11-20",
        time: "09:00",
        type: "Exam",
        priority: "High",
        status: "Published",
        location: "Examination Halls A, B, C",
        duration: "3",
        tags: "exams, important, schedule, semester",
        contact:
          "Examination Office\nPhone: +91 98765 43211\nEmail: exams@college.edu",
        createdAt: new Date().toISOString(),
      },
      {
        id: 3,
        title: "Diwali Holiday Notice",
        description:
          "The college will remain closed from October 28th to November 2nd on account of Diwali festival. Classes will resume from November 3rd as per regular schedule.",
        date: "2025-10-28",
        time: "00:00",
        type: "Holiday",
        priority: "Medium",
        status: "Published",
        location: "All Campus",
        duration: "120", // 5 days
        tags: "holiday, diwali, festival, break",
        contact: "Administration Office\nPhone: +91 98765 43212",
        createdAt: new Date().toISOString(),
      },
      {
        id: 4,
        title: "Inter-College Sports Championship",
        description:
          "Two-day sports extravaganza featuring basketball, football, cricket, badminton, and track events. Registration is mandatory for all participants through the sports department.",
        date: "2025-11-10",
        time: "08:00",
        type: "Event",
        priority: "Medium",
        status: "Published",
        location: "Sports Complex & Grounds",
        duration: "16", // 2 days
        tags: "sports, championship, competition, athletics",
        contact:
          "Sports Department\nCoach Rajesh Kumar\nPhone: +91 98765 43213",
        createdAt: new Date().toISOString(),
      },
      {
        id: 5,
        title: "Library Hours Extended",
        description:
          "Due to approaching examinations, library hours have been extended. The library will now remain open from 7:00 AM to 11:00 PM on all working days.",
        date: "2025-10-01",
        time: "07:00",
        type: "Notice",
        priority: "Low",
        status: "Published",
        location: "Central Library",
        duration: "0",
        tags: "library, extended hours, exams, study",
        contact: "Librarian: Ms. Kavitha\nPhone: +91 98765 43214",
        createdAt: new Date().toISOString(),
      },
      {
        id: 6,
        title: "Faculty Development Program",
        description:
          "A comprehensive professional development program for faculty members focusing on modern teaching methodologies, digital tools, and research techniques.",
        date: "2025-12-01",
        time: "10:00",
        type: "Meeting",
        priority: "Medium",
        status: "Published",
        location: "Conference Hall",
        duration: "6",
        tags: "faculty, development, training, professional",
        contact: "HR Department\nDr. Suresh Nair\nPhone: +91 98765 43215",
        createdAt: new Date().toISOString(),
      },
      {
        id: 7,
        title: "Student Council Elections",
        description:
          "Annual student council elections will be conducted. Nomination forms are available at the student office. Voting will be held through digital platform.",
        date: "2025-11-25",
        time: "10:00",
        type: "Announcement",
        priority: "High",
        status: "Published",
        location: "Student Office & Online",
        duration: "4",
        tags: "elections, student council, democracy, voting",
        contact: "Student Affairs\nProf. Meena Singh\nPhone: +91 98765 43216",
        createdAt: new Date().toISOString(),
      },
      {
        id: 8,
        title: "Industry Expert Lecture Series",
        description:
          "Join us for an enlightening session with industry experts from leading technology companies sharing insights on current trends and career opportunities.",
        date: "2025-11-05",
        time: "14:00",
        type: "Event",
        priority: "Medium",
        status: "Published",
        location: "Auditorium",
        duration: "3",
        tags: "industry, experts, lecture, career, technology",
        contact: "Placement Cell\nDr. Arun Prakash\nPhone: +91 98765 43217",
        createdAt: new Date().toISOString(),
      },
    ];

    sampleEvents.forEach((event) => {
      storageManager.create("events", event);
    });
  }
}

// Setup event listeners
function setupEventListeners() {
  const eventsSearch = document.getElementById("eventsSearch");
  const typeFilter = document.getElementById("typeFilter");
  const priorityFilter = document.getElementById("priorityFilter");
  const statusFilter = document.getElementById("statusFilter");
  const dateRangeFilter = document.getElementById("dateRangeFilter");

  eventsSearch?.addEventListener("input", (e) => {
    searchEvents(e.target.value);
  });

  typeFilter?.addEventListener("change", applyFilters);
  priorityFilter?.addEventListener("change", applyFilters);
  statusFilter?.addEventListener("change", applyFilters);
  dateRangeFilter?.addEventListener("change", applyFilters);

  const eventForm = document.getElementById("eventForm");
  eventForm?.addEventListener("submit", handleEventFormSubmit);

  const overlay = document.getElementById("overlay");
  overlay?.addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    sidebar?.classList.remove("open");
    overlay?.classList.remove("active");
  });
}

// Load events data from localStorage
function loadEventsData() {
  currentEvents = storageManager.getAll("events");
  filteredEvents = [...currentEvents];
  renderEventsDisplay();
  updateStats();
}

// Search events
function searchEvents(query) {
  if (!query.trim()) {
    filteredEvents = [...currentEvents];
  } else {
    const searchTerm = query.toLowerCase();
    filteredEvents = currentEvents.filter(
      (event) =>
        event.title?.toLowerCase().includes(searchTerm) ||
        event.description?.toLowerCase().includes(searchTerm) ||
        event.type?.toLowerCase().includes(searchTerm) ||
        event.location?.toLowerCase().includes(searchTerm) ||
        event.tags?.toLowerCase().includes(searchTerm)
    );
  }

  currentPage = 1;
  renderEventsDisplay();
}

// Apply filters
function applyFilters() {
  const searchTerm = document.getElementById("eventsSearch")?.value || "";
  const selectedType = document.getElementById("typeFilter")?.value || "all";
  const selectedPriority =
    document.getElementById("priorityFilter")?.value || "all";
  const selectedStatus =
    document.getElementById("statusFilter")?.value || "all";
  const selectedDateRange =
    document.getElementById("dateRangeFilter")?.value || "all";

  filteredEvents = currentEvents.filter((event) => {
    const matchesSearch =
      !searchTerm.trim() ||
      event.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.tags?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = selectedType === "all" || event.type === selectedType;
    const matchesPriority =
      selectedPriority === "all" || event.priority === selectedPriority;
    const matchesStatus =
      selectedStatus === "all" || event.status === selectedStatus;

    let matchesDateRange = true;
    if (selectedDateRange !== "all") {
      const eventDate = new Date(event.date);
      const today = new Date();

      switch (selectedDateRange) {
        case "today":
          matchesDateRange = eventDate.toDateString() === today.toDateString();
          break;
        case "upcoming":
          matchesDateRange = eventDate >= today;
          break;
        case "this-week":
          const weekFromNow = new Date(
            today.getTime() + 7 * 24 * 60 * 60 * 1000
          );
          matchesDateRange = eventDate >= today && eventDate <= weekFromNow;
          break;
        case "this-month":
          matchesDateRange =
            eventDate.getMonth() === today.getMonth() &&
            eventDate.getFullYear() === today.getFullYear();
          break;
        case "past":
          matchesDateRange = eventDate < today;
          break;
      }
    }

    return (
      matchesSearch &&
      matchesType &&
      matchesPriority &&
      matchesStatus &&
      matchesDateRange
    );
  });

  currentPage = 1;
  renderEventsDisplay();
}

// Clear all filters
function clearAllFilters() {
  document.getElementById("eventsSearch").value = "";
  document.getElementById("typeFilter").value = "all";
  document.getElementById("priorityFilter").value = "all";
  document.getElementById("statusFilter").value = "all";
  document.getElementById("dateRangeFilter").value = "all";

  filteredEvents = [...currentEvents];
  currentPage = 1;
  renderEventsDisplay();
}

// Switch between timeline, cards, and calendar view
function switchView(viewType) {
  currentView = viewType;

  const timelineViewBtn = document.getElementById("timelineViewBtn");
  const cardViewBtn = document.getElementById("cardViewBtn");
  const calendarViewBtn = document.getElementById("calendarViewBtn");
  const timelineView = document.getElementById("timelineView");
  const cardView = document.getElementById("cardView");
  const calendarView = document.getElementById("calendarView");

  // Reset all buttons
  [timelineViewBtn, cardViewBtn, calendarViewBtn].forEach((btn) =>
    btn?.classList.remove("active")
  );

  // Hide all views
  [timelineView, cardView, calendarView].forEach((view) => {
    if (view) view.style.display = "none";
  });

  if (viewType === "timeline") {
    timelineViewBtn?.classList.add("active");
    if (timelineView) timelineView.style.display = "block";
    itemsPerPage = 10;
  } else if (viewType === "cards") {
    cardViewBtn?.classList.add("active");
    if (cardView) cardView.style.display = "block";
    itemsPerPage = 12;
  } else if (viewType === "calendar") {
    calendarViewBtn?.classList.add("active");
    if (calendarView) calendarView.style.display = "block";
    renderCalendarView();
    return; // Calendar doesn't use pagination
  }

  currentPage = 1;
  renderEventsDisplay();
}

// Render events display based on current view
function renderEventsDisplay() {
  if (currentView === "timeline") {
    renderTimelineView();
  } else if (currentView === "cards") {
    renderCardView();
  } else if (currentView === "calendar") {
    renderCalendarView();
  }
  updateEventsInfo();
}

// Render timeline view
function renderTimelineView() {
  const container = document.getElementById("timelineContainer");
  const emptyState = document.getElementById("emptyState");

  if (!container) return;

  if (filteredEvents.length === 0) {
    container.innerHTML = "";
    if (emptyState) emptyState.style.display = "flex";
    return;
  } else {
    if (emptyState) emptyState.style.display = "none";
  }

  // Sort events by date
  const sortedEvents = [...filteredEvents].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  // Calculate pagination
  const totalItems = sortedEvents.length;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = sortedEvents.slice(startIndex, endIndex);

  let timelineHTML = '<div class="timeline-line"></div>';

  currentItems.forEach((event) => {
    const eventDate = formatEventDate(event.date);
    const typeClass = event.type.toLowerCase();

    timelineHTML += `
      <div class="timeline-item">
        <div class="timeline-date">
          <div style="font-size: 0.8rem; color: #64748b; font-weight: 600;">${
            eventDate.month
          }</div>
          <div style="font-size: 1.5rem; font-weight: 900; color: #1e293b;">${
            eventDate.day
          }</div>
          <div style="font-size: 0.8rem; color: #64748b; font-weight: 600;">${
            eventDate.year
          }</div>
        </div>
        <div class="timeline-marker"></div>
        <div class="timeline-content">
          <div class="timeline-event-card type-${typeClass}">
            <div class="event-card-header">
              <div class="event-card-info">
                <h3 class="event-card-title">${event.title}</h3>
                
                <div class="event-card-meta">
                  <span class="event-badge type-${typeClass}">${
      event.type
    }</span>
                  <span class="priority-badge ${event.priority.toLowerCase()}">${
      event.priority
    }</span>
                  <span class="status-badge ${event.status.toLowerCase()}">${
      event.status
    }</span>
                </div>
              </div>
            </div>
            
            <p class="event-card-description">${event.description}</p>
            
            <div class="event-card-details">
              ${
                event.time
                  ? `
                <div class="detail-item">
                  <div class="detail-label">Time</div>
                  <div class="detail-value">${formatTime(event.time)}</div>
                </div>
              `
                  : ""
              }
              
              ${
                event.location
                  ? `
                <div class="detail-item">
                  <div class="detail-label">Location</div>
                  <div class="detail-value">${event.location}</div>
                </div>
              `
                  : ""
              }
              
              ${
                event.duration && event.duration > 0
                  ? `
                <div class="detail-item">
                  <div class="detail-label">Duration</div>
                  <div class="detail-value">${event.duration}${
                      event.duration == 1 ? " hour" : " hours"
                    }</div>
                </div>
              `
                  : ""
              }
            </div>
            
            <div class="event-card-actions">
              <button class="card-action-btn view-details-btn" onclick="viewEventDetails(${
                event.id
              })">
                <i class="fas fa-eye"></i>
                Details
              </button>
              <button class="card-action-btn edit-event-btn" onclick="editEvent(${
                event.id
              })">
                <i class="fas fa-edit"></i>
                Edit
              </button>
              <button class="card-action-btn delete-event-btn" onclick="deleteEvent(${
                event.id
              })">
                <i class="fas fa-trash"></i>
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  container.innerHTML = timelineHTML;
}

// Render card view
function renderCardView() {
  const container = document.getElementById("eventCardsContainer");
  const emptyState = document.getElementById("emptyState");

  if (!container) return;

  // Calculate pagination
  const totalItems = filteredEvents.length;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredEvents.slice(startIndex, endIndex);

  // Show/hide empty state
  if (filteredEvents.length === 0) {
    container.innerHTML = "";
    if (emptyState) emptyState.style.display = "flex";
  } else {
    if (emptyState) emptyState.style.display = "none";

    container.innerHTML = currentItems
      .map((event) => {
        const typeClass = event.type.toLowerCase();
        const eventDate = formatEventDate(event.date);

        return `
        <div class="event-card type-${typeClass}">
          <div class="event-card-header">
            <div class="event-card-info">
              <h3 class="event-card-title">${event.title}</h3>
              
              <div class="event-card-meta">
                <span class="event-badge type-${typeClass}">${event.type}</span>
                <span class="priority-badge ${event.priority.toLowerCase()}">${
          event.priority
        }</span>
                <span class="status-badge ${event.status.toLowerCase()}">${
          event.status
        }</span>
              </div>
            </div>
            
            <div class="event-card-date">
              <div style="font-size: 0.8rem; color: #64748b; font-weight: 600; text-align: center;">${
                eventDate.month
              }</div>
              <div style="font-size: 1.8rem; font-weight: 900; color: #1e293b; text-align: center;">${
                eventDate.day
              }</div>
              <div style="font-size: 0.8rem; color: #64748b; font-weight: 600; text-align: center;">${
                eventDate.year
              }</div>
            </div>
          </div>
          
          <p class="event-card-description">${event.description}</p>
          
          <div class="event-card-details">
            ${
              event.time
                ? `
              <div class="detail-item">
                <div class="detail-label">Time</div>
                <div class="detail-value">${formatTime(event.time)}</div>
              </div>
            `
                : ""
            }
            
            ${
              event.location
                ? `
              <div class="detail-item">
                <div class="detail-label">Location</div>
                <div class="detail-value">${event.location}</div>
              </div>
            `
                : ""
            }
            
            ${
              event.duration && event.duration > 0
                ? `
              <div class="detail-item">
                <div class="detail-label">Duration</div>
                <div class="detail-value">${event.duration}${
                    event.duration == 1 ? " hour" : " hours"
                  }</div>
              </div>
            `
                : ""
            }
          </div>
          
          <div class="event-card-actions">
            <button class="card-action-btn view-details-btn" onclick="viewEventDetails(${
              event.id
            })">
              <i class="fas fa-eye"></i>
              Details
            </button>
            <button class="card-action-btn edit-event-btn" onclick="editEvent(${
              event.id
            })">
              <i class="fas fa-edit"></i>
              Edit
            </button>
            <button class="card-action-btn delete-event-btn" onclick="deleteEvent(${
              event.id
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
}

// Render calendar view
function renderCalendarView() {
  const container = document.getElementById("miniCalendar");

  if (!container) return;

  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  // Get events for current month
  const monthEvents = filteredEvents.filter((event) => {
    const eventDate = new Date(event.date);
    return (
      eventDate.getMonth() === currentMonth &&
      eventDate.getFullYear() === currentYear
    );
  });

  // Create calendar HTML
  let calendarHTML = `
    <div class="calendar-header">
      <div class="calendar-month">${getMonthName(
        currentMonth
      )} ${currentYear}</div>
      <div class="calendar-nav">
        <button class="calendar-nav-btn" onclick="navigateMonth(-1)">
          <i class="fas fa-chevron-left"></i>
        </button>
        <button class="calendar-nav-btn" onclick="navigateMonth(1)">
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>
    
    <div class="calendar-grid">
      <div class="calendar-day-header">Sun</div>
      <div class="calendar-day-header">Mon</div>
      <div class="calendar-day-header">Tue</div>
      <div class="calendar-day-header">Wed</div>
      <div class="calendar-day-header">Thu</div>
      <div class="calendar-day-header">Fri</div>
      <div class="calendar-day-header">Sat</div>
  `;

  // Get first day of month and number of days
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Add empty cells for days before month starts
  for (let i = 0; i < firstDay; i++) {
    calendarHTML += '<div class="calendar-day"></div>';
  }

  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dayEvents = monthEvents.filter((event) => {
      const eventDate = new Date(event.date);
      return eventDate.getDate() === day;
    });

    const hasEvents = dayEvents.length > 0;
    const eventDots = dayEvents
      .slice(0, 3)
      .map(() => '<div class="calendar-event-dot"></div>')
      .join("");

    calendarHTML += `
      <div class="calendar-day ${
        hasEvents ? "has-events" : ""
      }" onclick="showDayEvents(${day})">
        <div class="calendar-day-number">${day}</div>
        ${eventDots}
      </div>
    `;
  }

  calendarHTML += "</div>";
  container.innerHTML = calendarHTML;
}

// Format event date for display
function formatEventDate(dateString) {
  const date = new Date(dateString);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  return {
    day: date.getDate(),
    month: months[date.getMonth()],
    year: date.getFullYear(),
  };
}

// Format time for display
function formatTime(timeString) {
  if (!timeString) return "";
  const [hours, minutes] = timeString.split(":");
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${displayHour}:${minutes} ${ampm}`;
}

// Get month name
function getMonthName(monthIndex) {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return months[monthIndex];
}

// Update events info
function updateEventsInfo() {
  const eventsInfo = document.getElementById("eventsInfo");
  if (eventsInfo) {
    eventsInfo.textContent = `Showing ${filteredEvents.length} events`;
  }
}

// Update statistics
function updateStats() {
  const totalEvents = document.getElementById("totalEvents");
  const upcomingEvents = document.getElementById("upcomingEvents");
  const activeNotices = document.getElementById("activeNotices");
  const highPriority = document.getElementById("highPriority");

  if (totalEvents) {
    totalEvents.textContent = currentEvents.length;
    totalEvents.classList.add("updated");
    setTimeout(() => totalEvents.classList.remove("updated"), 500);
  }

  // Count upcoming events (next 7 days)
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const upcoming = currentEvents.filter((event) => {
    const eventDate = new Date(event.date);
    return eventDate >= now && eventDate <= nextWeek;
  }).length;

  if (upcomingEvents) {
    upcomingEvents.textContent = upcoming;
    upcomingEvents.classList.add("updated");
    setTimeout(() => upcomingEvents.classList.remove("updated"), 500);
  }

  // Count active notices and announcements
  const active = currentEvents.filter(
    (event) =>
      (event.type === "Notice" || event.type === "Announcement") &&
      event.status === "Published"
  ).length;

  if (activeNotices) {
    activeNotices.textContent = active;
    activeNotices.classList.add("updated");
    setTimeout(() => activeNotices.classList.remove("updated"), 500);
  }

  // Count high priority events
  const highPriorityCount = currentEvents.filter(
    (event) => event.priority === "High" && event.status === "Published"
  ).length;

  if (highPriority) {
    highPriority.textContent = highPriorityCount;
    highPriority.classList.add("updated");
    setTimeout(() => highPriority.classList.remove("updated"), 500);
  }
}

// Open add event modal
function openAddEventModal() {
  editingEventId = null;
  const modal = document.getElementById("eventModal");
  const modalTitle = document.getElementById("eventModalTitle");
  const saveBtn = document.getElementById("saveEventBtn");

  if (modalTitle) modalTitle.textContent = "Create Event";
  if (saveBtn) saveBtn.innerHTML = '<i class="fas fa-save"></i> Save Event';

  const form = document.getElementById("eventForm");
  if (form) form.reset();

  // Set today's date as default
  const eventDate = document.getElementById("eventDate");
  if (eventDate) {
    eventDate.value = new Date().toISOString().split("T")[0];
  }

  if (modal) modal.classList.add("show");
}

// Edit event
function editEvent(eventId) {
  const event = currentEvents.find((e) => e.id === eventId);
  if (!event) return;

  editingEventId = eventId;
  const modal = document.getElementById("eventModal");
  const modalTitle = document.getElementById("eventModalTitle");
  const saveBtn = document.getElementById("saveEventBtn");

  if (modalTitle) modalTitle.textContent = "Edit Event";
  if (saveBtn) saveBtn.innerHTML = '<i class="fas fa-save"></i> Update Event';

  // Populate form with event data
  const fields = [
    "eventTitle",
    "eventType",
    "eventDate",
    "eventTime",
    "eventPriority",
    "eventStatus",
    "eventLocation",
    "eventDuration",
    "eventDescription",
    "eventTags",
    "eventContact",
  ];

  const fieldMap = {
    eventTitle: "title",
    eventType: "type",
    eventDate: "date",
    eventTime: "time",
    eventPriority: "priority",
    eventStatus: "status",
    eventLocation: "location",
    eventDuration: "duration",
    eventDescription: "description",
    eventTags: "tags",
    eventContact: "contact",
  };

  fields.forEach((fieldId) => {
    const element = document.getElementById(fieldId);
    const dataKey = fieldMap[fieldId];
    if (element && event[dataKey] !== undefined) {
      element.value = event[dataKey] || "";
    }
  });

  if (modal) modal.classList.add("show");
}

// View event details
function viewEventDetails(eventId) {
  const event = currentEvents.find((e) => e.id === eventId);
  if (!event) return;

  const detailsModal = document.getElementById("detailsModal");
  const detailsContent = document.getElementById("eventDetailsContent");
  const editFromDetailsBtn = document.getElementById("editFromDetailsBtn");

  if (detailsContent) {
    const typeClass = event.type?.toLowerCase() || "event";
    const eventDate = formatEventDate(event.date);

    detailsContent.innerHTML = `
      <div class="event-details-header">
        <div class="event-icon-large">
          <i class="fas fa-${getEventIcon(event.type)}"></i>
        </div>
        <div class="event-info">
          <h2>${event.title || "Untitled Event"}</h2>
          <p class="event-type-display">${event.type || "Event"} - ${
      event.priority || "Medium"
    } Priority</p>
          <p class="event-date-display">${eventDate.month} ${eventDate.day}, ${
      eventDate.year
    } ${event.time ? `at ${formatTime(event.time)}` : ""}</p>
        </div>
      </div>
      
      <div class="event-details-grid">
        <div class="detail-item">
          <label>Title</label>
          <span>${event.title || "Not specified"}</span>
        </div>
        <div class="detail-item">
          <label>Type</label>
          <span class="event-badge type-${typeClass}">${
      event.type || "Event"
    }</span>
        </div>
        <div class="detail-item">
          <label>Priority</label>
          <span class="priority-badge ${
            event.priority?.toLowerCase() || "medium"
          }">${event.priority || "Medium"}</span>
        </div>
        <div class="detail-item">
          <label>Status</label>
          <span class="status-badge ${
            event.status?.toLowerCase() || "published"
          }">${event.status || "Published"}</span>
        </div>
        <div class="detail-item">
          <label>Date</label>
          <span>${eventDate.month} ${eventDate.day}, ${eventDate.year}</span>
        </div>
        ${
          event.time
            ? `
          <div class="detail-item">
            <label>Time</label>
            <span>${formatTime(event.time)}</span>
          </div>
        `
            : ""
        }
        ${
          event.location
            ? `
          <div class="detail-item">
            <label>Location</label>
            <span>${event.location}</span>
          </div>
        `
            : ""
        }
        ${
          event.duration && event.duration > 0
            ? `
          <div class="detail-item">
            <label>Duration</label>
            <span>${event.duration} ${
                event.duration == 1 ? "hour" : "hours"
              }</span>
          </div>
        `
            : ""
        }
        ${
          event.tags
            ? `
          <div class="detail-item">
            <label>Tags</label>
            <span>${event.tags}</span>
          </div>
        `
            : ""
        }
        ${
          event.description
            ? `
          <div class="detail-item full-width">
            <label>Description</label>
            <span>${event.description}</span>
          </div>
        `
            : ""
        }
        ${
          event.contact
            ? `
          <div class="detail-item full-width">
            <label>Contact Information</label>
            <span style="white-space: pre-line;">${event.contact}</span>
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
      editEvent(eventId);
    };
  }

  if (detailsModal) detailsModal.classList.add("show");
}

// Get event icon based on type
function getEventIcon(type) {
  const icons = {
    Event: "calendar-star",
    Notice: "newspaper",
    Announcement: "bullhorn",
    Holiday: "calendar-xmark",
    Exam: "file-pen",
    Meeting: "users",
  };
  return icons[type] || "calendar";
}

// Delete event
function deleteEvent(eventId) {
  const event = currentEvents.find((e) => e.id === eventId);
  if (!event) return;

  const deleteModal = document.getElementById("deleteModal");
  const confirmBtn = document.getElementById("confirmDeleteBtn");

  if (deleteModal) deleteModal.classList.add("show");

  if (confirmBtn) {
    confirmBtn.onclick = () => {
      const result = storageManager.delete("events", eventId);
      if (result.success) {
        showNotification("Event deleted successfully!", "success");
        loadEventsData();
        closeDeleteModal();
      } else {
        showNotification("Error deleting event: " + result.error, "error");
      }
    };
  }
}

// Handle event form submission
function handleEventFormSubmit(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const eventData = Object.fromEntries(formData.entries());

  // Enhanced validation
  const requiredFields = [
    "title",
    "type",
    "date",
    "priority",
    "status",
    "description",
  ];
  const missingFields = requiredFields.filter(
    (field) => !eventData[field] || !eventData[field].toString().trim()
  );

  if (missingFields.length > 0) {
    showNotification(
      `Please fill in all required fields: ${missingFields.join(", ")}`,
      "error"
    );
    return;
  }

  // Validate date
  const eventDate = new Date(eventData.date);
  if (isNaN(eventDate.getTime())) {
    showNotification("Please enter a valid date", "error");
    return;
  }

  let result;

  if (editingEventId) {
    // Update existing event
    result = storageManager.update("events", editingEventId, eventData);
    if (result.success) {
      showNotification("Event updated successfully!", "success");
    }
  } else {
    // Add new event
    result = storageManager.create("events", eventData);
    if (result.success) {
      showNotification("Event created successfully!", "success");
    }
  }

  if (result.success) {
    loadEventsData();
    closeEventModal();
  } else {
    showNotification("Error saving event: " + result.error, "error");
  }
}

// Modal functions
function closeEventModal() {
  const modal = document.getElementById("eventModal");
  if (modal) modal.classList.remove("show");

  const form = document.getElementById("eventForm");
  if (form) form.reset();

  editingEventId = null;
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
function exportEvents() {
  if (filteredEvents.length === 0) {
    showNotification("No events data to export", "warning");
    return;
  }

  try {
    const csvData = filteredEvents.map((event) => ({
      Title: event.title,
      Type: event.type,
      Date: event.date,
      Time: event.time || "",
      Priority: event.priority,
      Status: event.status,
      Location: event.location || "",
      "Duration (hours)": event.duration || "",
      Description: event.description,
      Tags: event.tags || "",
      Contact: event.contact || "",
    }));

    const csv = convertToCSV(csvData);
    downloadCSV(csv, `events-${new Date().toISOString().split("T")[0]}.csv`);

    showNotification("Events data exported successfully!", "success");
  } catch (error) {
    showNotification("Error exporting data: " + error.message, "error");
  }
}

function printCalendar() {
  showNotification(
    "Calendar print functionality will be implemented soon",
    "info"
  );
}

function shareEvent() {
  showNotification(
    "Event sharing functionality will be implemented soon",
    "info"
  );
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

  // Auto remove after 5 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = "slideInRight 0.3s ease-out reverse";
      setTimeout(() => notification.remove(), 300);
    }
  }, 5000);
}

// Make functions globally available
window.openAddEventModal = openAddEventModal;
window.editEvent = editEvent;
window.viewEventDetails = viewEventDetails;
window.deleteEvent = deleteEvent;
window.closeEventModal = closeEventModal;
window.closeDetailsModal = closeDetailsModal;
window.closeDeleteModal = closeDeleteModal;
window.switchView = switchView;
window.clearAllFilters = clearAllFilters;
window.exportEvents = exportEvents;
window.printCalendar = printCalendar;
window.shareEvent = shareEvent;
