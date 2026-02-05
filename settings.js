// Enhanced Settings JavaScript with Ultra Modern Interface and Complete Functionality

document.addEventListener("DOMContentLoaded", () => {
  initializeSettingsPage();
});

// Global variables
let currentSettings = {};
let hasUnsavedChanges = false;

// Initialize the settings page
function initializeSettingsPage() {
  loadSettingsData();
  setupEventListeners();
  setupProfileImageUpload();
  loadUserProfileData();
  initializeFormDefaults();
}

// Load settings from localStorage
function loadSettingsData() {
  const savedSettings = localStorage.getItem("adminSettings");
  if (savedSettings) {
    currentSettings = JSON.parse(savedSettings);
    populateSettingsForm();
  } else {
    // Set default settings
    currentSettings = getDefaultSettings();
    populateSettingsForm();
  }
}

// Get default settings
function getDefaultSettings() {
  return {
    // Profile Settings
    profileFullName: "",
    profileEmployeeId: "ADM001",
    profileEmail: "",
    profilePhone: "",
    profileDepartment: "Administration",
    profileDesignation: "Administrator",

    // System Settings
    collegeName: "St. Xavier's College",
    collegeCode: "SXC001",
    establishmentYear: "1995",
    academicYear: "2024-25",
    collegeAddress: "",
    autoSave: true,
    showTooltips: true,
    compactView: false,
    defaultPageSize: "25",

    // Notification Settings
    notifyNewStudents: true,
    notifyFeePayments: true,
    notifyExamChanges: true,
    notifySystemUpdates: false,
    browserNotifications: false,
    soundNotifications: false,
    notificationFrequency: "immediate",

    // Security Settings
    rememberLogin: false,
    sessionTimeout: "24",
    loginAlerts: true,

    // Appearance Settings
    theme: "light",
    accentColor: "blue",
    sidebarStyle: "full",
    roundedCorners: true,
    enableAnimations: true,
    fontSize: "medium",

    // Academic Settings
    academicYearStart: "",
    academicYearEnd: "",
    semester1Start: "",
    semester1End: "",
    semester2Start: "",
    semester2End: "",
    gradingScale: "percentage",
    passingMarks: "40",
    maximumMarks: "100",
    internalAssessment: true,

    // Backup Settings
    autoBackup: true,
    backupFrequency: "weekly",
    backupTime: "02:00",
    retainBackups: "30",
  };
}

// Setup event listeners
function setupEventListeners() {
  // Tab switching
  const settingsTabs = document.querySelectorAll(".settings-tab");
  settingsTabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      const tabName = tab.getAttribute("data-tab");
      switchSettingsTab(tabName);
    });
  });

  // Form change detection
  const formInputs = document.querySelectorAll(
    '.form-input, .form-select, .form-textarea, input[type="checkbox"], input[type="radio"]'
  );
  formInputs.forEach((input) => {
    input.addEventListener("change", () => {
      hasUnsavedChanges = true;
      updateSaveButtonState();
    });
  });

  // Save and reset buttons
  const saveButton = document.querySelector('[onclick="saveAllSettings()"]');
  const resetButton = document.querySelector('[onclick="resetAllSettings()"]');

  if (saveButton) {
    saveButton.onclick = saveAllSettings;
  }

  if (resetButton) {
    resetButton.onclick = resetAllSettings;
  }

  // Theme selector
  const themeInputs = document.querySelectorAll('input[name="theme"]');
  themeInputs.forEach((input) => {
    input.addEventListener("change", (e) => {
      applyTheme(e.target.value);
    });
  });

  // Accent color selector
  const colorInputs = document.querySelectorAll('input[name="accentColor"]');
  colorInputs.forEach((input) => {
    input.addEventListener("change", (e) => {
      applyAccentColor(e.target.value);
    });
  });

  // Import data file
  const importDataFile = document.getElementById("importDataFile");
  if (importDataFile) {
    importDataFile.addEventListener("change", handleImportData);
  }

  // Password change
  setupPasswordChange();
}

