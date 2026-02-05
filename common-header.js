class CommonHeader {
  constructor() {
    this.notifications = JSON.parse(
      localStorage.getItem("notifications") || "[]"
    );
    this.userProfile = this.loadUserProfile();
    this.searchData = this.initializeSearchData();
    this.currentTheme = localStorage.getItem("theme") || "light";
  }

  loadUserProfile() {
    // Load from session data first, then from localStorage
    const sessionData = this.getSessionUserData();
    const savedProfile = JSON.parse(
      localStorage.getItem("userProfile") || "{}"
    );

    // Get profile picture from settings
    const settingsData = JSON.parse(
      localStorage.getItem("adminSettings") || "{}"
    );

    return {
      name: sessionData?.username || savedProfile.name || "Admin User",
      email: sessionData
        ? `${sessionData.username}@college.edu`
        : savedProfile.email || "admin@college.edu",
      avatar:
        settingsData.profileImage ||
        savedProfile.avatar ||
        this.getDefaultAvatar(
          sessionData?.username || savedProfile.name || "Admin"
        ),
      role: sessionData?.role || savedProfile.role || "Administrator",
    };
  }

  getSessionUserData() {
    const isLoggedIn = sessionStorage.getItem("isLoggedIn");
    if (isLoggedIn === "true") {
      return {
        username: sessionStorage.getItem("username"),
        role: sessionStorage.getItem("userRole"),
      };
    }
    return null;
  }

  getDefaultAvatar(name) {
    const firstLetter = name.charAt(0).toUpperCase();
    return `https://via.placeholder.com/120x120/6366f1/ffffff?text=${firstLetter}`;
  }

  initializeSearchData() {
    return [
      // Pages
      {
        type: "page",
        name: "Dashboard",
        url: "admin_dashboard.html",
        icon: "fa-home",
        category: "Navigation",
      },
      {
        type: "page",
        name: "Students",
        url: "students.html",
        icon: "fa-user-graduate",
        category: "Management",
      },
      {
        type: "page",
        name: "Faculty",
        url: "faculty.html",
        icon: "fa-chalkboard-teacher",
        category: "Management",
      },
      {
        type: "page",
        name: "Courses",
        url: "courses.html",
        icon: "fa-book",
        category: "Academic",
      },
      {
        type: "page",
        name: "Attendance",
        url: "attendance.html",
        icon: "fa-clipboard-check",
        category: "Academic",
      },
      {
        type: "page",
        name: "Exams",
        url: "exams.html",
        icon: "fa-pencil-alt",
        category: "Academic",
      },
      {
        type: "page",
        name: "Fees",
        url: "fees.html",
        icon: "fa-rupee-sign",
        category: "Finance",
      },
      {
        type: "page",
        name: "Timetable",
        url: "timetable.html",
        icon: "fa-calendar-alt",
        category: "Schedule",
      },
      {
        type: "page",
        name: "Events",
        url: "events.html",
        icon: "fa-bullhorn",
        category: "Communication",
      },
      {
        type: "page",
        name: "Settings",
        url: "settings.html",
        icon: "fa-cogs",
        category: "System",
      },

      // Actions
      {
        type: "action",
        name: "Add Student",
        url: "students.html#add",
        icon: "fa-user-plus",
        category: "Quick Actions",
      },
      {
        type: "action",
        name: "Add Faculty",
        url: "faculty.html#add",
        icon: "fa-plus",
        category: "Quick Actions",
      },
      {
        type: "action",
        name: "Create Course",
        url: "courses.html#add",
        icon: "fa-plus-circle",
        category: "Quick Actions",
      },
      {
        type: "action",
        name: "Schedule Exam",
        url: "exams.html#add",
        icon: "fa-calendar-plus",
        category: "Quick Actions",
      },
      {
        type: "action",
        name: "Fee Collection",
        url: "fees.html#collect",
        icon: "fa-money-bill",
        category: "Quick Actions",
      },
      {
        type: "action",
        name: "My Profile",
        url: "settings.html#profile",
        icon: "fa-user-circle",
        category: "Profile",
      },
      {
        type: "action",
        name: "Profile Settings",
        url: "settings.html#profile",
        icon: "fa-user-cog",
        category: "Settings",
      },

      // Sample data (these would come from your actual data)
      {
        type: "student",
        name: "Arjun Kumar",
        id: "STD001",
        url: "students.html#STD001",
        icon: "fa-user-graduate",
        category: "Students",
      },
      {
        type: "student",
        name: "Priya Sharma",
        id: "STD002",
        url: "students.html#STD002",
        icon: "fa-user-graduate",
        category: "Students",
      },
      {
        type: "faculty",
        name: "Dr. Rajesh Singh",
        id: "FAC001",
        url: "faculty.html#FAC001",
        icon: "fa-chalkboard-teacher",
        category: "Faculty",
      },
      {
        type: "faculty",
        name: "Prof. Meera Nair",
        id: "FAC002",
        url: "faculty.html#FAC002",
        icon: "fa-chalkboard-teacher",
        category: "Faculty",
      },
      {
        type: "course",
        name: "Computer Science 101",
        id: "CS101",
        url: "courses.html#CS101",
        icon: "fa-book",
        category: "Courses",
      },
      {
        type: "course",
        name: "Mathematics 201",
        id: "MATH201",
        url: "courses.html#MATH201",
        icon: "fa-book",
        category: "Courses",
      },
    ];
  }

  getNotificationCount() {
    return this.notifications.filter((n) => !n.read).length;
  }

  render() {
    const isDark = this.currentTheme === "dark";

    return `
      <header class="main-header">
        <div class="header-container">
          <!-- Mobile Menu Toggle -->
          <div class="mobile-menu-icon" id="menuIcon">
            <i class="fas fa-bars"></i>
          </div>

          <!-- Logo -->
          <div class="logo-container">
            <i class="fas fa-university"></i>
            <span class="text-admin">College Admin</span>
          </div>

          <!-- Enhanced Search Bar -->
          <div class="search-container">
            <div class="search-input-wrapper">
              <i class="fas fa-search search-icon"></i>
              <input type="text" class="search-input" id="headerSearchInput" placeholder="Search students, faculty, courses, pages..." />
              <div class="search-results" id="searchResults"></div>
              <div class="search-shortcut">
                <span>Ctrl+K</span>
              </div>
            </div>
          </div>

          <!-- Header Actions -->
          <div class="header-actions">
            <!-- Enhanced Notifications -->
            <div class="notification-container">
              <button class="notification-btn" id="notificationBtn">
                <i class="fas fa-bell "></i>
                <span class="notification-badge" id="notificationBadge" style="display: ${
                  this.getNotificationCount() > 0 ? "block" : "none"
                }">${this.getNotificationCount()}</span>
              </button>
              <div class="notification-dropdown" id="notificationDropdown">
                <div class="notification-header">
                  <h4>Notifications</h4>
                  <button class="mark-all-read" onclick="commonHeaderInstance.markAllAsRead()">Mark all as read</button>
                </div>
                <div class="notification-list" id="notificationList">
                  ${this.renderNotifications()}
                </div>
                <div class="notification-footer">
                  <a href="settings.html#notifications" class="view-all-notifications">View All Notifications</a>
                </div>
              </div>
            </div>

            <!-- Enhanced Profile -->
            <div class="profile-container">
              <button class="profile-btn" id="profileBtn">
                <img src="${
                  this.userProfile.avatar
                }" alt="Profile" class="profile-avatar" id="headerProfileAvatar" />
                <div class="profile-info">
                  <span class="profile-name" id="headerProfileName">${
                    this.userProfile.name
                  }</span>
                  <span class="profile-role" id="headerProfileRole">${
                    this.userProfile.role
                  }</span>
                </div>
                <i class="fas fa-chevron-down profile-arrow"></i>
              </button>
              <div class="profile-dropdown" id="profileDropdown">
                <div class="profile-info-detailed">
                  <img src="${
                    this.userProfile.avatar
                  }" alt="Profile" class="profile-avatar-large" id="dropdownProfileAvatar" />
                  <div class="profile-details">
                    <h4 id="dropdownProfileName">${this.userProfile.name}</h4>
                    <p id="dropdownProfileEmail">${this.userProfile.email}</p>
                    <span class="profile-badge">${this.userProfile.role}</span>
                  </div>
                </div>
                <div class="profile-menu">
                  <a href="settings.html" class="profile-menu-item" data-page="profile">
                    <i class="fas fa-user-circle"></i>
                    <span>My Profile</span>
                  </a>
                  <a href="settings.html" class="profile-menu-item" data-page="settings">
                    <i class="fas fa-cog"></i>
                    <span>Settings</span>
                  </a>
                  <a href="settings.html#notifications" class="profile-menu-item" data-page="notifications">
                    <i class="fas fa-bell"></i>
                    <span>Notifications</span>
                  </a>
                  <a href="settings.html#appearance" class="profile-menu-item" data-page="appearance">
                    <i class="fas fa-paint-brush"></i>
                    <span>Appearance</span>
                  </a>
                  <a href="#" class="profile-menu-item theme-toggle" onclick="commonHeaderInstance.toggleTheme()" id="themeToggleBtn">
                    <i class="fas ${
                      isDark ? "fa-sun" : "fa-moon"
                    }" id="themeToggleIcon"></i>
                    <span id="themeToggleText">${
                      isDark ? "Light Mode" : "Dark Mode"
                    }</span>
                  </a>
                  <hr class="profile-divider">
                  <a href="#" class="profile-menu-item logout" onclick="commonHeaderInstance.logout()">
                    <i class="fas fa-sign-out-alt"></i>
                    <span>Logout</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        ${this.renderStyles()}
      </header>
    `;
  }

  renderStyles() {
    return `
      <style>
      
.logo-container {
  display: flex !important;
  align-items: center;
  gap: 10px; 
  color: #2b4a98 !important;
}
.text-admin{
  font-size: 1.2rem;
  font-weight: 700;
  color: #2b4a98 !important;
  display: block;
  /* Responsive text */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;}
.logo-text {
  font-size: 1.2rem;
  font-weight: 700;
  color: #2b4a98 !important;
  display: block;
  /* Responsive text */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
  .logo-text{
    color: #2b4a98 !important;
  }

@media (max-width: 768px) {
  .logo-container {
    flex-direction: row !important;
    justify-content: flex-start;
    min-width: 0;
  }
  .logo-text {
    font-size: 1.2rem;
    max-width: 120px; /* Avoid overflow on small screens */
    color: #2b4a98;
    display: block !important;
  }
}

        /* Enhanced Notification Icon */
        .notification-icon {
          font-size: 1.4rem !important;
          transition: all 0.3s ease;
        }
        
        .notification-btn:hover .notification-icon {
          transform: scale(1.1);
          color: #6366f1;
        }
        
        .notification-badge {
          position: absolute;
          top: -4px;
          right: -4px;
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          border-radius: 50%;
          width: 17px;
          height: 17px;
          font-size: 0.7rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid white;
          box-shadow: 0 2px 8px rgba(130, 253, 167, 0.4);
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }

        /* Enhanced Profile Button */
        .profile-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 16px;
          background: rgba(39, 139, 253, 0.1);
          border: none;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .profile-btn:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: translateY(-1px);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        .profile-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid rgba(255, 255, 255, 0.3);
          transition: all 0.3s ease;
        }

        .profile-btn:hover .profile-avatar {
          border-color: #6366f1;
          transform: scale(1.05);
        }

        .profile-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 2px;
        }

        .profile-name {
          font-weight: 600;
          color: white;
          font-size: 0.9rem;
          line-height: 1;
        }

        .profile-role {
          font-size: 0.75rem;
          color: rgba(255, 255, 255, 0.8);
          font-weight: 500;
        }

        .profile-arrow {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.8rem;
          transition: transform 0.3s ease;
        }

        .profile-container.show .profile-arrow {
          transform: rotate(180deg);
        }
        
        /* Enhanced Search Container */
        .search-container {
          flex: 1;
          max-width: 500px;
          margin: 0 2rem;
          position: relative;
        }
        
        .search-input-wrapper {
          position: relative;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          transition: all 0.3s ease;
        }
        
        .search-input-wrapper:focus-within {
          background: rgba(255, 255, 255, 0.95);
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }
        
        .search-input {
          width: 100%;
          padding: 12px 20px 12px 50px;
          background: transparent;
          border: none;
          outline: none;
          font-size: 0.95rem;
          color: #333;
          font-weight: 500;
        }
        
        .search-input::placeholder {
          color: rgba(0, 0, 0, 0.5);
        }
        
        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #6b7280;
          font-size: 1rem;
        }
        
        .search-shortcut {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(0, 0, 0, 0.1);
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 0.7rem;
          color: #6b7280;
          font-weight: 600;
        }
        
        /* Enhanced Search Results */
        .search-results {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          right: 0;
          background: white;
          border-radius: 12px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
          border: 1px solid #e5e7eb;
          max-height: 400px;
          overflow-y: auto;
          z-index: 1000;
          display: none;
        }
        
        .search-results.show {
          display: block;
          animation: searchSlideDown 0.2s ease-out;
        }
        
        @keyframes searchSlideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .search-category {
          padding: 12px 16px 8px;
          font-size: 0.8rem;
          font-weight: 700;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          background: #f8fafc;
          border-bottom: 1px solid #e5e7eb;
          position: sticky;
          top: 0;
        }
        
        .search-result-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-bottom: 1px solid #f3f4f6;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .search-result-item:hover {
          background: linear-gradient(135deg, #f8fafc, #f1f5f9);
          transform: translateX(4px);
        }
        
        .search-result-item:last-child {
          border-bottom: none;
          border-radius: 0 0 12px 12px;
        }
        
        .search-result-icon {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 0.9rem;
          flex-shrink: 0;
        }
        
        .search-result-content {
          flex: 1;
          min-width: 0;
        }
        
        .search-result-title {
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 2px;
          font-size: 0.95rem;
        }
        
        .search-result-subtitle {
          font-size: 0.8rem;
          color: #6b7280;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .search-result-type {
          background: #e0e7ff;
          color: #3730a3;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
        }
        
        .no-results {
          padding: 30px 20px;
          text-align: center;
          color: #6b7280;
          font-style: italic;
        }
        
        .no-results i {
          font-size: 2rem;
          color: #d1d5db;
          margin-bottom: 12px;
          display: block;
        }

        /* Enhanced Profile Dropdown */
        .profile-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: 300px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
          border: 1px solid #e5e7eb;
          z-index: 1000;
          display: none;
          animation: slideDown 0.2s ease-out;
          overflow: hidden;
        }
        
        .profile-dropdown.show {
          display: block;
        }

        .profile-info-detailed {
          padding: 24px;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .profile-avatar-large {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid white;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
        }

        .profile-details {
          flex: 1;
        }

        .profile-details h4 {
          font-size: 1.2rem;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 4px;
        }

        .profile-details p {
          color: #6b7280;
          font-size: 0.9rem;
          margin-bottom: 8px;
        }

        .profile-badge {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          display: inline-block;
        }

        .profile-menu {
          padding: 8px;
        }

        .profile-menu-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          color: #374151;
          text-decoration: none;
          border-radius: 8px;
          transition: all 0.2s ease;
          font-weight: 500;
          font-size: 0.95rem;
        }

        .profile-menu-item:hover {
          background: #f3f4f6;
          color: #1f2937;
          transform: translateX(4px);
        }

        .profile-menu-item.logout {
          color: #dc2626;
        }

        .profile-menu-item.logout:hover {
          background: #fef2f2;
          color: #dc2626;
        }

        .profile-menu-item i {
          width: 18px;
          text-align: center;
          font-size: 1rem;
        }

        .profile-divider {
          border: none;
          height: 1px;
          background: #e5e7eb;
          margin: 8px 16px;
        }

        .theme-toggle {
          position: relative;
        }

        .theme-toggle:hover {
          background: linear-gradient(135deg, #f0f9ff, #e0f2fe) !important;
          color: #0369a1 !important;
        }
        
        /* Enhanced Notification Dropdown */
        .notification-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: 350px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
          border: 1px solid #e5e7eb;
          z-index: 1000;
          display: none;
          animation: slideDown 0.2s ease-out;
          max-height: 500px;
          overflow: hidden;
        }
        
        .notification-dropdown.show {
          display: block;
        }

        .notification-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #e5e7eb;
          background: #f8fafc;
        }

        .notification-header h4 {
          font-size: 1.1rem;
          font-weight: 700;
          color: #1f2937;
          margin: 0;
        }

        .mark-all-read {
          background: none;
          border: none;
          color: #6366f1;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 6px;
          transition: all 0.2s ease;
        }

        .mark-all-read:hover {
          background: #e0e7ff;
          color: #4f46e5;
        }

        .notification-list {
          max-height: 300px;
          overflow-y: auto;
        }

        .notification-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px 20px;
          border-bottom: 1px solid #f3f4f6;
          cursor: pointer;
          transition: all 0.2s ease;
          position: relative;
        }

        .notification-item:hover {
          background: #f8fafc;
        }

        .notification-item.unread {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(99, 102, 241, 0.02));
          border-left: 4px solid #6366f1;
        }

        .notification-item .notification-icon {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 0.9rem;
          flex-shrink: 0;
        }

        .notification-content {
          flex: 1;
          min-width: 0;
        }

        .notification-content h5 {
          font-size: 0.9rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 4px;
          line-height: 1.3;
        }

        .notification-content p {
          font-size: 0.85rem;
          color: #6b7280;
          margin-bottom: 6px;
          line-height: 1.4;
        }

        .notification-content small {
          font-size: 0.75rem;
          color: #9ca3af;
          font-weight: 500;
        }

        .unread-indicator {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 8px;
          height: 8px;
          background: #ef4444;
          border-radius: 50%;
        }

        .no-notifications {
          padding: 40px 20px;
          text-align: center;
          color: #6b7280;
        }

        .no-notifications i {
          font-size: 2.5rem;
          color: #d1d5db;
          margin-bottom: 12px;
          display: block;
        }

        .no-notifications p {
          font-size: 1rem;
          font-weight: 500;
        }
        
        .notification-footer {
          padding: 12px 16px;
          border-top: 1px solid #e5e7eb;
          background: #f8fafc;
          text-align: center;
          border-radius: 0 0 16px 16px;
        }
        
        .view-all-notifications {
          color: #6366f1;
          text-decoration: none;
          font-weight: 600;
          font-size: 0.9rem;
        }
        
        .view-all-notifications:hover {
          color: #4f46e5;
          text-decoration: underline;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
          /* Notification/Profile Dropdowns Center for Mobile */
@media (max-width: 768px) {
  .notification-dropdown
   {
    left: 50% !important;
    right: auto !important;
    transform: translateX(-50%) !important;
    width: 50vw !important;
    max-width: 350px;
    min-width: 220px;
    top: calc(100% + 8px);
    border-radius: 16px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
    z-index: 1000;
    animation: slideDown 0.25s ease-out;
    overflow: hidden;
    background: white;
    border: 1px solid #e5e7eb;
    display: none;
  }
    .profile-dropdown{
    left: auto !important;
    right: 50% !important;
    transform: translateX(-50%) !important;
    width: 60vw !important;
    max-width: 350px;
    min-width: 220px;
    top: calc(100% + 8px);
    border-radius: 16px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
    z-index: 1000;
    animation: slideDown 0.25s ease-out;
    overflow: hidden;
    background: white;
    border: 1px solid #e5e7eb;
    display: none;
    
    }
  .notification-dropdown.show,
  .profile-dropdown.show {
    display: block;
  }
}

        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .search-container {
            margin: 0 1rem;
          }
          
          .search-shortcut {
            display: none;
          }

          .profile-info {
            display: none;
          }

          .profile-btn {
            padding: 8px;
          }
          
          .search-results {
            width: 90vw;
            left: 5vw;
          }
        }
      </style>
    `;
  }

  renderNotifications() {
    if (this.notifications.length === 0) {
      return `
        <div class="no-notifications">
          <i class="fas fa-bell-slash"></i>
          <p>No new notifications</p>
        </div>
      `;
    }

    return this.notifications
      .slice(0, 5)
      .map(
        (notification) => `
          <div class="notification-item ${
            notification.read ? "read" : "unread"
          }" data-id="${notification.id}">
            <div class="notification-icon">
              <i class="${notification.icon}"></i>
            </div>
            <div class="notification-content">
              <h5>${notification.title}</h5>
              <p>${notification.message}</p>
              <small>${this.formatTime(notification.timestamp)}</small>
            </div>
            ${!notification.read ? '<div class="unread-indicator"></div>' : ""}
          </div>
        `
      )
      .join("");
  }

  formatTime(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;

    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  }

  init() {
    const headerContainer = document.getElementById("headerContainer");
    if (headerContainer) {
      headerContainer.innerHTML = this.render();
      this.attachEventListeners();
      this.setupKeyboardShortcuts();
      this.loadSampleNotifications();
      this.applyTheme(this.currentTheme);
      this.setupProfileUpdateListener();
    }
  }

  setupProfileUpdateListener() {
    // Listen for storage changes (when settings page updates profile)
    window.addEventListener("storage", (e) => {
      if (e.key === "adminSettings") {
        this.updateProfileDisplay();
      }
    });

    // Also check for updates periodically
    setInterval(() => {
      this.updateProfileDisplay();
    }, 2000);
  }

  updateProfileDisplay() {
    // Reload user profile data
    const previousProfile = { ...this.userProfile };
    this.userProfile = this.loadUserProfile();

    // Check if profile changed
    if (JSON.stringify(previousProfile) !== JSON.stringify(this.userProfile)) {
      // Update header profile elements
      const headerProfileAvatar = document.getElementById(
        "headerProfileAvatar"
      );
      const headerProfileName = document.getElementById("headerProfileName");
      const headerProfileRole = document.getElementById("headerProfileRole");

      const dropdownProfileAvatar = document.getElementById(
        "dropdownProfileAvatar"
      );
      const dropdownProfileName = document.getElementById(
        "dropdownProfileName"
      );
      const dropdownProfileEmail = document.getElementById(
        "dropdownProfileEmail"
      );

      if (headerProfileAvatar)
        headerProfileAvatar.src = this.userProfile.avatar;
      if (headerProfileName)
        headerProfileName.textContent = this.userProfile.name;
      if (headerProfileRole)
        headerProfileRole.textContent = this.userProfile.role;

      if (dropdownProfileAvatar)
        dropdownProfileAvatar.src = this.userProfile.avatar;
      if (dropdownProfileName)
        dropdownProfileName.textContent = this.userProfile.name;
      if (dropdownProfileEmail)
        dropdownProfileEmail.textContent = this.userProfile.email;

      // Save updated profile to localStorage
      localStorage.setItem("userProfile", JSON.stringify(this.userProfile));
    }
  }

  loadSampleNotifications() {
    if (this.notifications.length === 0) {
      const sampleNotifications = [
        {
          id: Date.now(),
          title: "Profile Updated",
          message: "Your profile picture has been successfully updated",
          icon: "fas fa-user-circle",
          timestamp: Date.now() - 300000,
          read: false,
        },
        {
          id: Date.now() + 1,
          title: "New Student Registration",
          message: "Arjun Kumar has registered for Computer Science course",
          icon: "fas fa-user-plus",
          timestamp: Date.now() - 900000,
          read: false,
        },
        {
          id: Date.now() + 2,
          title: "Fee Payment Received",
          message: "Payment of ₹25,000 received from Priya Sharma",
          icon: "fas fa-rupee-sign",
          timestamp: Date.now() - 3600000,
          read: false,
        },
        {
          id: Date.now() + 3,
          title: "Settings Saved",
          message: "Your system preferences have been updated successfully",
          icon: "fas fa-cogs",
          timestamp: Date.now() - 7200000,
          read: true,
        },
      ];

      this.notifications = sampleNotifications;
      localStorage.setItem("notifications", JSON.stringify(this.notifications));
    }
  }

  setupKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        const searchInput = document.getElementById("headerSearchInput");
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      }

      if (e.key === "Escape") {
        this.closeAllDropdowns();
        this.hideSearchResults();
      }
    });
  }

  attachEventListeners() {
    const menuIcon = document.getElementById("menuIcon");
    menuIcon?.addEventListener("click", () => {
      const sidebar = document.getElementById("sidebar");
      const overlay = document.getElementById("overlay");
      sidebar?.classList.toggle("open");
      overlay?.classList.toggle("active");
    });

    const searchInput = document.getElementById("headerSearchInput");
    searchInput?.addEventListener("input", (e) => {
      this.performSearch(e.target.value);
    });

    searchInput?.addEventListener("focus", () => {
      if (searchInput.value.trim()) {
        this.performSearch(searchInput.value);
      }
    });

    searchInput?.addEventListener("blur", () => {
      setTimeout(() => this.hideSearchResults(), 150);
    });

    const notificationBtn = document.getElementById("notificationBtn");
    const notificationDropdown = document.getElementById(
      "notificationDropdown"
    );

    notificationBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.closeAllDropdowns();
      notificationDropdown?.classList.toggle("show");
    });

    const profileBtn = document.getElementById("profileBtn");
    const profileDropdown = document.getElementById("profileDropdown");
    const profileContainer = document.querySelector(".profile-container");

    profileBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.closeAllDropdowns();
      profileDropdown?.classList.toggle("show");
      profileContainer?.classList.toggle("show");
    });

    document.addEventListener("click", (e) => {
      if (
        !e.target.closest(".notification-container") &&
        !e.target.closest(".profile-container") &&
        !e.target.closest(".search-container")
      ) {
        this.closeAllDropdowns();
        this.hideSearchResults();
      }
    });

    const notificationItems = document.querySelectorAll(".notification-item");
    notificationItems.forEach((item) => {
      item.addEventListener("click", () => {
        const notificationId = item.dataset.id;
        this.markAsRead(notificationId);
      });
    });

    const profileMenuItems = document.querySelectorAll(
      ".profile-menu-item[data-page]"
    );
    profileMenuItems.forEach((item) => {
      item.addEventListener("click", (e) => {
        const page = item.getAttribute("data-page");
        if (page) {
          this.navigateToProfilePage(page);
        }
      });
    });
  }

  navigateToProfilePage(page) {
    this.closeAllDropdowns();

    switch (page) {
      case "profile":
        window.location.href = "settings.html";
        setTimeout(() => {
          if (typeof switchSettingsTab === "function") {
            switchSettingsTab("profile");
          }
        }, 100);
        break;
      case "settings":
        window.location.href = "settings.html";
        break;
      case "notifications":
        window.location.href = "settings.html#notifications";
        setTimeout(() => {
          if (typeof switchSettingsTab === "function") {
            switchSettingsTab("notifications");
          }
        }, 100);
        break;
      case "appearance":
        window.location.href = "settings.html#appearance";
        setTimeout(() => {
          if (typeof switchSettingsTab === "function") {
            switchSettingsTab("appearance");
          }
        }, 100);
        break;
      default:
        window.location.href = "settings.html";
    }
  }

  closeAllDropdowns() {
    document.getElementById("notificationDropdown")?.classList.remove("show");
    document.getElementById("profileDropdown")?.classList.remove("show");
    document.querySelector(".profile-container")?.classList.remove("show");
  }

  hideSearchResults() {
    const searchResults = document.getElementById("searchResults");
    searchResults?.classList.remove("show");
  }

  performSearch(query) {
    const searchResults = document.getElementById("searchResults");
    if (!searchResults) return;

    if (!query.trim()) {
      this.hideSearchResults();
      return;
    }

    const filteredResults = this.searchData.filter(
      (item) =>
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase()) ||
        (item.id && item.id.toLowerCase().includes(query.toLowerCase()))
    );

    if (filteredResults.length > 0) {
      const groupedResults = this.groupResultsByCategory(filteredResults);

      let resultsHTML = "";
      Object.keys(groupedResults).forEach((category) => {
        resultsHTML += `<div class="search-category">${category}</div>`;
        groupedResults[category].forEach((result) => {
          resultsHTML += `
            <div class="search-result-item" onclick="commonHeaderInstance.navigateToSearchResult('${
              result.url
            }', '${result.type}')">
              <div class="search-result-icon">
                <i class="fas ${result.icon}"></i>
              </div>
              <div class="search-result-content">
                <div class="search-result-title">${result.name}</div>
                <div class="search-result-subtitle">${
                  result.id ? `ID: ${result.id} • ` : ""
                }${result.category}</div>
              </div>
              <div class="search-result-type">${result.type}</div>
            </div>
          `;
        });
      });

      searchResults.innerHTML = resultsHTML;
    } else {
      searchResults.innerHTML = `
        <div class="no-results">
          <i class="fas fa-search"></i>
          <div>No results found for "${query}"</div>
          <small>Try searching with different keywords</small>
        </div>
      `;
    }

    searchResults.classList.add("show");
  }

  groupResultsByCategory(results) {
    return results.reduce((groups, result) => {
      const category = result.category;
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(result);
      return groups;
    }, {});
  }

  navigateToSearchResult(url, type) {
    this.hideSearchResults();

    const searchInput = document.getElementById("headerSearchInput");
    if (searchInput) {
      searchInput.value = "";
      searchInput.blur();
    }

    if (url.includes("#")) {
      const [page, anchor] = url.split("#");
      window.location.href = page;

      setTimeout(() => {
        if (
          anchor &&
          typeof switchSettingsTab === "function" &&
          (anchor === "profile" ||
            anchor === "notifications" ||
            anchor === "appearance")
        ) {
          switchSettingsTab(anchor);
        } else {
          const element = document.getElementById(anchor);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }
      }, 500);
    } else {
      window.location.href = url;
    }
  }

  addNotification(notification) {
    const newNotification = {
      id: Date.now(),
      ...notification,
      timestamp: Date.now(),
      read: false,
    };

    this.notifications.unshift(newNotification);
    if (this.notifications.length > 50) {
      this.notifications = this.notifications.slice(0, 50);
    }

    localStorage.setItem("notifications", JSON.stringify(this.notifications));
    this.updateNotificationDisplay();
  }

  markAsRead(notificationId) {
    const notification = this.notifications.find((n) => n.id == notificationId);
    if (notification) {
      notification.read = true;
      localStorage.setItem("notifications", JSON.stringify(this.notifications));
      this.updateNotificationDisplay();
    }
  }

  markAllAsRead() {
    this.notifications.forEach((n) => (n.read = true));
    localStorage.setItem("notifications", JSON.stringify(this.notifications));
    this.updateNotificationDisplay();
  }

  updateNotificationDisplay() {
    const badge = document.getElementById("notificationBadge");
    const notificationList = document.getElementById("notificationList");

    const unreadCount = this.getNotificationCount();

    if (badge) {
      badge.textContent = unreadCount;
      badge.style.display = unreadCount > 0 ? "block" : "none";
    }

    if (notificationList) {
      notificationList.innerHTML = this.renderNotifications();

      const notificationItems =
        notificationList.querySelectorAll(".notification-item");
      notificationItems.forEach((item) => {
        item.addEventListener("click", () => {
          const notificationId = item.dataset.id;
          this.markAsRead(notificationId);
        });
      });
    }
  }

  // ENHANCED THEME TOGGLE FUNCTIONALITY
  toggleTheme() {
    const body = document.body;
    const newTheme = this.currentTheme === "dark" ? "light" : "dark";

    this.currentTheme = newTheme;
    localStorage.setItem("theme", newTheme);

    this.applyTheme(newTheme);
    this.updateThemeToggleButton();

    // Add notification
    this.addNotification({
      title: "Theme Changed",
      message: `Switched to ${newTheme} mode successfully`,
      icon: newTheme === "dark" ? "fas fa-moon" : "fas fa-sun",
    });
  }

  applyTheme(theme) {
    const body = document.body;

    if (theme === "dark") {
      body.classList.add("dark-theme");
      body.style.setProperty("--bg-color", "#1a1a1a");
      body.style.setProperty("--text-color", "#ffffff");
      body.style.setProperty("--card-bg", "#2d2d2d");
      body.style.setProperty("--border-color", "#404040");
    } else {
      body.classList.remove("dark-theme");
      body.style.removeProperty("--bg-color");
      body.style.removeProperty("--text-color");
      body.style.removeProperty("--card-bg");
      body.style.removeProperty("--border-color");
    }

    // Apply theme to main content areas
    this.applyThemeToElements(theme);
  }

  applyThemeToElements(theme) {
    const isDark = theme === "dark";

    // Update CSS custom properties for theme
    document.documentElement.style.setProperty(
      "--theme-bg",
      isDark ? "#1a1a1a" : "#ffffff"
    );
    document.documentElement.style.setProperty(
      "--theme-text",
      isDark ? "#ffffff" : "#000000"
    );
    document.documentElement.style.setProperty(
      "--theme-surface",
      isDark ? "#2d2d2d" : "#f8fafc"
    );
    document.documentElement.style.setProperty(
      "--theme-border",
      isDark ? "#404040" : "#e5e7eb"
    );
    document.documentElement.style.setProperty(
      "--theme-hover",
      isDark ? "#374151" : "#f3f4f6"
    );

    // Update main content background
    const mainContent = document.querySelector(".main-content");
    if (mainContent) {
      mainContent.style.background = isDark
        ? "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)"
        : "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)";
      mainContent.style.color = isDark ? "#ffffff" : "#000000";
    }

    // Update cards and panels
    const cards = document.querySelectorAll(
      ".card, .settings-card, .panel, .modal"
    );
    cards.forEach((card) => {
      card.style.background = isDark ? "#2d2d2d" : "#ffffff";
      card.style.color = isDark ? "#ffffff" : "#000000";
      card.style.borderColor = isDark ? "#404040" : "#e5e7eb";
    });

    // Update form elements
    const formElements = document.querySelectorAll(
      ".form-input, .form-select, .form-textarea"
    );
    formElements.forEach((element) => {
      element.style.background = isDark ? "#374151" : "#f9fafb";
      element.style.color = isDark ? "#ffffff" : "#374151";
      element.style.borderColor = isDark ? "#4b5563" : "#e5e7eb";
    });

    // Update text colors
    const textElements = document.querySelectorAll(
      "h1, h2, h3, h4, h5, h6, p, span, label"
    );
    textElements.forEach((element) => {
      if (!element.style.color || element.style.color === "") {
        element.style.color = isDark ? "#ffffff" : "#000000";
      }
    });
  }

  updateThemeToggleButton() {
    const themeToggleIcon = document.getElementById("themeToggleIcon");
    const themeToggleText = document.getElementById("themeToggleText");

    const isDark = this.currentTheme === "dark";

    if (themeToggleIcon) {
      themeToggleIcon.className = `fas ${isDark ? "fa-sun" : "fa-moon"}`;
    }

    if (themeToggleText) {
      themeToggleText.textContent = isDark ? "Light Mode" : "Dark Mode";
    }
  }

  logout() {
    if (typeof performLogout === "function") {
      performLogout();
    } else {
      sessionStorage.clear();
      localStorage.removeItem("notifications");
      window.location.href = "index.html?logout=true";
    }
  }
}

