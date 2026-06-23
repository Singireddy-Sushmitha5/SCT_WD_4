class TaskManager {
  constructor() {
    this.tasks = [];
    this.currentFilter = 'all';
    this.currentCategory = 'all';
    this.currentPriority = 'all';
    this.currentSort = 'date'; // default sort
    this.currentView = 'list';
    this.searchQuery = '';
    this.editingId = null;
    this.categories = ['work', 'personal', 'urgent', 'ideas'];
    this.theme = 'light';
    
    this.init();
  }

  init() {
    this.loadFromStorage();
    this.setupEventListeners();
    this.render();
    this.updateStats();
    this.applyTheme();
    this.updateViewTitle();
  }

  // ===== Storage =====
  loadFromStorage() {
    try {
      const data = localStorage.getItem('taskManager');
      if (data) {
        const parsed = JSON.parse(data);
        this.tasks = parsed.tasks || [];
        this.categories = parsed.categories || ['work', 'personal', 'urgent', 'ideas'];
        this.theme = parsed.theme || 'light';
      }
    } catch (e) {
      console.warn('Failed to load from storage:', e);
      this.loadExampleTasks();
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem('taskManager', JSON.stringify({
        tasks: this.tasks,
        categories: this.categories,
        theme: this.theme
      }));
    } catch (e) {
      console.warn('Failed to save to storage:', e);
    }
  }

  loadExampleTasks() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const nextWeek = new Date(now);
    nextWeek.setDate(now.getDate() + 7);
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    this.tasks = [
      {
        id: this.genId(),
        title: 'Complete project proposal',
        description: 'Draft and finalize the Q4 project proposal',
        category: 'work',
        priority: 'high',
        dateTime: tomorrow.toISOString().slice(0, 16),
        reminder: 30,
        recurring: false,
        completed: false,
        createdAt: now.toISOString()
      },
      {
        id: this.genId(),
        title: 'Review team presentations',
        description: 'Go through the slides and provide feedback',
        category: 'work',
        priority: 'medium',
        dateTime: tomorrow.toISOString().slice(0, 16),
        reminder: 15,
        recurring: false,
        completed: false,
        createdAt: now.toISOString()
      },
      {
        id: this.genId(),
        title: 'Buy groceries',
        description: 'Milk, eggs, bread, vegetables',
        category: 'personal',
        priority: 'low',
        dateTime: now.toISOString().slice(0, 16),
        reminder: 60,
        recurring: true,
        completed: false,
        createdAt: now.toISOString()
      },
      {
        id: this.genId(),
        title: 'Fix login bug',
        description: 'Users unable to login with Google auth',
        category: 'urgent',
        priority: 'high',
        dateTime: yesterday.toISOString().slice(0, 16),
        reminder: 10,
        recurring: false,
        completed: false,
        createdAt: now.toISOString()
      },
      {
        id: this.genId(),
        title: 'Plan team building event',
        description: 'Coordinate with HR for the offsite',
        category: 'ideas',
        priority: 'medium',
        dateTime: nextWeek.toISOString().slice(0, 16),
        reminder: 120,
        recurring: false,
        completed: false,
        createdAt: now.toISOString()
      },
      {
        id: this.genId(),
        title: 'Write meeting notes',
        description: 'Document decisions from the sprint planning',
        category: 'work',
        priority: 'low',
        dateTime: yesterday.toISOString().slice(0, 16),
        reminder: 0,
        recurring: false,
        completed: true,
        createdAt: now.toISOString()
      }
    ];
    this.saveToStorage();
  }

  // ===== Helpers =====
  genId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 8);
  }

  formatDateTime(dateStr) {
    if (!dateStr) return 'No date';
    try {
      const d = new Date(dateStr);
      if (isNaN(d)) return 'Invalid date';
      return d.toLocaleString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (_) { return 'Invalid date'; }
  }

  isOverdue(dateStr) {
    if (!dateStr) return false;
    try {
      return new Date(dateStr) < new Date() && !this.isToday(dateStr);
    } catch (_) { return false; }
  }

  isToday(dateStr) {
    if (!dateStr) return false;
    try {
      const d = new Date(dateStr);
      const now = new Date();
      return d.toDateString() === now.toDateString();
    } catch (_) { return false; }
  }

  getPriorityLabel(priority) {
    const labels = { high: '🔴 High', medium: '🟡 Medium', low: '🟢 Low' };
    return labels[priority] || priority;
  }

  getCategoryLabel(category) {
    const labels = {
      work: '💼 Work',
      personal: '🏠 Personal',
      urgent: '⚡ Urgent',
      ideas: '💡 Ideas',
      other: '📌 Other'
    };
    return labels[category] || category;
  }

  getSortLabel(sort) {
    const labels = {
      date: '📅 Date',
      priority: '⚡ Priority',
      title: '🔤 Title'
    };
    return labels[sort] || sort;
  }

  // ===== CRUD Operations =====
  addTask(taskData) {
    const task = {
      id: this.genId(),
      title: taskData.title.trim(),
      description: taskData.description || '',
      category: taskData.category || 'other',
      priority: taskData.priority || 'medium',
      dateTime: taskData.dateTime || null,
      reminder: parseInt(taskData.reminder) || 0,
      recurring: taskData.recurring || false,
      completed: false,
      createdAt: new Date().toISOString()
    };
    this.tasks.push(task);
    this.saveToStorage();
    this.render();
    this.updateStats();
    return task;
  }

  editTask(id, taskData) {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index === -1) return null;
    
    const task = this.tasks[index];
    task.title = taskData.title.trim();
    task.description = taskData.description || '';
    task.category = taskData.category || 'other';
    task.priority = taskData.priority || 'medium';
    task.dateTime = taskData.dateTime || null;
    task.reminder = parseInt(taskData.reminder) || 0;
    task.recurring = taskData.recurring || false;
    
    this.saveToStorage();
    this.render();
    this.updateStats();
    return task;
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.saveToStorage();
    this.render();
    this.updateStats();
  }

  toggleComplete(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      // If recurring and completed, create a new instance for next time
      if (task.completed && task.recurring && task.dateTime) {
        const nextDate = new Date(task.dateTime);
        nextDate.setDate(nextDate.getDate() + 7); // Weekly recurring
        const newTask = {
          ...task,
          id: this.genId(),
          completed: false,
          dateTime: nextDate.toISOString().slice(0, 16),
          createdAt: new Date().toISOString()
        };
        this.tasks.push(newTask);
      }
      this.saveToStorage();
      this.render();
      this.updateStats();
    }
  }

  clearCompleted() {
    if (this.tasks.some(t => t.completed)) {
      this.tasks = this.tasks.filter(t => !t.completed);
      this.saveToStorage();
      this.render();
      this.updateStats();
    } else {
      alert('No completed tasks to clear.');
    }
  }

  // ===== Filtering & Sorting =====
  getFilteredTasks() {
    let filtered = [...this.tasks];

    // Search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(t => 
        t.title.toLowerCase().includes(query) ||
        (t.description && t.description.toLowerCase().includes(query))
      );
    }

    // Category filter
    if (this.currentCategory !== 'all') {
      filtered = filtered.filter(t => t.category === this.currentCategory);
    }

    // Priority filter
    if (this.currentPriority !== 'all') {
      filtered = filtered.filter(t => t.priority === this.currentPriority);
    }

    // Completion filter
    if (this.currentFilter === 'active') {
      filtered = filtered.filter(t => !t.completed);
    } else if (this.currentFilter === 'completed') {
      filtered = filtered.filter(t => t.completed);
    }

    // ===== SORTING =====
    filtered.sort((a, b) => {
      switch (this.currentSort) {
        case 'date':
          // Sort by dateTime (earliest first), then by createdAt
          if (a.dateTime && b.dateTime) {
            const dateA = new Date(a.dateTime);
            const dateB = new Date(b.dateTime);
            if (dateA.getTime() !== dateB.getTime()) {
              return dateA - dateB;
            }
          }
          if (a.dateTime && !b.dateTime) return -1;
          if (!a.dateTime && b.dateTime) return 1;
          // If both have no date or same date, sort by createdAt
          return new Date(a.createdAt) - new Date(b.createdAt);

        case 'priority':
          // Sort by priority (high > medium > low)
          const priorityOrder = { high: 0, medium: 1, low: 2 };
          const priorityA = priorityOrder[a.priority] ?? 3;
          const priorityB = priorityOrder[b.priority] ?? 3;
          if (priorityA !== priorityB) {
            return priorityA - priorityB;
          }
          // If same priority, sort by date
          if (a.dateTime && b.dateTime) {
            return new Date(a.dateTime) - new Date(b.dateTime);
          }
          return new Date(a.createdAt) - new Date(b.createdAt);

        case 'title':
          // Sort alphabetically by title
          const titleCompare = a.title.localeCompare(b.title);
          if (titleCompare !== 0) return titleCompare;
          // If same title, sort by date
          if (a.dateTime && b.dateTime) {
            return new Date(a.dateTime) - new Date(b.dateTime);
          }
          return new Date(a.createdAt) - new Date(b.createdAt);

        default:
          return 0;
      }
    });

    return filtered;
  }

  // ===== Stats =====
  updateStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.completed).length;
    const active = total - completed;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('activeTasks').textContent = active;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('progressPercent').textContent = progress + '%';
    document.getElementById('progressBar').style.width = progress + '%';
    document.getElementById('taskCount').textContent = `${this.getFilteredTasks().length} tasks`;
  }

  // ===== Render =====
  render() {
    const container = document.getElementById('taskContainer');
    const filtered = this.getFilteredTasks();

    // Update view title with sort info
    this.updateViewTitle();

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-tasks"></i>
          <h3>No tasks found</h3>
          <p>${this.searchQuery ? 'Try adjusting your search' : 'Create your first task to get started!'}</p>
        </div>
      `;
      return;
    }

    const viewClass = this.currentView === 'grid' ? 'grid-view' : 'list-view';
    container.className = `task-container ${viewClass}`;

    let html = '';
    filtered.forEach(task => {
      const isCompleted = task.completed ? 'completed' : '';
      const priorityClass = `priority-${task.priority}`;
      const isOverdue = !task.completed && this.isOverdue(task.dateTime);
      
      html += `
        <div class="task-card ${isCompleted} ${priorityClass}" data-id="${task.id}">
          <div class="task-header">
            <span class="task-title">${this.escapeHtml(task.title)}</span>
            <div class="task-badges">
              <span class="badge badge-priority-${task.priority}">${this.getPriorityLabel(task.priority)}</span>
              <span class="badge badge-category">${this.getCategoryLabel(task.category)}</span>
              ${isOverdue ? '<span class="badge" style="background:#fef2f2;color:#dc2626;">⚠️ Overdue</span>' : ''}
              ${task.recurring ? '<span class="badge" style="background:#dbeafe;color:#2563eb;">🔄 Recurring</span>' : ''}
            </div>
          </div>
          ${task.description ? `<div class="task-description">${this.escapeHtml(task.description)}</div>` : ''}
          <div class="task-meta">
            ${task.dateTime ? `<span><i class="fas fa-calendar"></i> ${this.formatDateTime(task.dateTime)}</span>` : ''}
            ${task.reminder ? `<span><i class="fas fa-bell"></i> ${task.reminder} min before</span>` : ''}
            <span><i class="fas fa-clock"></i> ${new Date(task.createdAt).toLocaleDateString()}</span>
          </div>
          <div class="task-actions">
            <button class="btn btn-sm btn-primary toggle-btn" data-id="${task.id}">
              ${task.completed ? '↩️ Undo' : '✅ Done'}
            </button>
            <button class="btn btn-sm btn-secondary edit-btn" data-id="${task.id}">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-danger delete-btn" data-id="${task.id}">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
    this.attachTaskEvents();
  }

  attachTaskEvents() {
    // Toggle complete
    document.querySelectorAll('.toggle-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        this.toggleComplete(id);
      });
    });

    // Delete
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        if (confirm('Delete this task?')) {
          this.deleteTask(id);
        }
      });
    });

    // Edit
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        this.openEditModal(id);
      });
    });
  }

  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ===== Modal =====
  openModal(taskData = null) {
    const modal = document.getElementById('taskModal');
    const form = document.getElementById('taskForm');
    const title = document.getElementById('modalTitle');
    const submitBtn = document.getElementById('modalSubmit');

    if (taskData) {
      title.textContent = 'Edit Task';
      submitBtn.textContent = 'Update Task';
      document.getElementById('taskTitle').value = taskData.title;
      document.getElementById('taskCategory').value = taskData.category;
      document.getElementById('taskPriority').value = taskData.priority;
      document.getElementById('taskDate').value = taskData.dateTime || '';
      document.getElementById('taskReminder').value = taskData.reminder || 15;
      document.getElementById('taskDescription').value = taskData.description || '';
      document.getElementById('taskRecurring').checked = taskData.recurring || false;
      this.editingId = taskData.id;
    } else {
      title.textContent = 'Add New Task';
      submitBtn.textContent = 'Add Task';
      form.reset();
      this.editingId = null;
      // Set default date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(9, 0, 0, 0);
      document.getElementById('taskDate').value = tomorrow.toISOString().slice(0, 16);
      document.getElementById('taskReminder').value = 15;
    }

    modal.classList.add('active');
  }

  closeModal() {
    document.getElementById('taskModal').classList.remove('active');
    this.editingId = null;
  }

  openEditModal(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      this.openModal(task);
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = {
      title: document.getElementById('taskTitle').value,
      description: document.getElementById('taskDescription').value,
      category: document.getElementById('taskCategory').value,
      priority: document.getElementById('taskPriority').value,
      dateTime: document.getElementById('taskDate').value,
      reminder: document.getElementById('taskReminder').value,
      recurring: document.getElementById('taskRecurring').checked
    };

    if (!formData.title.trim()) {
      alert('Please enter a task title');
      return;
    }

    if (this.editingId) {
      this.editTask(this.editingId, formData);
    } else {
      this.addTask(formData);
    }

    this.closeModal();
    this.updateStats();
  }

  // ===== Category Management =====
  addCategory(name) {
    name = name.trim().toLowerCase();
    if (!name) return;
    if (this.categories.includes(name)) {
      alert('Category already exists');
      return;
    }
    this.categories.push(name);
    this.saveToStorage();
    this.renderCategories();
  }

  renderCategories() {
    const list = document.getElementById('categoryList');
    let html = `<button class="category-btn active" data-category="all">All Tasks</button>`;
    this.categories.forEach(cat => {
      const label = this.getCategoryLabel(cat);
      html += `<button class="category-btn" data-category="${cat}">${label}</button>`;
    });
    list.innerHTML = html;
    
    // Reattach category events
    list.querySelectorAll('.category-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        list.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentCategory = btn.dataset.category;
        this.render();
        this.updateViewTitle();
      });
    });
  }

  // ===== Theme =====
  toggleTheme() {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    this.applyTheme();
    this.saveToStorage();
  }

  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
    const icon = document.querySelector('.theme-toggle i');
    if (icon) {
      icon.className = this.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }
  }

  // ===== UI Updates =====
  updateViewTitle() {
    const title = document.getElementById('currentViewTitle');
    let label = '';
    if (this.currentCategory !== 'all') {
      label = this.getCategoryLabel(this.currentCategory);
    } else {
      label = 'All Tasks';
    }
    if (this.currentFilter === 'active') label += ' · Active';
    if (this.currentFilter === 'completed') label += ' · Completed';
    
    // Add sorting info
    const sortLabel = this.getSortLabel(this.currentSort);
    label += ` (Sorted by: ${sortLabel})`;
    
    title.textContent = label;
  }

  // ===== Export / Import =====
  exportData() {
    const data = {
      tasks: this.tasks,
      categories: this.categories,
      theme: this.theme,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tasks-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  importData(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.tasks && Array.isArray(data.tasks)) {
          this.tasks = data.tasks;
          if (data.categories) this.categories = data.categories;
          if (data.theme) {
            this.theme = data.theme;
            this.applyTheme();
          }
          this.saveToStorage();
          this.renderCategories();
          this.render();
          this.updateStats();
          this.updateViewTitle();
          alert('Data imported successfully!');
        } else {
          alert('Invalid file format');
        }
      } catch (err) {
        alert('Error importing file: ' + err.message);
      }
    };
    reader.readAsText(file);
  }

  // ===== Event Listeners =====
  setupEventListeners() {
    // Add task button
    document.getElementById('addTaskBtn').addEventListener('click', () => this.openModal());

    // Modal events
    document.getElementById('modalClose').addEventListener('click', () => this.closeModal());
    document.getElementById('modalCancel').addEventListener('click', () => this.closeModal());
    document.getElementById('taskForm').addEventListener('submit', (e) => this.handleFormSubmit(e));
    
    // Close modal on backdrop click
    document.getElementById('taskModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

    // Filter buttons (All, Active, Completed)
    document.querySelectorAll('.filter-bar .btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-bar .btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentFilter = btn.dataset.filter;
        this.render();
        this.updateViewTitle();
      });
    });

    // Category buttons (delegated)
    document.getElementById('categoryList').addEventListener('click', (e) => {
      const btn = e.target.closest('.category-btn');
      if (btn) {
        document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentCategory = btn.dataset.category;
        this.render();
        this.updateViewTitle();
      }
    });

    // Priority filters
    document.querySelectorAll('.priority-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentPriority = btn.dataset.priority;
        this.render();
      });
    });

    // ===== FIXED: Sort buttons =====
    document.querySelectorAll('.sort-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Remove active class from all sort buttons
        document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');
        // Update sort value
        this.currentSort = btn.dataset.sort;
        // Re-render with new sort
        this.render();
        // Update stats (count might change)
        this.updateStats();
        // Log for debugging
        console.log(`Sorting by: ${this.currentSort}`);
      });
    });

    // View buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentView = btn.dataset.view;
        this.render();
      });
    });

    // Search
    document.getElementById('searchInput').addEventListener('input', (e) => {
      this.searchQuery = e.target.value;
      this.render();
    });

    // Clear completed
    document.getElementById('clearCompletedBtn').addEventListener('click', () => {
      this.clearCompleted();
    });

    // Add category
    document.getElementById('addCategoryBtn').addEventListener('click', () => {
      const input = document.getElementById('newCategoryInput');
      this.addCategory(input.value);
      input.value = '';
    });
    document.getElementById('newCategoryInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        document.getElementById('addCategoryBtn').click();
      }
    });

    // Export / Import
    document.getElementById('exportBtn').addEventListener('click', () => this.exportData());
    document.getElementById('importBtn').addEventListener('click', () => {
      document.getElementById('importFile').click();
    });
    document.getElementById('importFile').addEventListener('change', (e) => {
      if (e.target.files[0]) {
        this.importData(e.target.files[0]);
      }
      e.target.value = '';
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // Ctrl+N or Cmd+N for new task
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        this.openModal();
      }
      // Escape to close modal
      if (e.key === 'Escape') {
        this.closeModal();
      }
    });
  }
}

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
  window.taskManager = new TaskManager();
});