// Switch settings tab
function switchSettingsTab(tabName) {
  // Update tab buttons
  const tabs = document.querySelectorAll(".settings-tab");
  tabs.forEach((tab) => {
    tab.classList.remove("active");
    if (tab.getAttribute("data-tab") === tabName) {
      tab.classList.add("active");
    }
  });

  // Update panels
  const panels = document.querySelectorAll(".settings-panel");
  panels.forEach((panel) => {
    panel.classList.remove("active");
    if (panel.id === `${tabName}-panel`) {
      panel.classList.add("active");
    }
  });
}

// Populate settings form with data
function populateSettingsForm() {
  Object.keys(currentSettings).forEach((key) => {
    const element = document.getElementById(key);
    if (element) {
      if (element.type === "checkbox") {
        element.checked = currentSettings[key];
      } else if (element.type === "radio") {
        const radioGroup = document.querySelectorAll(
          `input[name="${element.name}"]`
        );
        radioGroup.forEach((radio) => {
          if (radio.value === currentSettings[key]) {
            radio.checked = true;
          }
        });
      } else {
        element.value = currentSettings[key];
      }
    }
  });
}

// Initialize form defaults
function initializeFormDefaults() {
  // Set current dates for academic calendar
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();

  // Academic year typically starts in June and ends in May
  if (!currentSettings.academicYearStart) {
    const academicYearStartInput = document.getElementById("academicYearStart");
    if (academicYearStartInput) {
      academicYearStartInput.value = `${currentYear}-06-01`;
    }
  }

  if (!currentSettings.academicYearEnd) {
    const academicYearEndInput = document.getElementById("academicYearEnd");
    if (academicYearEndInput) {
      academicYearEndInput.value = `${currentYear + 1}-05-31`;
    }
  }
}

// Load user profile data from session
function loadUserProfileData() {
  const userData = sessionManager?.getUserData();
  if (userData) {
    const usernameInput = document.getElementById("profileFullName");
    if (usernameInput && !usernameInput.value) {
      usernameInput.value = userData.username || "";
    }

    const designationInput = document.getElementById("profileDesignation");
    if (designationInput && !designationInput.value) {
      designationInput.value = userData.role || "Administrator";
    }
  }
}

// Setup profile image upload
function setupProfileImageUpload() {
  const profileImageUpload = document.getElementById("profileImageUpload");
  if (profileImageUpload) {
    profileImageUpload.addEventListener("change", handleProfileImageUpload);
  }
}

// Handle profile image upload
function handleProfileImageUpload(e) {
  const file = e.target.files[0];
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      // 5MB limit
      showNotification("Profile picture must be smaller than 5MB", "error");
      return;
    }

    if (!file.type.startsWith("image/")) {
      showNotification("Please select a valid image file", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = function (event) {
      const imageDataUrl = event.target.result;
      const profileImagePreview = document.getElementById(
        "profileImagePreview"
      );
      if (profileImagePreview) {
        profileImagePreview.src = imageDataUrl;
      }

      // Store in settings
      currentSettings.profileImage = imageDataUrl;
      hasUnsavedChanges = true;
      updateSaveButtonState();

      showNotification("Profile picture updated successfully!", "success");
    };

    reader.readAsDataURL(file);
  }
}

// Remove profile picture
function removeProfilePicture() {
  const profileImagePreview = document.getElementById("profileImagePreview");
  if (profileImagePreview) {
    profileImagePreview.src =
      "https://via.placeholder.com/120x120/6366f1/ffffff?text=Admin";
  }

  delete currentSettings.profileImage;
  hasUnsavedChanges = true;
  updateSaveButtonState();

  showNotification("Profile picture removed", "info");
}

// Setup password change functionality
function setupPasswordChange() {
  const changePasswordBtn = document.querySelector(
    '[onclick="changePassword()"]'
  );
  if (changePasswordBtn) {
    changePasswordBtn.onclick = changePassword;
  }
}

// Change password function
function changePassword() {
  const currentPassword = document.getElementById("currentPassword")?.value;
  const newPassword = document.getElementById("newPassword")?.value;
  const confirmPassword = document.getElementById("confirmPassword")?.value;

  if (!currentPassword || !newPassword || !confirmPassword) {
    showNotification("Please fill in all password fields", "error");
    return;
  }

  if (newPassword.length < 6) {
    showNotification(
      "New password must be at least 6 characters long",
      "error"
    );
    return;
  }

  if (newPassword !== confirmPassword) {
    showNotification("New passwords do not match", "error");
    return;
  }

  // In a real application, you would validate the current password and update it
  // For demo purposes, we'll just show a success message
  showNotification("Password changed successfully!", "success");

  // Clear password fields
  document.getElementById("currentPassword").value = "";
  document.getElementById("newPassword").value = "";
  document.getElementById("confirmPassword").value = "";
}

