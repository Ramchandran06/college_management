// Local Storage CRUD Operations Manager
class LocalStorageManager {
  constructor() {
    this.initializeData();
  }

  initializeData() {
    // Initialize sample data if not exists
    if (!localStorage.getItem("students")) {
      const sampleStudents = [
        {
          id: 1,
          name: "Arjun Kumar",
          email: "arjun@email.com",
          course: "B.Sc. IT",
          year: "2nd Year",
          phone: "9876543210",
          address: "Chennai, Tamil Nadu",
          createdAt: new Date().toISOString(),
        },
        {
          id: 2,
          name: "Priya Sharma",
          email: "priya@email.com",
          course: "B.Com.",
          year: "3rd Year",
          phone: "9876543211",
          address: "Mumbai, Maharashtra",
          createdAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem("students", JSON.stringify(sampleStudents));
    }

    if (!localStorage.getItem("faculty")) {
      const sampleFaculty = [
        {
          id: 1,
          name: "Dr. Rajesh Patel",
          email: "rajesh@college.edu",
          department: "Computer Science",
          qualification: "Ph.D.",
          experience: "15 years",
          phone: "9876543212",
          createdAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem("faculty", JSON.stringify(sampleFaculty));
    }

    if (!localStorage.getItem("courses")) {
      const sampleCourses = [
        {
          id: 1,
          name: "Bachelor of Computer Science",
          code: "BCS",
          duration: "3 years",
          fees: "₹1,20,000",
          description: "Computer Science degree program",
          createdAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem("courses", JSON.stringify(sampleCourses));
    }

    if (!localStorage.getItem("dashboardStats")) {
      const initialStats = {
        totalStudents: 1250,
        totalFaculty: 85,
        totalCourses: 12,
        todayAttendance: 85,
        lastUpdated: new Date().toISOString(),
      };
      localStorage.setItem("dashboardStats", JSON.stringify(initialStats));
    }
  }

  // Generic CRUD operations
  create(collection, data) {
    try {
      const items = this.getAll(collection);
      const newId = Math.max(...items.map((item) => item.id), 0) + 1;

      const newItem = {
        id: newId,
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      items.push(newItem);
      localStorage.setItem(collection, JSON.stringify(items));

      // Add notification
      this.addNotification({
        title: "New Record Added",
        message: `New ${collection.slice(0, -1)} "${
          data.name
        }" has been added successfully.`,
        icon: "fas fa-plus-circle",
      });

      return { success: true, data: newItem };
    } catch (error) {
      console.error("Create error:", error);
      return { success: false, error: error.message };
    }
  }

  read(collection, id = null) {
    try {
      const items = this.getAll(collection);
      if (id) {
        const item = items.find((item) => item.id === parseInt(id));
        return item || null;
      }
      return items;
    } catch (error) {
      console.error("Read error:", error);
      return null;
    }
  }

  update(collection, id, data) {
    try {
      const items = this.getAll(collection);
      const index = items.findIndex((item) => item.id === parseInt(id));

      if (index === -1) {
        return { success: false, error: "Item not found" };
      }

      items[index] = {
        ...items[index],
        ...data,
        updatedAt: new Date().toISOString(),
      };

      localStorage.setItem(collection, JSON.stringify(items));

      // Add notification
      this.addNotification({
        title: "Record Updated",
        message: `${collection.slice(0, -1)} "${
          items[index].name
        }" has been updated successfully.`,
        icon: "fas fa-edit",
      });

      return { success: true, data: items[index] };
    } catch (error) {
      console.error("Update error:", error);
      return { success: false, error: error.message };
    }
  }

  delete(collection, id) {
    try {
      const items = this.getAll(collection);
      const index = items.findIndex((item) => item.id === parseInt(id));

      if (index === -1) {
        return { success: false, error: "Item not found" };
      }

      const deletedItem = items[index];
      items.splice(index, 1);
      localStorage.setItem(collection, JSON.stringify(items));

      // Add notification
      this.addNotification({
        title: "Record Deleted",
        message: `${collection.slice(0, -1)} "${
          deletedItem.name
        }" has been deleted successfully.`,
        icon: "fas fa-trash",
      });

      return { success: true, data: deletedItem };
    } catch (error) {
      console.error("Delete error:", error);
      return { success: false, error: error.message };
    }
  }

  getAll(collection) {
    try {
      return JSON.parse(localStorage.getItem(collection) || "[]");
    } catch (error) {
      console.error("Get all error:", error);
      return [];
    }
  }

  search(collection, query, fields = ["name"]) {
    try {
      const items = this.getAll(collection);
      return items.filter((item) =>
        fields.some(
          (field) =>
            item[field] &&
            item[field].toString().toLowerCase().includes(query.toLowerCase())
        )
      );
    } catch (error) {
      console.error("Search error:", error);
      return [];
    }
  }

  addNotification(notification) {
    if (typeof commonHeaderInstance !== "undefined") {
      commonHeaderInstance.addNotification(notification);
    }
  }

  // Dashboard specific methods
  getDashboardStats() {
    const stats = JSON.parse(localStorage.getItem("dashboardStats") || "{}");

    // Update with real-time counts
    const students = this.getAll("students");
    const faculty = this.getAll("faculty");
    const courses = this.getAll("courses");

    return {
      ...stats,
      totalStudents: students.length,
      totalFaculty: faculty.length,
      totalCourses: courses.length,
    };
  }

  updateDashboardStats(stats) {
    const currentStats = this.getDashboardStats();
    const updatedStats = {
      ...currentStats,
      ...stats,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem("dashboardStats", JSON.stringify(updatedStats));
    return updatedStats;
  }

  // Utility methods
  exportData(collection) {
    try {
      const data = this.getAll(collection);
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `${collection}_export_${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      this.addNotification({
        title: "Data Exported",
        message: `${collection} data has been exported successfully.`,
        icon: "fas fa-download",
      });
    } catch (error) {
      console.error("Export error:", error);
    }
  }

  clearCollection(collection) {
    try {
      localStorage.setItem(collection, JSON.stringify([]));
      this.addNotification({
        title: "Data Cleared",
        message: `All ${collection} data has been cleared.`,
        icon: "fas fa-trash-alt",
      });
    } catch (error) {
      console.error("Clear error:", error);
    }
  }
}

// Create global instance
const storageManager = new LocalStorageManager();