let commonHeaderInstance;

document.addEventListener("DOMContentLoaded", () => {
  commonHeaderInstance = new CommonHeader();
  commonHeaderInstance.init();
});

// Session Manager
const sessionManager = {
  isLoggedIn() {
    const isLoggedIn = sessionStorage.getItem("isLoggedIn");
    const loginTime = sessionStorage.getItem("loginTime");

    if (isLoggedIn === "true" && loginTime) {
      const currentTime = Date.now();
      const sessionDuration = currentTime - parseInt(loginTime);
      const maxSessionTime = 24 * 60 * 60 * 1000;

      return sessionDuration < maxSessionTime;
    }

    return false;
  },

  getUserData() {
    if (!this.isLoggedIn()) return null;

    return {
      username: sessionStorage.getItem("username"),
      role: sessionStorage.getItem("userRole"),
      loginTime: parseInt(sessionStorage.getItem("loginTime")),
    };
  },

  extendSession() {
    if (this.isLoggedIn()) {
      sessionStorage.setItem("loginTime", Date.now().toString());
    }
  },

  logout() {
    performLogout();
  },
};

function performLogout() {
  sessionStorage.removeItem("isLoggedIn");
  sessionStorage.removeItem("loginTime");
  sessionStorage.removeItem("userRole");
  sessionStorage.removeItem("username");
  sessionStorage.removeItem("failedAttempts");

  if ("caches" in window) {
    caches.keys().then((cacheNames) => {
      cacheNames.forEach((cacheName) => {
        caches.delete(cacheName);
      });
    });
  }

  showLogoutNotification("You have been logged out successfully.");

  setTimeout(() => {
    window.location.href = "index.html?logout=true";
  }, 500);
}

