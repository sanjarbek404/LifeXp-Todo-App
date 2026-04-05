// LifeXp Application - Cyberpunk Edition
class LifeXpApp {
  constructor() {
    this.tasks = [];
    this.achievements = [];
    this.userProfile = {
      name: "Foydalanuvchi",
      avatar: null,
      level: 1,
      totalXp: 0,
      streak: 0,
      lastActiveDate: null
    };
    this.settings = {
      theme: "dark",
      accentColor: "blue",
      fontSize: "medium",
      layout: "full",
      reminderNotifications: false,
      quoteNotifications: true,
      soundEffects: true,
      animations: true,
      autoSave: true,
      dailyStats: true,
      achievementNotifications: true
    };
    this.currentView = "dashboard";
    this.motivationalQuotes = [
      "Harakat qilgan inson hech qachon yutqazmaydi.",
      "Kunni rejalashtiring, aks holda boshqalar sizning o'rnatingizni egallaydi.",
      "Har bir kichik qadam muvaffaqiyatga olib boradi.",
      "Siz qila olmaysiz deb o'ylaguningizda, yana bir bor urinib ko'ring.",
      "Bugun bajaradigan ishlaringiz orqali ertangi hayotingizni yarating.",
      "Muvaffaqiyat har bir kunda bajarilgan kichik vazifalardan tashkil topadi.",
      "Sizning kuchli tomoningiz - bu qiyinchiliklarni hal etish qobiliyatingiz.",
      "Har bir yangi kun yangi imkoniyatlarni olib keladi.",
      "Cyberpunk dunyosida siz - o'z hayotingizning hukmdori!",
      "Neon nurida kelajakni yaratish mumkin.",
      "Har bir bit - sizning rivojlanishingizning bir qismi.",
      "Virtual dunyoda haqiqiy yutuqlar qo'lga kiritiladi.",
      "Raqamli dunyoda siz cheksiz imkoniyatlarga egasiz.",
      "Bugun bajariladigan vazifalar ertangi muvaffaqiyatingizni belgilaydi.",
      "Har bir XP nuqtasi sizning rivojlanishingizning isbotidir."
    ];
    
    this.achievementList = [
      { id: 1, name: "Birinchi Qadam", description: "Birinchi vazifangizni bajaring", xp: 50, icon: "fas fa-running", unlocked: false },
      { id: 2, name: "Faol Foydalanuvchi", description: "100 XP yig'ing", xp: 100, icon: "fas fa-bolt", unlocked: false },
      { id: 3, name: "Muvaffaqiyat Yo'li", description: "500 XP yig'ing", xp: 500, icon: "fas fa-rocket", unlocked: false },
      { id: 4, name: "Chempion", description: "1000 XP yig'ing", xp: 1000, icon: "fas fa-crown", unlocked: false },
      { id: 5, name: "Ketma-ket 7 kun", description: "7 kun ketma-ket vazifalarni bajaring", xp: 200, icon: "fas fa-fire", unlocked: false },
      { id: 6, name: "Mukammallikka Intiluvchi", description: "30 kun ketma-ket vazifalarni bajaring", xp: 500, icon: "fas fa-star", unlocked: false },
      { id: 7, name: "Kiber Haj", description: "10 ta vazifani bir kunda bajaring", xp: 300, icon: "fas fa-robot", unlocked: false },
      { id: 8, name: "Virtual Realist", description: "100 ta vazifani bajaring", xp: 1000, icon: "fas fa-vr-cardboard", unlocked: false }
    ];
    
    this.categoryXpValues = {
      work: 15,
      study: 20,
      sport: 25,
      personal: 10,
      other: 5
    };
    
    this.audioContext = null;
    this.init();
  }
  
  init() {
    this.loadFromLocalStorage();
    this.setupEventListeners();
    this.render();
    this.showDailyQuote();
    this.checkAchievements();
    this.updateDashboardStats();
    this.updateXpDisplay();
    this.checkStreak();
    this.initAudio();
    // Apply settings immediately after loading
    this.applySettings();
    
    // Attach task button listeners after initial render
    setTimeout(() => {
      this.attachTaskButtonListeners();
    }, 100);
  }
  
