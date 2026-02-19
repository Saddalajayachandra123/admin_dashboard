// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initSidebar();
    initNavigation();
    initNotifications();
    initStats();
    initChart();
    initTable();
    initTasks();
    initCalendar();
    initSettings();
    loadFromStorage();
});

// Theme Management
function initTheme() {
    const theme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeIcon(theme);

    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('darkModeSwitch').addEventListener('change', toggleTheme);
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const newTheme = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
    document.getElementById('darkModeSwitch').checked = newTheme === 'dark';
}

function updateThemeIcon(theme) {
    document.getElementById('themeToggle').textContent = theme === 'dark' ? '☀️' : '🌙';
}

// Sidebar
function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('toggleSidebar');
    
    toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed'));
    });

    if (localStorage.getItem('sidebarCollapsed') === 'true') {
        sidebar.classList.add('collapsed');
    }
}

// Navigation
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
            document.getElementById(page).classList.add('active');
            
            localStorage.setItem('currentPage', page);
        });
    });

    const currentPage = localStorage.getItem('currentPage') || 'dashboard';
    document.querySelector(`[data-page="${currentPage}"]`)?.click();
}

// Notifications
function initNotifications() {
    const notifBtn = document.getElementById('notificationBtn');
    const notifDropdown = document.getElementById('notificationDropdown');
    
    notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.toggle('show');
    });
    
    document.addEventListener('click', () => {
        notifDropdown.classList.remove('show');
    });
}

// Animated Stats Counter
function initStats() {
    const statValues = document.querySelectorAll('.stat-value');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    });
    
    statValues.forEach(stat => observer.observe(stat));
}

function animateCounter(element) {
    const target = parseInt(element.dataset.target);
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    
    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

// Chart
function initChart() {
    const canvas = document.getElementById('revenueChart');
    const ctx = canvas.getContext('2d');
    
    const data = [45000, 52000, 48000, 61000, 58000, 67000, 72000];
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    function drawChart() {
        const width = canvas.width = canvas.offsetWidth;
        const height = canvas.height = 300;
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        
        ctx.clearRect(0, 0, width, height);
        
        // Grid
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border');
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const y = padding + (chartHeight / 5) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }
        
        // Line
        const max = Math.max(...data);
        const points = data.map((value, index) => ({
            x: padding + (chartWidth / (data.length - 1)) * index,
            y: padding + chartHeight - (value / max) * chartHeight
        }));
        
        // Gradient
        const gradient = ctx.createLinearGradient(0, padding, 0, height - padding);
        gradient.addColorStop(0, 'rgba(102, 126, 234, 0.3)');
        gradient.addColorStop(1, 'rgba(102, 126, 234, 0)');
        
        ctx.beginPath();
        ctx.moveTo(points[0].x, height - padding);
        points.forEach((point, i) => {
            if (i === 0) ctx.lineTo(point.x, point.y);
            else {
                const prevPoint = points[i - 1];
                const cpX = (prevPoint.x + point.x) / 2;
                ctx.bezierCurveTo(cpX, prevPoint.y, cpX, point.y, point.x, point.y);
            }
        });
        ctx.lineTo(points[points.length - 1].x, height - padding);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Line stroke
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        points.forEach((point, i) => {
            if (i === 0) return;
            const prevPoint = points[i - 1];
            const cpX = (prevPoint.x + point.x) / 2;
            ctx.bezierCurveTo(cpX, prevPoint.y, cpX, point.y, point.x, point.y);
        });
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Points
        points.forEach((point, i) => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#667eea';
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // Labels
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary');
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(labels[i], point.x, height - padding + 20);
        });
    }
    
    drawChart();
    window.addEventListener('resize', drawChart);
}

// Data Table
const tableData = [
    { id: '#ORD-001', customer: 'John Smith', product: 'Premium Plan', amount: '₹24,999', status: 'completed' },
    { id: '#ORD-002', customer: 'Sarah Johnson', product: 'Basic Plan', amount: '₹8,299', status: 'pending' },
    { id: '#ORD-003', customer: 'Mike Wilson', product: 'Pro Plan', amount: '₹16,599', status: 'completed' },
    { id: '#ORD-004', customer: 'Emily Brown', product: 'Enterprise', amount: '₹49,999', status: 'completed' },
    { id: '#ORD-005', customer: 'David Lee', product: 'Basic Plan', amount: '₹8,299', status: 'cancelled' },
    { id: '#ORD-006', customer: 'Lisa Anderson', product: 'Pro Plan', amount: '₹16,599', status: 'pending' },
    { id: '#ORD-007', customer: 'Tom Harris', product: 'Premium Plan', amount: '₹24,999', status: 'completed' }
];