function showLogoutNotification(message) {
  const existingNotifications = document.querySelectorAll(
    ".notification-toast"
  );
  existingNotifications.forEach((notification) => notification.remove());

  const notification = document.createElement("div");
  notification.className = "notification-toast notification-success";
  notification.innerHTML = `
    <div class="notification-content">
      <i class="fas fa-check-circle"></i>
      <span>${message}</span>
    </div>
    <button class="notification-close" onclick="this.parentElement.remove()">&times;</button>
  `;

  if (!document.getElementById("logout-notification-styles")) {
    const styles = document.createElement("style");
    styles.id = "logout-notification-styles";
    styles.textContent = `
      .notification-toast {
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(20px);
        border-radius: 16px;
        box-shadow: 0 8px 40px rgba(0, 0, 0, 0.16);
        z-index: 10000;
        padding: 20px;
        max-width: 400px;
        border-left: 4px solid #10b981;
        animation: slideInRight 0.3s ease-out;
        color: #1e293b;
      }
      .notification-content {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .notification-content i {
        font-size: 1.2rem;
        flex-shrink: 0;
        color: #10b981;
      }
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
    `;
    document.head.appendChild(styles);
  }

  document.body.appendChild(notification);

  setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = "slideInRight 0.3s ease-out reverse";
      setTimeout(() => notification.remove(), 300);
    }
  }, 2000);
}