  initAudio() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.log("Audio context not supported");
    }
  }
  
  playSound(frequency, type = 'square', duration = 0.1, volume = 0.1) {
    if (!this.settings.soundEffects || !this.audioContext) return;
    
    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gainNode.gain.value = volume;
      
      oscillator.start();
      
      // Fade out quickly
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
      
      // Stop after short time
      setTimeout(() => {
        oscillator.stop();
      }, duration * 1000);
    } catch (e) {
      // Audio context not supported or user interaction required
    }
  }
  
  loadFromLocalStorage() {
    const savedTasks = localStorage.getItem("lifeXpTasks");
    const savedProfile = localStorage.getItem("lifeXpProfile");
    const savedSettings = localStorage.getItem("lifeXpSettings");
    const savedAchievements = localStorage.getItem("lifeXpAchievements");
    
    if (savedTasks) {
      this.tasks = JSON.parse(savedTasks);
    }
    
    if (savedProfile) {
      this.userProfile = { ...this.userProfile, ...JSON.parse(savedProfile) };
    }
    
    if (savedSettings) {
      this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
    }
    
    if (savedAchievements) {
      this.achievements = JSON.parse(savedAchievements);
    } else {
      // Initialize achievements if not found
      this.achievements = this.achievementList.map(ach => ({
        ...ach,
        unlocked: false,
        unlockedDate: null
      }));
    }
  }
  
  saveToLocalStorage() {
    localStorage.setItem("lifeXpTasks", JSON.stringify(this.tasks));
    localStorage.setItem("lifeXpProfile", JSON.stringify(this.userProfile));
    localStorage.setItem("lifeXpSettings", JSON.stringify(this.settings));
    localStorage.setItem("lifeXpAchievements", JSON.stringify(this.achievements));
  }
  
  setupEventListeners() {
    // Navigation
    document.querySelectorAll(".nav-link").forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        this.playSound(300, 'square', 0.1, 0.1);
        const view = e.target.getAttribute("data-view") || e.target.closest(".nav-link").getAttribute("data-view");
        this.switchView(view);
      });
    });
    
    // Homepage elements
    const getStartedBtn = document.getElementById("get-started-btn");
    if (getStartedBtn) {
      getStartedBtn.addEventListener("click", () => {
        this.playSound(500, 'square', 0.1, 0.1);
        this.switchView("tasks");
      });
    }
    
    const refreshQuoteBtn = document.getElementById("refresh-quote");
    if (refreshQuoteBtn) {
      refreshQuoteBtn.addEventListener("click", () => {
        this.playSound(400, 'square', 0.1, 0.1);
        this.showHomepageQuote();
      });
    }
    
    // Avatar upload
    const uploadAvatarBtn = document.getElementById("upload-avatar-btn");
    const avatarUpload = document.getElementById("avatar-upload");
    const removeAvatarBtn = document.getElementById("remove-avatar-btn");
    
    if (uploadAvatarBtn && avatarUpload) {
      uploadAvatarBtn.addEventListener("click", () => {
        avatarUpload.click();
      });
      
      avatarUpload.addEventListener("change", (e) => {
        this.handleAvatarUpload(e);
      });
    }
    
    if (removeAvatarBtn) {
      removeAvatarBtn.addEventListener("click", () => {
        this.removeAvatar();
      });
    }
    
    // Task management
    const addTaskBtn = document.getElementById("add-task-btn");
    if (addTaskBtn) {
      addTaskBtn.addEventListener("click", () => {
        this.playSound(400, 'square', 0.1, 0.1);
        this.openAddTaskModal();
      });
    }
    
    const openAddTaskModalBtn = document.getElementById("open-add-task-modal");
    if (openAddTaskModalBtn) {
      openAddTaskModalBtn.addEventListener("click", () => {
        this.playSound(400, 'square', 0.1, 0.1);
        this.openAddTaskModal();
      });
    }
    
    const addTaskForm = document.getElementById("add-task-form");
    if (addTaskForm) {
      addTaskForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.playSound(500, 'square', 0.1, 0.1);
        this.addTask();
      });
    }
    
    const editTaskForm = document.getElementById("edit-task-form");
    if (editTaskForm) {
      editTaskForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.playSound(500, 'square', 0.1, 0.1);
        this.updateTask();
      });
    }
    
    const closeModalButtons = document.querySelectorAll(".close-modal");
    closeModalButtons.forEach(button => {
      button.addEventListener("click", () => {
        this.playSound(300, 'square', 0.1, 0.1);
        this.closeModals();
      });
    });
    
    const modals = document.querySelectorAll(".modal");
    modals.forEach(modal => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          this.playSound(300, 'square', 0.1, 0.1);
          this.closeModals();
        }
      });
    });
    
    const cancelAddTaskBtn = document.getElementById("cancel-add-task");
    if (cancelAddTaskBtn) {
      cancelAddTaskBtn.addEventListener("click", () => {
        this.playSound(200, 'square', 0.1, 0.1);
        this.closeModals();
      });
    }
    
    const cancelEditTaskBtn = document.getElementById("cancel-edit-task");
    if (cancelEditTaskBtn) {
      cancelEditTaskBtn.addEventListener("click", () => {
        this.playSound(200, 'square', 0.1, 0.1);
        this.closeModals();
      });
    }
    
    // Filters
    const categoryFilter = document.getElementById("category-filter");
    if (categoryFilter) {
      categoryFilter.addEventListener("change", () => {
        this.playSound(300, 'square', 0.1, 0.1);
        this.renderTasks();
      });
    }
    
    const statusFilter = document.getElementById("status-filter");
    if (statusFilter) {
      statusFilter.addEventListener("change", () => {
        this.playSound(300, 'square', 0.1, 0.1);
        this.renderTasks();
      });
    }
    
    const taskSearch = document.getElementById("task-search");
    if (taskSearch) {
      taskSearch.addEventListener("input", () => {
        this.renderTasks();
      });
    }
    
    // Profile
    const saveProfileBtn = document.getElementById("save-profile");
    if (saveProfileBtn) {
      saveProfileBtn.addEventListener("click", () => {
        this.playSound(600, 'square', 0.1, 0.1);
        this.saveProfile();
      });
    }
    
    // Settings - Theme
    const themeOptions = document.querySelectorAll(".theme-option");
    themeOptions.forEach(button => {
      button.addEventListener("click", () => {
        this.playSound(400, 'square', 0.1, 0.1);
        const theme = button.getAttribute("data-theme");
        this.changeTheme(theme);
      });
    });
    
    // Settings - Color
    const colorOptions = document.querySelectorAll(".color-option");
    colorOptions.forEach(button => {
      button.addEventListener("click", () => {
        this.playSound(400, 'square', 0.1, 0.1);
        const color = button.getAttribute("data-color");
        this.changeAccentColor(color);
      });
    });
    
    // Settings - Font Size
    const fontOptions = document.querySelectorAll(".font-option");
    fontOptions.forEach(button => {
      button.addEventListener("click", () => {
        this.playSound(400, 'square', 0.1, 0.1);
        const size = button.getAttribute("data-size");
        this.changeFontSize(size);
      });
    });
    
    // Settings - Layout
    const layoutOptions = document.querySelectorAll(".layout-option");
    layoutOptions.forEach(button => {
      button.addEventListener("click", () => {
        this.playSound(400, 'square', 0.1, 0.1);
        const layout = button.getAttribute("data-layout");
        this.changeLayout(layout);
      });
    });
    
    // Settings - Notifications
    const reminderNotifications = document.getElementById("reminder-notifications");
    if (reminderNotifications) {
      reminderNotifications.addEventListener("change", (e) => {
        this.settings.reminderNotifications = e.target.checked;
        this.saveToLocalStorage();
        this.playSound(e.target.checked ? 500 : 200, 'square', 0.1, 0.1);
      });
    }
    
    const quoteNotifications = document.getElementById("quote-notifications");
    if (quoteNotifications) {
      quoteNotifications.addEventListener("change", (e) => {
        this.settings.quoteNotifications = e.target.checked;
        this.saveToLocalStorage();
        this.playSound(e.target.checked ? 500 : 200, 'square', 0.1, 0.1);
      });
    }
    
    const soundEffects = document.getElementById("sound-effects");
    if (soundEffects) {
      soundEffects.addEventListener("change", (e) => {
        this.settings.soundEffects = e.target.checked;
        this.saveToLocalStorage();
        this.playSound(e.target.checked ? 500 : 200, 'square', 0.1, 0.1);
      });
    }
    
    const animations = document.getElementById("animations");
    if (animations) {
      animations.addEventListener("change", (e) => {
        this.settings.animations = e.target.checked;
        this.saveToLocalStorage();
        this.playSound(e.target.checked ? 500 : 200, 'square', 0.1, 0.1);
        
        // Apply animation settings
        if (e.target.checked) {
          document.body.classList.remove('no-animations');
        } else {
          document.body.classList.add('no-animations');
        }
      });
    }
    
    // Settings - Additional options
    const autoSave = document.getElementById("auto-save");
    if (autoSave) {
      autoSave.addEventListener("change", (e) => {
        this.settings.autoSave = e.target.checked;
        this.saveToLocalStorage();
        this.playSound(e.target.checked ? 500 : 200, 'square', 0.1, 0.1);
      });
    }
    
    const dailyStats = document.getElementById("daily-stats");
    if (dailyStats) {
      dailyStats.addEventListener("change", (e) => {
        this.settings.dailyStats = e.target.checked;
        this.saveToLocalStorage();
        this.playSound(e.target.checked ? 500 : 200, 'square', 0.1, 0.1);
      });
    }
    
    const achievementNotifications = document.getElementById("achievement-notifications");
    if (achievementNotifications) {
      achievementNotifications.addEventListener("change", (e) => {
        this.settings.achievementNotifications = e.target.checked;
        this.saveToLocalStorage();
        this.playSound(e.target.checked ? 500 : 200, 'square', 0.1, 0.1);
      });
    }
    
    // Settings - Data management
    const exportDataBtn = document.getElementById("export-data");
    if (exportDataBtn) {
      exportDataBtn.addEventListener("click", () => {
        this.exportData();
      });
    }
    
    const importDataBtn = document.getElementById("import-data");
    if (importDataBtn) {
      importDataBtn.addEventListener("click", () => {
        document.getElementById("import-file").click();
      });
    }
    
    const importFile = document.getElementById("import-file");
    if (importFile) {
      importFile.addEventListener("change", (e) => {
        this.importData(e);
      });
    }
    
    const resetDataBtn = document.getElementById("reset-data");
    if (resetDataBtn) {
      resetDataBtn.addEventListener("click", () => {
        this.resetData();
      });
    }
  }
  
  switchView(view) {
    // Hide all views
    document.querySelectorAll(".view").forEach(v => {
      v.classList.remove("active");
    });
    
    // Show selected view
    document.getElementById(`${view}-view`).classList.add("active");
    this.currentView = view;
    
    // Update active nav link
    document.querySelectorAll(".nav-link").forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("data-view") === view) {
        link.classList.add("active");
      }
    });
    
    // Render content for the view
    switch(view) {
      case "dashboard":
        this.renderHomepage();
        break;
      case "tasks":
        this.renderTasks();
        break;
      case "stats":
        this.renderStats();
        break;
      case "achievements":
        this.renderAchievements();
        break;
      case "profile":
        this.renderProfile();
        break;
      case "settings":
        this.renderSettings();
        break;
    }
  }
  
  renderHomepage() {
    // Update XP visualization
    const xpValue = document.querySelector('.xp-value');
    const levelValue = document.querySelector('.level-value');
    
    if (xpValue && levelValue) {
      xpValue.textContent = this.userProfile.totalXp;
      levelValue.textContent = this.userProfile.level;
    }
    
    // Show random quote
    this.showHomepageQuote();
  }
  
  showHomepageQuote() {
    const quoteElement = document.getElementById("homepage-quote");
    if (quoteElement) {
      const randomIndex = Math.floor(Math.random() * this.motivationalQuotes.length);
      quoteElement.textContent = this.motivationalQuotes[randomIndex];
    }
  }
  
  // Task Management
  openAddTaskModal() {
    document.getElementById("add-task-modal").classList.add("active");
    document.getElementById("task-title").focus();
  }
  
  closeModals() {
    document.querySelectorAll(".modal").forEach(modal => {
      modal.classList.remove("active");
    });
  }
  
  addTask() {
    const title = document.getElementById("task-title").value;
    const category = document.getElementById("task-category").value;
    const deadline = document.getElementById("task-deadline").value;
    const xp = parseInt(document.getElementById("task-xp").value) || this.categoryXpValues[category] || 10;
    
    if (!title || !category) {
      this.showToast("Iltimos, barcha majburiy maydonlarni to'ldiring!");
      this.playSound(200, 'square', 0.2, 0.1);
      return;
    }
    
    const newTask = {
      id: Date.now(),
      title,
      category,
      deadline: deadline || null,
      xp,
      status: "pending",
      createdAt: new Date().toISOString(),
      completedAt: null
    };
    
    this.tasks.push(newTask);
    this.saveToLocalStorage();
    this.renderTasks();
    this.closeModals();
    this.resetAddTaskForm();
    
    this.showToast("Vazifa muvaffaqiyatli qo'shildi!");
    this.playSound(600, 'sine', 0.2, 0.1);
  }
  
  resetAddTaskForm() {
    document.getElementById("add-task-form").reset();
  }
  
  openEditTaskModal(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    document.getElementById("edit-task-id").value = task.id;
    document.getElementById("edit-task-title").value = task.title;
    document.getElementById("edit-task-category").value = task.category;
    document.getElementById("edit-task-deadline").value = task.deadline || "";
    document.getElementById("edit-task-xp").value = task.xp;
    
    document.getElementById("edit-task-modal").classList.add("active");
  }
  
  updateTask() {
    const taskId = parseInt(document.getElementById("edit-task-id").value);
    const title = document.getElementById("edit-task-title").value;
    const category = document.getElementById("edit-task-category").value;
    const deadline = document.getElementById("edit-task-deadline").value;
    const xp = parseInt(document.getElementById("edit-task-xp").value) || this.categoryXpValues[category] || 10;
    
    if (!title || !category) {
      this.showToast("Iltimos, barcha majburiy maydonlarni to'ldiring!");
      this.playSound(200, 'square', 0.2, 0.1);
      return;
    }
    
    const taskIndex = this.tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
      this.tasks[taskIndex] = {
        ...this.tasks[taskIndex],
        title,
        category,
        deadline: deadline || null,
        xp
      };
      
      this.saveToLocalStorage();
      this.renderTasks();
      this.closeModals();
      this.showToast("Vazifa muvaffaqiyatli yangilandi!");
      this.playSound(600, 'sine', 0.2, 0.1);
    }
  }
  
  deleteTask(taskId) {
    if (confirm("Haqiqatan ham bu vazifani o'chirmoqchimisiz?")) {
      this.tasks = this.tasks.filter(t => t.id !== taskId);
      this.saveToLocalStorage();
      this.renderTasks();
      this.showToast("Vazifa o'chirildi!");
      this.playSound(200, 'square', 0.2, 0.1);
    }
  }
  
  completeTask(taskId) {
    const taskIndex = this.tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1 && this.tasks[taskIndex].status !== "completed") {
      this.tasks[taskIndex].status = "completed";
      this.tasks[taskIndex].completedAt = new Date().toISOString();
      
      // Add XP
      const xp = this.tasks[taskIndex].xp;
      this.userProfile.totalXp += xp;
      
      // Check for level up
      const oldLevel = this.userProfile.level;
      this.userProfile.level = this.calculateLevel(this.userProfile.totalXp);
      
      // Update last active date
      this.userProfile.lastActiveDate = new Date().toISOString().split('T')[0];
      
      this.saveToLocalStorage();
      this.renderTasks();
      this.updateXpDisplay();
      this.updateDashboardStats();
      this.checkAchievements();
      this.checkStreak();
      
      if (this.userProfile.level > oldLevel) {
        this.levelUpAnimation();
        this.playSound(800, 'sine', 0.5, 0.2);
      } else {
        this.playSound(700, 'sine', 0.2, 0.1);
      }
      
      this.showToast(`Tabriklaymiz! ${xp} XP yig'dingiz!`);
    }
  }
  
  cancelTask(taskId) {
    const taskIndex = this.tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
      this.tasks[taskIndex].status = "cancelled";
      this.tasks[taskIndex].completedAt = new Date().toISOString();
      
      this.saveToLocalStorage();
      this.renderTasks();
      this.updateDashboardStats();
      this.showToast("Vazifa bekor qilindi!");
      this.playSound(200, 'square', 0.2, 0.1);
    }
  }
  
  renderTasks() {
    const container = document.getElementById("tasks-container");
    if (!container) return;
    
    const categoryFilter = document.getElementById("category-filter");
    const statusFilter = document.getElementById("status-filter");
    const taskSearch = document.getElementById("task-search");
    
    let categoryFilterValue = "all";
    let statusFilterValue = "all";
    let searchQuery = "";
    
    if (categoryFilter) categoryFilterValue = categoryFilter.value;
    if (statusFilter) statusFilterValue = statusFilter.value;
    if (taskSearch) searchQuery = taskSearch.value.toLowerCase();
    
    let filteredTasks = this.tasks;
    
    // Apply filters
    if (categoryFilterValue !== "all") {
      filteredTasks = filteredTasks.filter(task => task.category === categoryFilterValue);
    }
    
    if (statusFilterValue !== "all") {
      filteredTasks = filteredTasks.filter(task => task.status === statusFilterValue);
    }
    
    if (searchQuery) {
      filteredTasks = filteredTasks.filter(task => 
        task.title.toLowerCase().includes(searchQuery)
      );
    }
    
    // Sort tasks: pending first, then by creation date
    filteredTasks.sort((a, b) => {
      if (a.status === "pending" && b.status !== "pending") return -1;
      if (a.status !== "pending" && b.status === "pending") return 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    if (filteredTasks.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-tasks"></i>
          <h3>Hozircha vazifalar yo'q</h3>
          <p>Vazifalarni filtrlab ko'ring yoki yangi vazifa qo'shing</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = filteredTasks.map(task => `
      <div class="task-card ${task.status}" data-task-id="${task.id}">
        <div class="task-info">
          <div class="task-title">${task.title}</div>
          <div class="task-meta">
            <span class="task-category">${this.getCategoryName(task.category)}</span>
            ${task.deadline ? `<span class="task-deadline"><i class="far fa-calendar"></i> ${this.formatDate(task.deadline)}</span>` : ''}
            <span class="task-xp"><i class="fas fa-star"></i> ${task.xp} XP</span>
          </div>
        </div>
        <div class="task-actions">
          ${task.status === "pending" ? `
            <button class="btn success complete-task-btn" data-task-id="${task.id}">
              <i class="fas fa-check"></i> Bajarildi
            </button>
            <button class="btn warning cancel-task-btn" data-task-id="${task.id}">
              <i class="fas fa-times"></i> Bekor qilish
            </button>
          ` : `
            <span class="task-status ${task.status}">
              ${task.status === "completed" ? "Bajarildi" : "Bekor qilindi"}
            </span>
          `}
          <button class="btn secondary edit-task-btn" data-task-id="${task.id}">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn danger delete-task-btn" data-task-id="${task.id}">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    `).join("");
    
    // Add event listeners to the newly created buttons
    this.attachTaskButtonListeners();
  }
  
  attachTaskButtonListeners() {
    // Complete task buttons
    document.querySelectorAll(".complete-task-btn").forEach(button => {
      button.addEventListener("click", (e) => {
        const taskId = parseInt(button.getAttribute("data-task-id"));
        this.playSound(700, 'sine', 0.2, 0.1);
        this.completeTask(taskId);
      });
    });
    
    // Cancel task buttons
    document.querySelectorAll(".cancel-task-btn").forEach(button => {
      button.addEventListener("click", (e) => {
        const taskId = parseInt(button.getAttribute("data-task-id"));
        this.playSound(200, 'square', 0.2, 0.1);
        this.cancelTask(taskId);
      });
    });
    
    // Edit task buttons
    document.querySelectorAll(".edit-task-btn").forEach(button => {
      button.addEventListener("click", (e) => {
        const taskId = parseInt(button.getAttribute("data-task-id"));
        this.playSound(400, 'square', 0.1, 0.1);
        this.openEditTaskModal(taskId);
      });
    });
    
    // Delete task buttons
    document.querySelectorAll(".delete-task-btn").forEach(button => {
      button.addEventListener("click", (e) => {
        const taskId = parseInt(button.getAttribute("data-task-id"));
        this.playSound(200, 'square', 0.2, 0.1);
        this.deleteTask(taskId);
      });
    });
  }

  getCategoryName(category) {
    const names = {
      work: "Ish",
      study: "O'qish",
      sport: "Sport",
      personal: "Shaxsiy",
      other: "Boshqa"
    };
    return names[category] || category;
  }
  
  formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('uz-UZ', options);
  }
  
  // XP and Level System
  calculateLevel(xp) {
    // Simple level calculation: level = sqrt(xp / 10) + 1
    return Math.floor(Math.sqrt(xp / 10)) + 1;
  }
  
  calculateXpForNextLevel(level) {
    // XP needed for next level: 10 * (level - 1)^2
    return 10 * Math.pow(level, 2);
  }
  
  calculateCurrentLevelProgress() {
    const currentLevel = this.userProfile.level;
    const xpForCurrentLevel = this.calculateXpForNextLevel(currentLevel - 1);
    const xpForNextLevel = this.calculateXpForNextLevel(currentLevel);
    const currentXp = this.userProfile.totalXp;
    
    const progress = ((currentXp - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel)) * 100;
    return Math.min(Math.max(progress, 0), 100);
  }
  
  updateXpDisplay() {
    document.getElementById("total-xp").textContent = `Umumiy XP: ${this.userProfile.totalXp}`;
    document.getElementById("current-level").textContent = `Daraja: ${this.userProfile.level}`;
    
    const progress = this.calculateCurrentLevelProgress();
    document.getElementById("level-progress").style.width = `${progress}%`;
    
    document.getElementById("current-xp").textContent = this.userProfile.totalXp;
    document.getElementById("next-level-xp").textContent = this.calculateXpForNextLevel(this.userProfile.level);
    
    // Update homepage XP visualization
    const xpValue = document.querySelector('.xp-value');
    const levelValue = document.querySelector('.level-value');
    
    if (xpValue && levelValue) {
      xpValue.textContent = this.userProfile.totalXp;
      levelValue.textContent = this.userProfile.level;
    }
  }
  
  levelUpAnimation() {
    // Simple level up animation
    const levelElement = document.getElementById("current-level");
    levelElement.style.transform = "scale(1.2)";
    levelElement.style.color = "#00ff99";
    levelElement.style.textShadow = "0 0 10px #00ff99, 0 0 20px #00ff99";
    
    setTimeout(() => {
      levelElement.style.transform = "scale(1)";
      levelElement.style.color = "";
      levelElement.style.textShadow = "";
    }, 1000);
    
    this.showToast(`Tabriklaymiz! ${this.userProfile.level} darajaga ko'tarildingiz!`, "success");
  }
  
  // Achievements
  checkAchievements() {
    let newAchievementUnlocked = false;
    
    // Check XP-based achievements
    this.achievements.forEach(achievement => {
      if (!achievement.unlocked) {
        switch(achievement.id) {
          case 1: // First task
            if (this.tasks.filter(t => t.status === "completed").length > 0 && !achievement.unlocked) {
              this.unlockAchievement(achievement);
              newAchievementUnlocked = true;
            }
            break;
          case 2: // 100 XP
            if (this.userProfile.totalXp >= 100 && !achievement.unlocked) {
              this.unlockAchievement(achievement);
              newAchievementUnlocked = true;
            }
            break;
          case 3: // 500 XP
            if (this.userProfile.totalXp >= 500 && !achievement.unlocked) {
              this.unlockAchievement(achievement);
              newAchievementUnlocked = true;
            }
            break;
          case 4: // 1000 XP
            if (this.userProfile.totalXp >= 1000 && !achievement.unlocked) {
              this.unlockAchievement(achievement);
              newAchievementUnlocked = true;
            }
            break;
          case 5: // 7 day streak
            if (this.userProfile.streak >= 7 && !achievement.unlocked) {
              this.unlockAchievement(achievement);
              newAchievementUnlocked = true;
            }
            break;
          case 6: // 30 day streak
            if (this.userProfile.streak >= 30 && !achievement.unlocked) {
              this.unlockAchievement(achievement);
              newAchievementUnlocked = true;
            }
            break;
          case 7: // 10 tasks in one day
            const today = new Date().toISOString().split('T')[0];
            const todayTasks = this.tasks.filter(t => 
              t.status === "completed" && 
              t.completedAt && 
              t.completedAt.split('T')[0] === today
            ).length;
            
            if (todayTasks >= 10 && !achievement.unlocked) {
              this.unlockAchievement(achievement);
              newAchievementUnlocked = true;
            }
            break;
          case 8: // 100 tasks total
            const completedTasks = this.tasks.filter(t => t.status === "completed").length;
            if (completedTasks >= 100 && !achievement.unlocked) {
              this.unlockAchievement(achievement);
              newAchievementUnlocked = true;
            }
            break;
        }
      }
    });
    
    if (newAchievementUnlocked) {
      this.saveToLocalStorage();
      if (this.currentView === "achievements") {
        this.renderAchievements();
      }
    }
  }
  
  unlockAchievement(achievement) {
    const achievementIndex = this.achievements.findIndex(a => a.id === achievement.id);
    if (achievementIndex !== -1) {
      this.achievements[achievementIndex].unlocked = true;
      this.achievements[achievementIndex].unlockedDate = new Date().toISOString();
      
      this.showToast(`🎉 Siz '${achievement.name}' yutug'ini oldingiz!`, "achievement");
      this.playSound(900, 'sine', 0.5, 0.2);
      
      // Add visual effect for achievement unlock
      if (this.settings.animations) {
        const achievementElement = document.querySelector('.achievement-card:not(.locked)');
        if (achievementElement) {
          achievementElement.style.animation = 'glitch 0.3s ease';
          setTimeout(() => {
            achievementElement.style.animation = '';
          }, 300);
        }
      }
    }
  }
  
  renderAchievements() {
    const container = document.getElementById("achievements-container");
    
    if (this.achievements.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-trophy"></i>
          <h3>Hozircha yutuqlar yo'q</h3>
          <p>Vazifalarni bajaring va yutuqlarga erishing</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = this.achievements.map(achievement => `
      <div class="achievement-card ${achievement.unlocked ? '' : 'locked'}">
        <div class="achievement-icon">
          <i class="${achievement.icon}"></i>
        </div>
        <div class="achievement-title">${achievement.name}</div>
        <div class="achievement-desc">${achievement.description}</div>
        <div class="achievement-xp">${achievement.xp} XP</div>
        ${achievement.unlocked ? 
          `<div class="achievement-date">Qo'lga kiritilgan: ${this.formatDate(achievement.unlockedDate)}</div>` : 
          `<div class="achievement-locked">Hali o'tilmagan</div>`
        }
      </div>
    `).join("");
  }
  
  // Statistics
  renderStats() {
    // Update overview stats
    const totalTasks = this.tasks.length;
    const completedTasks = this.tasks.filter(t => t.status === "completed").length;
    const successRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    document.getElementById("total-xp-stat").textContent = this.userProfile.totalXp;
    document.getElementById("total-tasks-stat").textContent = totalTasks;
    document.getElementById("completed-tasks-stat").textContent = completedTasks;
    document.getElementById("success-rate-stat").textContent = `${successRate}%`;
    
    // Render charts
    this.renderCategoryChart();
    this.renderMonthlyChart();
  }
  
  renderCategoryChart() {
    const ctx = document.getElementById('categories-chart').getContext('2d');
    
    // Count tasks by category
    const categoryCounts = {};
    this.tasks.forEach(task => {
      if (task.status === "completed") {
        categoryCounts[task.category] = (categoryCounts[task.category] || 0) + 1;
      }
    });
    
    // Prepare data for chart
    const categories = Object.keys(categoryCounts);
    const counts = Object.values(categoryCounts);
    const labels = categories.map(cat => this.getCategoryName(cat));
    
    // Destroy existing chart if it exists
    if (this.categoryChart) {
      this.categoryChart.destroy();
    }
    
    // Create new chart
    this.categoryChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: counts,
          backgroundColor: [
            '#00f0ff',
            '#00ff99',
            '#ff00ff',
            '#ff9900',
            '#ff3366'
          ],
          borderWidth: 0,
          borderColor: '#12122a'
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#e0e0ff',
              font: {
                family: "'Orbitron', 'Roboto Mono', monospace"
              }
            }
          }
        },
        animation: {
          animateRotate: true,
          animateScale: true
        }
      }
    });
  }
  
  renderMonthlyChart() {
    const ctx = document.getElementById('monthly-chart').getContext('2d');
    
    // Get tasks for the last 30 days
    const today = new Date();
    const dates = [];
    const taskCounts = [];
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      dates.push(dateString);
      taskCounts.push(0);
    }
    
    // Count completed tasks per day
    this.tasks.forEach(task => {
      if (task.status === "completed" && task.completedAt) {
        const taskDate = task.completedAt.split('T')[0];
        const index = dates.indexOf(taskDate);
        if (index !== -1) {
          taskCounts[index]++;
        }
      }
    });
    
    // Format dates for display
    const formattedDates = dates.map(date => {
      const d = new Date(date);
      return d.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' });
    });
    
    // Destroy existing chart if it exists
    if (this.monthlyChart) {
      this.monthlyChart.destroy();
    }
    
    // Create new chart
    this.monthlyChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: formattedDates,
        datasets: [{
          label: 'Bajarilgan vazifalar',
          data: taskCounts,
          backgroundColor: '#00f0ff',
          borderColor: '#00ccff',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0,
              color: '#a0a0c0'
            },
            grid: {
              color: 'rgba(48, 48, 96, 0.5)'
            }
          },
          x: {
            ticks: {
              color: '#a0a0c0'
            },
            grid: {
              color: 'rgba(48, 48, 96, 0.5)'
            }
          }
        },
        plugins: {
          legend: {
            labels: {
              color: '#e0e0ff',
              font: {
                family: "'Orbitron', 'Roboto Mono', monospace"
              }
            }
          }
        }
      }
    });
  }
  
  // Profile
  renderProfile() {
    document.getElementById("profile-name").value = this.userProfile.name;
    document.getElementById("profile-level").textContent = this.userProfile.level;
    document.getElementById("profile-total-xp").textContent = this.userProfile.totalXp;
    
    // Handle avatar display
    const avatarImg = document.getElementById("profile-avatar");
    const avatarPlaceholder = document.getElementById("avatar-placeholder");
    const removeAvatarBtn = document.getElementById("remove-avatar-btn");
    
    if (this.userProfile.avatar) {
      avatarImg.src = this.userProfile.avatar;
      avatarImg.style.display = "block";
      avatarPlaceholder.style.display = "none";
      if (removeAvatarBtn) removeAvatarBtn.style.display = "block";
    } else {
      avatarImg.style.display = "none";
      avatarPlaceholder.style.display = "flex";
      if (removeAvatarBtn) removeAvatarBtn.style.display = "none";
    }
    
    // Render earned achievements
    const earnedAchievements = this.achievements.filter(a => a.unlocked);
    const container = document.getElementById("profile-achievements");
    
    if (earnedAchievements.length === 0) {
      container.innerHTML = "<p>Hozircha yutuqlar yo'q</p>";
      return;
    }
    
    container.innerHTML = earnedAchievements.map(achievement => `
      <div class="achievement-mini">
        <i class="${achievement.icon}"></i>
        <div>
          <div class="achievement-title">${achievement.name}</div>
          <div class="achievement-date">${this.formatDate(achievement.unlockedDate)}</div>
        </div>
      </div>
    `).join("");
  }
  
  saveProfile() {
    const name = document.getElementById("profile-name").value.trim();
    if (name) {
      this.userProfile.name = name;
      this.saveToLocalStorage();
      document.getElementById("user-name-display").textContent = name;
      this.showToast("Profil yangilandi!");
      this.playSound(600, 'sine', 0.2, 0.1);
    }
  }
  
  handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check if file is an image
    if (!file.type.match('image.*')) {
      this.showToast("Iltimos, faqat rasm fayllarini yuklang!", "error");
      this.playSound(200, 'square', 0.2, 0.1);
      return;
    }
    
    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      this.showToast("Rasm hajmi 2MB dan oshmasligi kerak!", "error");
      this.playSound(200, 'square', 0.2, 0.1);
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      this.userProfile.avatar = e.target.result;
      this.saveToLocalStorage();
      this.renderProfile();
      this.showToast("Profil rasmi muvaffaqiyatli yuklandi!");
      this.playSound(600, 'sine', 0.2, 0.1);
    };
    reader.readAsDataURL(file);
  }
  
  removeAvatar() {
    this.userProfile.avatar = null;
    this.saveToLocalStorage();
    this.renderProfile();
    this.showToast("Profil rasmi o'chirildi!");
    this.playSound(200, 'square', 0.2, 0.1);
  }
  
  // Settings
  renderSettings() {
    // Set active theme
    document.querySelectorAll(".theme-option").forEach(button => {
      button.classList.remove("active");
      if (button.getAttribute("data-theme") === this.settings.theme) {
        button.classList.add("active");
      }
    });
    
    // Set active color
    document.querySelectorAll(".color-option").forEach(button => {
      button.classList.remove("active");
      if (button.getAttribute("data-color") === this.settings.accentColor) {
        button.classList.add("active");
      }
    });
    
    // Set active font size
    document.querySelectorAll(".font-option").forEach(button => {
      button.classList.remove("active");
      if (button.getAttribute("data-size") === this.settings.fontSize) {
        button.classList.add("active");
      }
    });
    
    // Set active layout
    document.querySelectorAll(".layout-option").forEach(button => {
      button.classList.remove("active");
      if (button.getAttribute("data-layout") === this.settings.layout) {
        button.classList.add("active");
      }
    });
    
    // Set notification toggles
    const reminderNotifications = document.getElementById("reminder-notifications");
    const quoteNotifications = document.getElementById("quote-notifications");
    const soundEffects = document.getElementById("sound-effects");
    const animations = document.getElementById("animations");
    const autoSave = document.getElementById("auto-save");
    const dailyStats = document.getElementById("daily-stats");
    const achievementNotifications = document.getElementById("achievement-notifications");
    
    if (reminderNotifications) reminderNotifications.checked = this.settings.reminderNotifications || false;
    if (quoteNotifications) quoteNotifications.checked = this.settings.quoteNotifications !== false; // Default true
    if (soundEffects) soundEffects.checked = this.settings.soundEffects !== false; // Default true
    if (animations) animations.checked = this.settings.animations !== false; // Default true
    if (autoSave) autoSave.checked = this.settings.autoSave !== false; // Default true
    if (dailyStats) dailyStats.checked = this.settings.dailyStats !== false; // Default true
    if (achievementNotifications) achievementNotifications.checked = this.settings.achievementNotifications !== false; // Default true
    
    // Apply settings
    this.applySettings();
  }
  
  changeTheme(theme) {
    this.settings.theme = theme;
    this.saveToLocalStorage();
    this.applySettings();
    
    // Update UI to show active theme
    document.querySelectorAll(".theme-option").forEach(button => {
      button.classList.toggle("active", button.getAttribute("data-theme") === theme);
    });
    
    this.showToast(`Mavzu ${theme === 'dark' ? 'Qorong\'i' : 'Yorqin'} ga o'zgartirildi`);
    if (this.settings.soundEffects) {
      this.playSound(500, 'sine', 0.2, 0.1);
    }
  }
  
  changeAccentColor(color) {
    this.settings.accentColor = color;
    this.saveToLocalStorage();
    this.applySettings();
    
    // Update UI to show active color
    document.querySelectorAll(".color-option").forEach(button => {
      button.classList.toggle("active", button.getAttribute("data-color") === color);
    });
    
    this.showToast(`Urg'oq rang ${color} ga o'zgartirildi`);
    if (this.settings.soundEffects) {
      this.playSound(500, 'sine', 0.2, 0.1);
    }
  }
  
  changeFontSize(size) {
    this.settings.fontSize = size;
    this.saveToLocalStorage();
    this.applySettings();
    
    // Update UI to show active font size
    document.querySelectorAll(".font-option").forEach(button => {
      button.classList.toggle("active", button.getAttribute("data-size") === size);
    });
    
    this.showToast(`Shrift o'lchami ${size === 'small' ? 'Kichik' : size === 'large' ? 'Katta' : 'O\'rtacha'} ga o'zgartirildi`);
    if (this.settings.soundEffects) {
      this.playSound(500, 'sine', 0.2, 0.1);
    }
  }
  
  changeLayout(layout) {
    this.settings.layout = layout;
    this.saveToLocalStorage();
    this.applySettings();
    
    // Update UI to show active layout
    document.querySelectorAll(".layout-option").forEach(button => {
      button.classList.toggle("active", button.getAttribute("data-layout") === layout);
    });
    
    this.showToast(`Ko'rinish ${layout === 'compact' ? 'Ixcham' : 'To\'liq'} ga o'zgartirildi`);
    if (this.settings.soundEffects) {
      this.playSound(500, 'sine', 0.2, 0.1);
    }
  }

  applySettings() {
    // Apply theme
    document.documentElement.setAttribute("data-theme", this.settings.theme);
    
    // Apply accent color
    document.documentElement.setAttribute("data-accent", this.settings.accentColor);
    
    // Apply font size
    document.documentElement.setAttribute("data-font-size", this.settings.fontSize);
    
    // Apply layout
    document.documentElement.setAttribute("data-layout", this.settings.layout);
    
    // Apply animations
    if (this.settings.animations) {
      document.body.classList.remove('no-animations');
    } else {
      document.body.classList.add('no-animations');
    }
    
    // Update CSS variables for theme colors
    const root = document.documentElement;
    if (this.settings.theme === 'light') {
      root.style.setProperty('--bg-primary', '#f0f0ff');
      root.style.setProperty('--bg-secondary', '#ffffff');
      root.style.setProperty('--bg-tertiary', '#e0e0ff');
      root.style.setProperty('--text-primary', '#333366');
      root.style.setProperty('--text-secondary', '#666699');
      root.style.setProperty('--border-color', '#ccccff');
    } else {
      root.style.setProperty('--bg-primary', '#0a0a1a');
      root.style.setProperty('--bg-secondary', '#12122a');
      root.style.setProperty('--bg-tertiary', '#1a1a3a');
      root.style.setProperty('--text-primary', '#e0e0ff');
      root.style.setProperty('--text-secondary', '#a0a0c0');
      root.style.setProperty('--border-color', '#303060');
    }
    
    // Apply accent color variables
    switch(this.settings.accentColor) {
      case 'green':
        root.style.setProperty('--accent-primary', '#00ff99');
        root.style.setProperty('--accent-secondary', '#00cc66');
        break;
      case 'purple':
        root.style.setProperty('--accent-primary', '#ff00ff');
        root.style.setProperty('--accent-secondary', '#cc00cc');
        break;
      case 'orange':
        root.style.setProperty('--accent-primary', '#ff9900');
        root.style.setProperty('--accent-secondary', '#cc7a00');
        break;
      default: // blue
        root.style.setProperty('--accent-primary', '#00f0ff');
        root.style.setProperty('--accent-secondary', '#00c0cc');
    }
  }
  
  // Dashboard
  updateDashboardStats() {
    const today = new Date().toISOString().split('T')[0];
    const completedToday = this.tasks.filter(t => 
      t.status === "completed" && 
      t.completedAt && 
      t.completedAt.split('T')[0] === today
    ).length;
    
    const cancelledToday = this.tasks.filter(t => 
      t.status === "cancelled" && 
      t.completedAt && 
      t.completedAt.split('T')[0] === today
    ).length;
    
    document.getElementById("completed-today").textContent = completedToday;
    document.getElementById("cancelled-today").textContent = cancelledToday;
    document.getElementById("streak-days").textContent = this.userProfile.streak;
    document.getElementById("user-name-display").textContent = this.userProfile.name;
    
    // Update header avatar
    const headerAvatar = document.getElementById("header-avatar");
    const headerAvatarPlaceholder = document.getElementById("header-avatar-placeholder");
    
    if (this.userProfile.avatar) {
      headerAvatar.src = this.userProfile.avatar;
      headerAvatar.style.display = "block";
      headerAvatarPlaceholder.style.display = "none";
    } else {
      headerAvatar.style.display = "none";
      headerAvatarPlaceholder.style.display = "flex";
    }
  }
  
  showDailyQuote() {
    const quoteElement = document.getElementById("daily-quote");
    const randomIndex = Math.floor(Math.random() * this.motivationalQuotes.length);
    quoteElement.textContent = this.motivationalQuotes[randomIndex];
    
    if (this.settings.quoteNotifications) {
      this.showToast("Bugungi motivatsion izoh: " + this.motivationalQuotes[randomIndex]);
    }
  }
  
  checkStreak() {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    // If user was active yesterday or today, maintain or increase streak
    if (this.userProfile.lastActiveDate === yesterday) {
      this.userProfile.streak += 1;
    } else if (this.userProfile.lastActiveDate !== today) {
      // Reset streak if not active yesterday and not today
      this.userProfile.streak = 1;
    }
    // If user was active today, streak remains the same
    
    this.saveToLocalStorage();
  }
  
  // UI Utilities
  showToast(message, type = "info") {
    const toast = document.getElementById("notification-toast");
    const messageElement = document.getElementById("toast-message");
    
    messageElement.textContent = message;
    toast.className = "toast show";
    
    // Set icon based on type
    const iconElement = toast.querySelector("i");
    switch(type) {
      case "success":
        iconElement.className = "fas fa-check-circle";
        iconElement.style.color = "#00ff99";
        break;
      case "achievement":
        iconElement.className = "fas fa-trophy";
        iconElement.style.color = "#ff00ff";
        break;
      default:
        iconElement.className = "fas fa-info-circle";
        iconElement.style.color = "#00f0ff";
    }
    
    setTimeout(() => {
      toast.className = "toast";
    }, 3000);
  }
  
  render() {
    this.renderDashboard();
    this.renderTasks();
    this.renderStats();
    this.renderAchievements();
    this.renderProfile();
    this.renderSettings();
    this.updateDashboardStats();
    this.updateXpDisplay();
  }
  
  // Data management functions
  exportData() {
    const data = {
      tasks: this.tasks,
      achievements: this.achievements,
      profile: this.userProfile,
      settings: this.settings
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `life-xp-backup-${new Date().toISOString().slice(0, 10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    this.showToast("Ma'lumotlar eksport qilindi!");
    this.playSound(600, 'sine', 0.2, 0.1);
  }
  
  importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/json') {
      this.showToast("Iltimos, faqat JSON fayllarini yuklang!", "error");
      this.playSound(200, 'square', 0.2, 0.1);
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        // Confirm import
        if (confirm("Barcha mavjud ma'lumotlaringiz almashtiriladi. Davom etishni xohlaysizmi?")) {
          this.tasks = data.tasks || [];
          this.achievements = data.achievements || this.achievementList.map(ach => ({
            ...ach,
            unlocked: false,
            unlockedDate: null
          }));
          this.userProfile = data.profile || this.userProfile;
          this.settings = data.settings || this.settings;
          
          this.saveToLocalStorage();
          this.render();
          this.showToast("Ma'lumotlar muvaffaqiyatli import qilindi!");
          this.playSound(600, 'sine', 0.2, 0.1);
        }
      } catch (error) {
        this.showToast("Faylni yuklashda xatolik yuz berdi!", "error");
        this.playSound(200, 'square', 0.2, 0.1);
      }
    };
    reader.readAsText(file);
  }
  
  resetData() {
    if (confirm("Barcha ma'lumotlaringiz butunlay o'chiriladi. Davom etishni xohlaysizmi?")) {
      this.tasks = [];
      this.achievements = this.achievementList.map(ach => ({
        ...ach,
        unlocked: false,
        unlockedDate: null
      }));
      this.userProfile = {
        name: "Foydalanuvchi",
        avatar: null,
        level: 1,
        totalXp: 0,
        streak: 0,
        lastActiveDate: null
      };
      this.settings = {
        theme: "dark",
        accentColor: "blue",
        fontSize: "medium",
        layout: "full",
        reminderNotifications: false,
        quoteNotifications: true,
        soundEffects: true,
        animations: true,
        autoSave: true,
        dailyStats: true,
        achievementNotifications: true
      };
      
      this.saveToLocalStorage();
      this.render();
      this.showToast("Barcha ma'lumotlar tozalandi!");
      this.playSound(200, 'square', 0.2, 0.1);
    }
  }
}

// Initialize the app when the DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.app = new LifeXpApp();
});