// Apply theme
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  currentSettings.theme = theme;
  hasUnsavedChanges = true;
  updateSaveButtonState();

  showNotification(
    `${theme.charAt(0).toUpperCase() + theme.slice(1)} theme applied`,
    "success"
  );
}

// Apply accent color
function applyAccentColor(color) {
  document.documentElement.setAttribute("data-accent-color", color);
  currentSettings.accentColor = color;
  hasUnsavedChanges = true;
  updateSaveButtonState();

  showNotification(
    `${color.charAt(0).toUpperCase() + color.slice(1)} accent color applied`,
    "success"
  );
}

// Save all settings
function saveAllSettings() {
  // Collect all form data
  const formData = new FormData();
  const formInputs = document.querySelectorAll(
    ".form-input, .form-select, .form-textarea"
  );

  formInputs.forEach((input) => {
    if (input.id) {
      currentSettings[input.id] = input.value;
    }
  });

  // Collect checkbox values
  const checkboxes = document.querySelectorAll('input[type="checkbox"]');
  checkboxes.forEach((checkbox) => {
    if (checkbox.id) {
      currentSettings[checkbox.id] = checkbox.checked;
    }
  });

  // Collect radio button values
  const radioGroups = ["theme", "accentColor"];
  radioGroups.forEach((groupName) => {
    const selectedRadio = document.querySelector(
      `input[name="${groupName}"]:checked`
    );
    if (selectedRadio) {
      currentSettings[groupName] = selectedRadio.value;
    }
  });

  // Save to localStorage
  try {
    localStorage.setItem("adminSettings", JSON.stringify(currentSettings));
    localStorage.setItem("settingsLastUpdated", new Date().toISOString());

    hasUnsavedChanges = false;
    updateSaveButtonState();

    showSaveConfirmationModal();
  } catch (error) {
    console.error("Error saving settings:", error);
    showNotification("Error saving settings. Please try again.", "error");
  }
}

// Reset all settings
function resetAllSettings() {
  const confirmed = confirm(
    "Are you sure you want to reset all settings to default values? This action cannot be undone."
  );

  if (confirmed) {
    currentSettings = getDefaultSettings();
    populateSettingsForm();

    // Apply default theme and colors
    applyTheme(currentSettings.theme);
    applyAccentColor(currentSettings.accentColor);

    // Reset profile picture
    removeProfilePicture();

    hasUnsavedChanges = true;
    updateSaveButtonState();

    showNotification("Settings reset to default values", "warning");
  }
}

// Update save button state
function updateSaveButtonState() {
  const saveButton = document.querySelector(".page-actions .btn-primary");
  if (saveButton) {
    if (hasUnsavedChanges) {
      saveButton.textContent = "Save Changes";
      saveButton.classList.add("has-changes");
    } else {
      saveButton.textContent = "All Saved";
      saveButton.classList.remove("has-changes");
    }
  }
}

// Show save confirmation modal
function showSaveConfirmationModal() {
  const modal = document.getElementById("saveConfirmModal");
  if (modal) {
    modal.classList.add("show");

    // Auto close after 3 seconds
    setTimeout(() => {
      closeSaveConfirmModal();
    }, 3000);
  }
}

// Close save confirmation modal
function closeSaveConfirmModal() {
  const modal = document.getElementById("saveConfirmModal");
  if (modal) {
    modal.classList.remove("show");
  }
}