function checkAuthentication() {
  if (!sessionManager.isLoggedIn()) {
    window.location.href = "index.html";
    return false;
  }

  sessionManager.extendSession();
  return true;
}

function initializeHeader() {
  if (!checkAuthentication()) {
    return;
  }

  const logoutButtons = document.querySelectorAll(
    'a[href="index.html"], a[href="login.html"], .logout a, .nav-link[href="index.html"]'
  );

  logoutButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
      e.preventDefault();
      performLogout();
    });
  });

  setupUserProfile();
  setupSessionTimer();
}

function setupUserProfile() {
  const userData = sessionManager.getUserData();
  if (userData && commonHeaderInstance) {
    commonHeaderInstance.userProfile.name = userData.username || "Admin User";
    commonHeaderInstance.userProfile.email =
      `${userData.username}@college.edu` || "admin@college.edu";
    commonHeaderInstance.userProfile.role = userData.role || "Administrator";

    const profileElements = document.querySelectorAll(
      ".user-profile, .username-display, .profile-name"
    );
    profileElements.forEach((element) => {
      element.textContent = userData.username;
    });

    const roleElements = document.querySelectorAll(".user-role");
    roleElements.forEach((element) => {
      element.textContent = userData.role;
    });
  }
}

function setupSessionTimer() {
  setInterval(() => {
    if (!sessionManager.isLoggedIn()) {
      showLogoutNotification(
        "Your session has expired. Redirecting to login..."
      );
      setTimeout(() => {
        window.location.href = "index.html?logout=true";
      }, 1000);
    }
  }, 60000);
}

function trackUserActivity() {
  const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];

  events.forEach((event) => {
    document.addEventListener(event, () => {
      sessionManager.extendSession();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initializeHeader();
  trackUserActivity();
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !sessionManager.isLoggedIn()) {
    window.location.href = "index.html?logout=true";
  }
});

function preventBackNavigation() {
  if (!sessionManager.isLoggedIn()) {
    history.pushState(null, null, location.href);
    window.addEventListener("popstate", () => {
      history.pushState(null, null, location.href);
    });
  }
}

preventBackNavigation();

// Make functions globally available
window.performLogout = performLogout;
window.sessionManager = sessionManager;
window.checkAuthentication = checkAuthentication;
window.commonHeaderInstance = commonHeaderInstance;
