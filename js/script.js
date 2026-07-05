document.addEventListener('DOMContentLoaded', () => {

  // --- Theme Toggle ---
  const themeToggleBtn = document.getElementById('theme-toggle');
  
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
  } else {
    document.body.removeAttribute('data-theme');
  }

  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.body.getAttribute('data-theme');
    if (currentTheme === 'dark') {
      document.body.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    } else {
      document.body.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    }
  });

  // --- DOM Elements ---
  const todoForm = document.getElementById('todo-form');
  const editTaskIdInput = document.getElementById('edit-task-id');
  const taskTextInput = document.getElementById('task-text');
  const taskCategorySelect = document.getElementById('task-category');
  const taskDateInput = document.getElementById('task-date');
  const taskTimeInput = document.getElementById('task-time');
  const btnSubmitTask = document.getElementById('btn-submit-task');

  const countTotal = document.getElementById('count-total');
  const countPending = document.getElementById('count-pending');
  const countCompleted = document.getElementById('count-completed');

  const searchInput = document.getElementById('search-input');
  const filterTabs = document.querySelectorAll('.filter-tab');
  const sortSelect = document.getElementById('sort-select');

  const sectionPending = document.getElementById('section-pending');
  const sectionCompleted = document.getElementById('section-completed');
  const listPending = document.getElementById('list-pending');
  const listCompleted = document.getElementById('list-completed');
  const pendingSectionCount = document.getElementById('pending-section-count');
  const completedSectionCount = document.getElementById('completed-section-count');

  // --- Tasks State ---
  let tasks = JSON.parse(localStorage.getItem('todo_tasks')) || [];
  let activeFilter = 'all'; // all, pending, completed
  let searchQuery = '';
  let activeSort = 'newest'; // newest, oldest

  // Set default minimum date to today in date input for good UX
  const today = new Date().toISOString().split('T')[0];
  taskDateInput.min = today;

  // --- State Synchronization & Storage ---
  function saveTasks() {
    localStorage.setItem('todo_tasks', JSON.stringify(tasks));
  }

  // --- CRUD Operations ---

  function handleSubmitTask(e) {
    e.preventDefault();

    const text = taskTextInput.value.trim();
    const category = taskCategorySelect.value;
    const date = taskDateInput.value; // YYYY-MM-DD
    const time = taskTimeInput.value; // HH:MM
    const editId = editTaskIdInput.value;

    if (text === '') return;

    if (editId === '') {
      // Create new task
      const newTask = {
        id: Date.now(), // timestamp works as unique ID
        text: text,
        category: category,
        date: date,
        time: time,
        completed: false,
        createdAt: Date.now()
      };
      tasks.push(newTask);
    } else {
      // Update existing task
      const targetId = parseInt(editId);
      const taskIndex = tasks.findIndex(t => t.id === targetId);
      
      if (taskIndex !== -1) {
        tasks[taskIndex].text = text;
        tasks[taskIndex].category = category;
        tasks[taskIndex].date = date;
        tasks[taskIndex].time = time;
      }
      
      // Reset edit mode state
      editTaskIdInput.value = '';
      btnSubmitTask.textContent = 'Add Task';
    }

    saveTasks();
    todoForm.reset();
    renderTasks();
  }

  function toggleComplete(id) {
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex !== -1) {
      tasks[taskIndex].completed = !tasks[taskIndex].completed;
      saveTasks();
      renderTasks();
    }
  }

  function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
      taskTextInput.value = task.text;
      taskCategorySelect.value = task.category;
      taskDateInput.value = task.date;
      taskTimeInput.value = task.time;
      
      editTaskIdInput.value = task.id;
      btnSubmitTask.textContent = 'Update Task';

      // Smooth scroll back to form
      window.scrollTo({
        top: todoForm.offsetTop - 100,
        behavior: 'smooth'
      });
    }
  }

  function deleteTask(id) {
    const consent = confirm('Are you sure you want to delete this task?');
    if (consent) {
      // Filter out deleted task
      tasks = tasks.filter(t => t.id !== id);
      
      // If we are currently editing the deleted task, reset the form
      if (editTaskIdInput.value === String(id)) {
        editTaskIdInput.value = '';
        btnSubmitTask.textContent = 'Add Task';
        todoForm.reset();
      }

      saveTasks();
      renderTasks();
    }
  }

  // --- Rendering & Sorting Engine ---

  // Formats date string to friendly readable format (e.g., Jul 5, 2026)
  function formatDate(dateStr) {
    if (!dateStr) return '';
    const dateObj = new Date(dateStr);
    
    // Check for invalid date
    if (isNaN(dateObj)) return dateStr;
    
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return dateObj.toLocaleDateString('en-US', options);
  }

  // Formats 24h time to 12h readable time (e.g. 10:00 AM)
  function formatTime(timeStr) {
    if (!timeStr) return '';
    const [hours, minutes] = timeStr.split(':');
    let h = parseInt(hours);
    const m = minutes;
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12; // 0 should be 12
    return `${h}:${m} ${ampm}`;
  }

  function renderTasks() {
    // 1. Calculate General Dashboard Numbers
    const totalCount = tasks.length;
    const pendingCount = tasks.filter(t => !t.completed).length;
    const completedCount = tasks.filter(t => t.completed).length;

    countTotal.textContent = totalCount;
    countPending.textContent = pendingCount;
    countCompleted.textContent = completedCount;

    // 2. Perform Filtering by Search Query
    let filteredList = tasks.filter(task => {
      return task.text.toLowerCase().includes(searchQuery);
    });

    // 3. Perform Sorting
    filteredList.sort((a, b) => {
      if (activeSort === 'newest') {
        return b.createdAt - a.createdAt; // descending
      } else {
        return a.createdAt - b.createdAt; // ascending
      }
    });

    // 4. Split into lists for Pending vs Completed
    const pendingTasks = filteredList.filter(t => !t.completed);
    const completedTasks = filteredList.filter(t => t.completed);

    pendingSectionCount.textContent = pendingTasks.length;
    completedSectionCount.textContent = completedTasks.length;

    // 5. Handle filter tabs visibility settings
    if (activeFilter === 'all') {
      sectionPending.classList.remove('hidden');
      sectionCompleted.classList.remove('hidden');
    } else if (activeFilter === 'pending') {
      sectionPending.classList.remove('hidden');
      sectionCompleted.classList.add('hidden');
    } else if (activeFilter === 'completed') {
      sectionPending.classList.add('hidden');
      sectionCompleted.classList.remove('hidden');
    }

    // 6. Render Pending Tasks List
    listPending.innerHTML = '';
    if (pendingTasks.length === 0) {
      listPending.innerHTML = `<div class="empty-state">No pending tasks. Great job!</div>`;
    } else {
      pendingTasks.forEach(task => {
        listPending.appendChild(createTaskElement(task));
      });
    }

    // 7. Render Completed Tasks List
    listCompleted.innerHTML = '';
    if (completedTasks.length === 0) {
      listCompleted.innerHTML = `<div class="empty-state">No completed tasks yet.</div>`;
    } else {
      completedTasks.forEach(task => {
        listCompleted.appendChild(createTaskElement(task));
      });
    }
  }

  // Generate HTML node for a single task
  function createTaskElement(task) {
    const card = document.createElement('div');
    card.className = `task-item ${task.completed ? 'completed' : ''}`;
    
    // Add custom class border matching category or completed
    const badgeClass = `badge-${task.category.toLowerCase()}`;
    const dateFormatted = formatDate(task.date);
    const timeFormatted = formatTime(task.time);
    
    let metaHTML = `<span class="category-badge ${badgeClass}">${task.category}</span>`;
    
    if (dateFormatted) {
      metaHTML += `
        <span class="task-due-date">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          ${dateFormatted} ${timeFormatted ? `@ ${timeFormatted}` : ''}
        </span>
      `;
    }

    card.innerHTML = `
      <div class="task-checkbox-wrapper">
        <div class="task-checkbox ${task.completed ? 'checked' : ''}" aria-label="Toggle Complete">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
      </div>
      <div class="task-details">
        <span class="task-title">${task.text}</span>
        <div class="task-meta">
          ${metaHTML}
        </div>
      </div>
      <div class="task-actions">
        <button class="btn-task-action edit" aria-label="Edit Task">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
        </button>
        <button class="btn-task-action delete" aria-label="Delete Task">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </button>
      </div>
    `;

    // Click handler for task status checkbox toggle
    card.querySelector('.task-checkbox').addEventListener('click', () => {
      toggleComplete(task.id);
    });

    // Click handler for edit button
    card.querySelector('.btn-task-action.edit').addEventListener('click', () => {
      editTask(task.id);
    });

    // Click handler for delete button
    card.querySelector('.btn-task-action.delete').addEventListener('click', () => {
      deleteTask(task.id);
    });

    return card;
  }

  // --- Event Listeners Setup ---
  
  // Submit new/edited task
  todoForm.addEventListener('submit', handleSubmitTask);

  // Search input typing
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderTasks();
  });

  // Filter tab selector clicks
  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeFilter = tab.getAttribute('data-filter');
      renderTasks();
    });
  });

  // Sorting selection changes
  sortSelect.addEventListener('change', (e) => {
    activeSort = e.target.value;
    renderTasks();
  });

  // Initial Render on Page Load
  renderTasks();
});