// Export data function
function exportData(dataType) {
  try {
    let dataToExport = {};
    let fileName = "";

    switch (dataType) {
      case "students":
        dataToExport = storageManager.getAll("students") || [];
        fileName = `students-data-${
          new Date().toISOString().split("T")[0]
        }.json`;
        break;
      case "faculty":
        dataToExport = storageManager.getAll("faculty") || [];
        fileName = `faculty-data-${
          new Date().toISOString().split("T")[0]
        }.json`;
        break;
      case "courses":
        dataToExport = storageManager.getAll("courses") || [];
        fileName = `courses-data-${
          new Date().toISOString().split("T")[0]
        }.json`;
        break;
      case "all":
        dataToExport = {
          students: storageManager.getAll("students") || [],
          faculty: storageManager.getAll("faculty") || [],
          courses: storageManager.getAll("courses") || [],
          events: storageManager.getAll("events") || [],
          settings: currentSettings,
          exportDate: new Date().toISOString(),
        };
        fileName = `complete-backup-${
          new Date().toISOString().split("T")[0]
        }.json`;
        break;
      default:
        throw new Error("Invalid data type");
    }

    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(dataBlob);
    link.download = fileName;
    link.click();

    showNotification(
      `${
        dataType.charAt(0).toUpperCase() + dataType.slice(1)
      } data exported successfully!`,
      "success"
    );
  } catch (error) {
    console.error("Export error:", error);
    showNotification("Error exporting data. Please try again.", "error");
  }
}

// Handle import data
function handleImportData(e) {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.name.endsWith(".json")) {
    showNotification("Please select a valid JSON file", "error");
    return;
  }

  const reader = new FileReader();
  reader.onload = function (event) {
    try {
      const importedData = JSON.parse(event.target.result);

      // Validate the data structure
      if (typeof importedData !== "object") {
        throw new Error("Invalid data format");
      }

      // Confirm import
      const confirmed = confirm(
        "Are you sure you want to import this data? This will overwrite existing data."
      );

      if (confirmed) {
        // Import different types of data
        if (importedData.students && Array.isArray(importedData.students)) {
          importedData.students.forEach((student) => {
            storageManager.create("students", student);
          });
        }

        if (importedData.faculty && Array.isArray(importedData.faculty)) {
          importedData.faculty.forEach((facultyMember) => {
            storageManager.create("faculty", facultyMember);
          });
        }

        if (importedData.courses && Array.isArray(importedData.courses)) {
          importedData.courses.forEach((course) => {
            storageManager.create("courses", course);
          });
        }

        if (importedData.events && Array.isArray(importedData.events)) {
          importedData.events.forEach((event) => {
            storageManager.create("events", event);
          });
        }

        if (importedData.settings) {
          currentSettings = { ...currentSettings, ...importedData.settings };
          localStorage.setItem(
            "adminSettings",
            JSON.stringify(currentSettings)
          );
          populateSettingsForm();
        }

        showNotification("Data imported successfully!", "success");

        // Refresh the page to reflect changes
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      }
    } catch (error) {
      console.error("Import error:", error);
      showNotification(
        "Error importing data. Please check the file format.",
        "error"
      );
    }
  };

  reader.readAsText(file);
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

// Warn user about unsaved changes
window.addEventListener("beforeunload", (e) => {
  if (hasUnsavedChanges) {
    e.preventDefault();
    e.returnValue = "";
    return "You have unsaved changes. Are you sure you want to leave?";
  }
});

// Auto-save functionality
let autoSaveTimer;
function startAutoSave() {
  clearTimeout(autoSaveTimer);

  if (currentSettings.autoSave && hasUnsavedChanges) {
    autoSaveTimer = setTimeout(() => {
      saveAllSettings();
      showNotification("Settings auto-saved", "info");
    }, 30000); // Auto-save after 30 seconds
  }
}

// Update auto-save when settings change
document.addEventListener("change", startAutoSave);

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  // Ctrl+S or Cmd+S to save
  if ((e.ctrlKey || e.metaKey) && e.key === "s") {
    e.preventDefault();
    saveAllSettings();
  }

  // Escape to close modals
  if (e.key === "Escape") {
    const openModal = document.querySelector(".modal-overlay.show");
    if (openModal) {
      openModal.classList.remove("show");
    }
  }
});

// Make functions globally available
window.switchSettingsTab = switchSettingsTab;
window.saveAllSettings = saveAllSettings;
window.resetAllSettings = resetAllSettings;
window.removeProfilePicture = removeProfilePicture;
window.changePassword = changePassword;
window.exportData = exportData;
window.closeSaveConfirmModal = closeSaveConfirmModal;
