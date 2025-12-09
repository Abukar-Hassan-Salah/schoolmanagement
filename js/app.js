const App = {
    root: document.getElementById('app'),
    state: {
        currentUser: null,
        currentView: 'dashboard'
    },

    init() {
        const session = sessionStorage.getItem('dugsiga_user');
        if (session) {
            this.state.currentUser = session;
            this.renderLayout();
        } else {
            this.renderLogin();
        }
    },

    // --- Authentication ---
    renderLogin() {
        this.root.innerHTML = `
            <div class="login-screen">
                <div class="card login-card fade-in">
                    <div style="margin-bottom: 20px;">
                        <i data-feather="book-open" style="width: 48px; height: 48px; color: var(--primary);"></i>
                    </div>
                    <h2 style="margin-bottom: 24px;">Dugsiga Manager</h2>
                    <form id="loginForm">
                        <div class="form-group">
                            <input type="text" id="username" class="form-input" placeholder="Username" required>
                        </div>
                        <div class="form-group">
                            <input type="password" id="password" class="form-input" placeholder="Password" required>
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; justify-content: center;">LOG IN</button>
                    </form>
                    <p id="loginError" class="text-danger" style="margin-top: 10px; display: none;">Invalid credentials</p>
                </div>
            </div>
        `;
        feather.replace();

        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const u = document.getElementById('username').value;
            const p = document.getElementById('password').value;
            if (u === 'admin' && p === '123') {
                sessionStorage.setItem('dugsiga_user', 'admin');
                this.state.currentUser = 'admin';
                this.renderLayout();
            } else {
                document.getElementById('loginError').style.display = 'block';
            }
        });
    },

    logout() {
        sessionStorage.removeItem('dugsiga_user');
        this.state.currentUser = null;
        this.renderLogin();
    },

    // --- Layout & Routing ---
    renderLayout() {
        this.root.innerHTML = `
            <div class="app-layout">
                <nav class="sidebar">
                    <div class="logo">
                        <i data-feather="book-open"></i>
                        <span>Dugsiga</span>
                    </div>
                    <div class="nav-links">
                        <a href="#" onclick="App.navigateTo('dashboard')" class="nav-item ${this.state.currentView === 'dashboard' ? 'active' : ''}">
                            <i data-feather="grid"></i> Dashboard
                        </a>
                        <a href="#" onclick="App.navigateTo('students')" class="nav-item ${this.state.currentView === 'students' ? 'active' : ''}">
                            <i data-feather="users"></i> Students
                        </a>
                        <a href="#" onclick="App.navigateTo('attendance')" class="nav-item ${this.state.currentView === 'attendance' ? 'active' : ''}">
                            <i data-feather="check-circle"></i> Attendance
                        </a>
                        <a href="#" onclick="App.navigateTo('fees')" class="nav-item ${this.state.currentView === 'fees' ? 'active' : ''}">
                            <i data-feather="dollar-sign"></i> Finance
                        </a>
                    </div>
                    <div style="margin-top: auto;">
                        <a href="#" onclick="App.logout()" class="nav-item">
                            <i data-feather="log-out"></i> Logout
                        </a>
                    </div>
                </nav>
                <main class="main-content" id="main-content">
                    <!-- Dynamic View Content -->
                </main>
            </div>
        `;
        feather.replace();
        this.navigateTo(this.state.currentView);
    },

    navigateTo(view) {
        this.state.currentView = view;

        // Update Sidebar Active state
        document.querySelectorAll('.nav-item').forEach(el => {
            el.classList.remove('active');
            if (el.textContent.toLowerCase().includes(view)) el.classList.add('active');
        });

        const container = document.getElementById('main-content');
        container.innerHTML = ''; // Clear current view

        switch (view) {
            case 'dashboard': this.renderDashboard(container); break;
            case 'students': this.renderStudents(container); break;
            case 'attendance': this.renderAttendance(container); break;
            case 'fees': this.renderFees(container); break;
        }

        feather.replace();
    },

    // --- Views ---

    renderDashboard(container) {
        const stats = Store.getDashboardStats();

        container.innerHTML = `
            <div class="fade-in">
                <div class="page-header">
                    <h2>Dashboard Overview</h2>
                    <span class="text-muted">${new Date().toDateString()}</span>
                </div>

                <div class="grid grid-cols-4 gap-md" style="margin-bottom: 32px;">
                    <div class="card metric-card">
                        <span class="text-muted">Total Students</span>
                        <span class="metric-value">${stats.totalStudents}</span>
                    </div>
                    <div class="card metric-card">
                        <span class="text-muted">Total Revenue</span>
                        <span class="metric-value text-success">$${stats.totalRevenue}</span>
                    </div>
                    <div class="card metric-card">
                        <span class="text-muted">Present Today</span>
                        <span class="metric-value text-success">${stats.attendanceToday.present}</span>
                    </div>
                    <div class="card metric-card">
                        <span class="text-muted">Absent Today</span>
                        <span class="metric-value text-danger">${stats.attendanceToday.absent}</span>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-md">
                    <div class="card">
                        <h3 style="margin-bottom: 16px;">Revenue Trend</h3>
                        <canvas id="revenueChart"></canvas>
                    </div>
                    <div class="card">
                        <h3 style="margin-bottom: 16px;">Attendance Today</h3>
                        <div style="height: 300px; display: flex; justify-content: center;">
                            <canvas id="attendanceChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Charts
        new Chart(document.getElementById('revenueChart'), {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Revenue',
                    data: [1200, 1900, 3000, 2500, 2000, stats.totalRevenue],
                    borderColor: '#10b981',
                    tension: 0.4
                }]
            }
        });

        new Chart(document.getElementById('attendanceChart'), {
            type: 'doughnut',
            data: {
                labels: ['Present', 'Absent', 'Late'],
                datasets: [{
                    data: [stats.attendanceToday.present, stats.attendanceToday.absent, stats.attendanceToday.late],
                    backgroundColor: ['#10b981', '#ef4444', '#f59e0b']
                }]
            }
        });
    },

    renderStudents(container) {
        const students = Store.getStudents();

        container.innerHTML = `
            <div class="fade-in">
                <div class="page-header">
                    <h2>Student Management</h2>
                    <button class="btn btn-primary" onclick="App.showAddStudentModal()">
                        <i data-feather="plus"></i> Add Student
                    </button>
                </div>

                <div class="card">
                    <div class="form-group search-bar" style="margin-bottom: 20px;">
                        <i data-feather="search" class="search-icon"></i>
                        <input type="text" class="form-input search-input" placeholder="Search students..." oninput="App.handleSearch(this.value)">
                    </div>

                    <div class="table-container">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Grade</th>
                                    <th>Parent</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody id="studentsTableBody">
                                ${this.generateStudentRows(students)}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },

    generateStudentRows(students) {
        return students.map(s => `
            <tr>
                <td>#${s.id}</td>
                <td><span class="font-bold">${s.fullName}</span></td>
                <td>${s.grade}</td>
                <td>
                    <div class="flex flex-col">
                        <span>${s.parentName}</span>
                        <span class="text-muted" style="font-size: 0.75rem;">${s.phone}</span>
                    </div>
                </td>
                <td><span class="badge badge-success">Active</span></td>
                <td>
                    <button class="btn btn-secondary" onclick="alert('Profile details coming soon!')">View</button>
                </td>
            </tr>
        `).join('');
    },

    handleSearch(query) {
        const results = Store.searchStudents(query);
        document.getElementById('studentsTableBody').innerHTML = this.generateStudentRows(results);
    },

    showAddStudentModal() {
        const name = prompt("Enter Student Name:");
        if (name) {
            Store.addStudent({
                fullName: name,
                grade: "Grade 1",
                parentName: "Unknown",
                phone: "N/A"
            });
            this.renderStudents(document.getElementById('main-content')); // Re-render
        }
    },

    renderAttendance(container) {
        const students = Store.getStudents();
        const date = new Date().toISOString().split('T')[0];

        container.innerHTML = `
            <div class="fade-in">
                <div class="page-header">
                    <h2>Daily Attendance</h2>
                    <span class="text-muted">${date}</span>
                </div>

                <div class="card">
                    <div class="table-container">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${students.map(s => `
                                    <tr>
                                        <td>${s.fullName}</td>
                                        <td>
                                            <div class="flex gap-md">
                                                <label class="flex items-center gap-sm">
                                                    <input type="radio" name="att_${s.id}" value="Present" checked> Present
                                                </label>
                                                <label class="flex items-center gap-sm">
                                                    <input type="radio" name="att_${s.id}" value="Absent"> Absent
                                                </label>
                                                <label class="flex items-center gap-sm">
                                                    <input type="radio" name="att_${s.id}" value="Late"> Late
                                                </label>
                                            </div>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div class="flex justify-center" style="margin-top: 24px;">
                        <button class="btn btn-primary" onclick="App.saveAttendance()">Save Attendance</button>
                    </div>
                </div>
            </div>
        `;
    },

    saveAttendance() {
        const students = Store.getStudents();
        const date = new Date().toISOString().split('T')[0];
        const records = students.map(s => {
            const radios = document.getElementsByName(`att_${s.id}`);
            let status = 'Present';
            for (const r of radios) {
                if (r.checked) status = r.value;
            }
            return { studentId: s.id, date, status };
        });

        Store.recordAttendance(records);
        alert("Attendance Saved Successfully!");
        this.navigateTo('dashboard');
    },

    renderFees(container) {
        const fees = Store.getFees();

        container.innerHTML = `
            <div class="fade-in">
                <div class="page-header">
                    <h2>Fee Management</h2>
                </div>

                <div class="card">
                    <div class="table-container">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Month</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody id="feesTableBody">
                                ${this.generateFeeRows(fees)}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },

    generateFeeRows(fees) {
        return fees.map(f => `
            <tr>
                <td>${f.studentName}</td>
                <td>${f.month}</td>
                <td>$${f.amountDue}</td>
                <td>
                    <span class="badge ${f.status === 'Paid' ? 'badge-success' : 'badge-warning'}">
                        ${f.status}
                    </span>
                </td>
                <td>
                    <button class="btn btn-secondary" onclick="App.toggleFee(${f.id})">
                        ${f.status === 'Paid' ? 'Mark Unpaid' : 'Mark Paid'}
                    </button>
                </td>
            </tr>
        `).join('');
    },

    toggleFee(id) {
        Store.toggleFeeStatus(id);
        const fees = Store.getFees();
        document.getElementById('feesTableBody').innerHTML = this.generateFeeRows(fees);
    }
};

App.init();