function initTable() {
    renderTable(tableData);
    
    document.getElementById('tableFilter').addEventListener('input', (e) => {
        const filter = e.target.value.toLowerCase();
        const filtered = tableData.filter(row => 
            Object.values(row).some(val => val.toLowerCase().includes(filter))
        );
        renderTable(filtered);
    });
    
    document.querySelectorAll('[data-sort]').forEach(th => {
        th.addEventListener('click', () => {
            const key = th.dataset.sort;
            const sorted = [...tableData].sort((a, b) => 
                a[key].localeCompare(b[key])
            );
            renderTable(sorted);
        });
    });
}

function renderTable(data) {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = data.map(row => `
        <tr>
            <td>${row.id}</td>
            <td>${row.customer}</td>
            <td>${row.product}</td>
            <td><strong>${row.amount}</strong></td>
            <td><span class="status-badge status-${row.status}">${row.status}</span></td>
        </tr>
    `).join('');
}

// Tasks Management
let tasks = [];

function initTasks() {
    document.getElementById('addTaskBtn').addEventListener('click', openTaskModal);
    document.getElementById('addTaskBtn2').addEventListener('click', openTaskModal);
    document.getElementById('closeModal').addEventListener('click', closeTaskModal);
    document.getElementById('cancelTask').addEventListener('click', closeTaskModal);
    document.getElementById('taskForm').addEventListener('submit', saveTask);
    
    renderTasks();
}

function openTaskModal(editId = null) {
    const modal = document.getElementById('taskModal');
    modal.classList.add('show');
    
    if (editId) {
        const task = tasks.find(t => t.id === editId);
        document.getElementById('modalTitle').textContent = 'Edit Task';
        document.getElementById('taskId').value = task.id;
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description;
        document.getElementById('taskPriority').value = task.priority;
    } else {
        document.getElementById('modalTitle').textContent = 'Add New Task';
        document.getElementById('taskForm').reset();
        document.getElementById('taskId').value = '';
    }
}

function closeTaskModal() {
    document.getElementById('taskModal').classList.remove('show');
}

function saveTask(e) {
    e.preventDefault();
    
    const id = document.getElementById('taskId').value;
    const task = {
        id: id || Date.now().toString(),
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        priority: document.getElementById('taskPriority').value
    };
    
    if (id) {
        const index = tasks.findIndex(t => t.id === id);
        tasks[index] = task;
    } else {
        tasks.push(task);
    }
    
    saveToStorage();
    renderTasks();
    closeTaskModal();
}

function deleteTask(id) {
    if (confirm('Delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveToStorage();
        renderTasks();
    }
}

function renderTasks() {
    const container = document.getElementById('tasksContainer');
    
    if (tasks.length === 0) {
        container.innerHTML = '<div class="glass-card"><p style="text-align: center; padding: 40px; color: var(--text-secondary);">No tasks yet. Click "New Task" to add one.</p></div>';
        return;
    }
    
    container.innerHTML = tasks.map(task => `
        <div class="task-item">
            <div class="task-info">
                <h4>${task.title}</h4>
                <p>${task.description || 'No description'}</p>
                <span class="task-priority priority-${task.priority}">${task.priority}</span>
            </div>
            <div class="task-actions">
                <button class="btn-icon" onclick="openTaskModal('${task.id}')">✏️</button>
                <button class="btn-icon" onclick="deleteTask('${task.id}')">🗑️</button>
            </div>
        </div>
    `).join('');
}

// Calendar
let currentDate = new Date();

function initCalendar() {
    document.getElementById('prevMonth').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });
    
    document.getElementById('nextMonth').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });
    
    renderCalendar();
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    document.getElementById('currentMonth').textContent = 
        new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    
    // Day headers
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(day => {
        const header = document.createElement('div');
        header.textContent = day;
        header.style.fontWeight = '600';
        header.style.textAlign = 'center';
        header.style.padding = '10px';
        grid.appendChild(header);
    });
    
    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = daysInPrevMonth - i;
        grid.appendChild(day);
    }
    
    // Current month days
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
        const day = document.createElement('div');
        day.className = 'calendar-day';
        day.textContent = i;
        
        if (year === today.getFullYear() && month === today.getMonth() && i === today.getDate()) {
            day.classList.add('today');
        }
        
        grid.appendChild(day);
    }
    
    // Next month days
    const remainingDays = 42 - (firstDay + daysInMonth);
    for (let i = 1; i <= remainingDays; i++) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = i;
        grid.appendChild(day);
    }
}

// Settings
function initSettings() {
    const colorOptions = document.querySelectorAll('.color-option');
    const savedColor = localStorage.getItem('accentColor') || 'purple';
    
    colorOptions.forEach(option => {
        if (option.dataset.color === savedColor) {
            option.classList.add('active');
        }
        
        option.addEventListener('click', () => {
            colorOptions.forEach(o => o.classList.remove('active'));
            option.classList.add('active');
            
            const color = option.dataset.color;
            applyAccentColor(color);
            localStorage.setItem('accentColor', color);
        });
    });
    
    applyAccentColor(savedColor);
}

function applyAccentColor(color) {
    const colors = {
        purple: { primary: '#667eea', dark: '#764ba2' },
        blue: { primary: '#4facfe', dark: '#00f2fe' },
        green: { primary: '#43e97b', dark: '#38f9d7' },
        orange: { primary: '#fa709a', dark: '#fee140' },
        red: { primary: '#f093fb', dark: '#f5576c' }
    };
    
    const selected = colors[color];
    document.documentElement.style.setProperty('--primary', selected.primary);
    document.documentElement.style.setProperty('--primary-dark', selected.dark);
}

// Local Storage
function saveToStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadFromStorage() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        renderTasks();
    }
    
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.getElementById('darkModeSwitch').checked = true;
    }
}

// Search functionality
document.getElementById('searchInput').addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    // Implement search logic here
    console.log('Searching for:', query);
});

// Make functions global for onclick handlers
window.openTaskModal = openTaskModal;
window.deleteTask = deleteTask;

// Add ripple effect to buttons
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');
        
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
});

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Add loading skeleton animation
function showLoading(element) {
    element.classList.add('loading');
}

function hideLoading(element) {
    element.classList.remove('loading');
}

// Simulate real-time updates
setInterval(() => {
    const badge = document.querySelector('.notification-badge');
    if (badge && Math.random() > 0.7) {
        const current = parseInt(badge.textContent);
        badge.textContent = current + 1;
    }
}, 30000);

// Add activity items dynamically
function addActivity(icon, text, time) {
    const activityList = document.getElementById('activityList');
    const colors = ['bg-purple', 'bg-blue', 'bg-green', 'bg-orange'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    const item = document.createElement('div');
    item.className = 'activity-item';
    item.innerHTML = `
        <div class="activity-icon ${randomColor}">${icon}</div>
        <div class="activity-content">
            <p>${text}</p>
            <span class="activity-time">${time}</span>
        </div>
    `;
    
    activityList.insertBefore(item, activityList.firstChild);
    
    if (activityList.children.length > 5) {
        activityList.removeChild(activityList.lastChild);
    }
}

// Mobile sidebar toggle
if (window.innerWidth <= 768) {
    document.getElementById('toggleSidebar').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('show');
    });
}

// Handle window resize
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (document.getElementById('revenueChart')) {
            initChart();
        }
    }, 250);
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K for search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
    
    // Ctrl/Cmd + N for new task
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        openTaskModal();
    }
    
    // Escape to close modal
    if (e.key === 'Escape') {
        closeTaskModal();
    }
});

// Performance optimization - Lazy load images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                imageObserver.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Add page transition effect
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        document.getElementById('mainContent').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('mainContent').style.opacity = '1';
        }, 150);
    });
});

// Initialize tooltips
document.querySelectorAll('[title]').forEach(element => {
    element.addEventListener('mouseenter', function() {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = this.getAttribute('title');
        document.body.appendChild(tooltip);
        
        const rect = this.getBoundingClientRect();
        tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';
        tooltip.style.left = rect.left + (rect.width - tooltip.offsetWidth) / 2 + 'px';
    });
    
    element.addEventListener('mouseleave', () => {
        document.querySelectorAll('.tooltip').forEach(t => t.remove());
    });
});

console.log('🚀 Dashboard initialized successfully!');
