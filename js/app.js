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
                    <h2 style="margin-bottom: 24px;">School Manager</h2>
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
                        <span>SchoolMG</span>
                    </div>
                    <div class="nav-links">
                        <a href="#" onclick="App.navigateTo('dashboard')" class="nav-item ${this.state.currentView === 'dashboard' ? 'active' : ''}">
                            <i data-feather="grid"></i> Dashboard
                        </a>
                        <a href="#" onclick="App.navigateTo('students')" class="nav-item ${this.state.currentView === 'students' ? 'active' : ''}">
                            <i data-feather="users"></i> Students
                        </a>
                        <a href="#" onclick="App.navigateTo('classes')" class="nav-item ${this.state.currentView === 'classes' ? 'active' : ''}">
                            <i data-feather="layers"></i> Classes
                        </a>
                        <a href="#" onclick="App.navigateTo('teachers')" class="nav-item ${this.state.currentView === 'teachers' ? 'active' : ''}">
                            <i data-feather="briefcase"></i> Teachers
                        </a>
                        <a href="#" onclick="App.navigateTo('attendance')" class="nav-item ${this.state.currentView === 'attendance' ? 'active' : ''}">
                            <i data-feather="check-circle"></i> Attendance
                        </a>
                        <a href="#" onclick="App.navigateTo('exams')" class="nav-item ${this.state.currentView === 'exams' ? 'active' : ''}">
                            <i data-feather="file-text"></i> Exams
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
                    <div class="flex justify-center items-center h-full"><span class="loader">Loading...</span></div>
                </main>
            </div>
            <!-- Modal Container -->
            <div id="modal-overlay" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); align-items: center; justify-content: center; z-index: 100;">
                <!-- Modal Content Injected Here -->
            </div>
        `;
        feather.replace();
        this.navigateTo(this.state.currentView);
    },

    async navigateTo(view, data = null) {
        this.state.currentView = view;

        document.querySelectorAll('.nav-item').forEach(el => {
            el.classList.remove('active');
            if (el.textContent.toLowerCase().includes(view)) el.classList.add('active');
        });

        const container = document.getElementById('main-content');
        container.innerHTML = '<div style="padding: 20px;">Loading...</div>';

        switch (view) {
            case 'dashboard': await this.renderDashboard(container); break;
            case 'students': await this.renderStudents(container); break;
            case 'student_profile': await this.renderStudentProfile(container, data); break;
            case 'classes': await this.renderClasses(container); break;
            case 'teachers': await this.renderTeachers(container); break;
            case 'attendance': await this.renderAttendance(container); break;
            case 'exams': await this.renderExams(container); break;
            case 'fees': await this.renderFees(container); break;
        }

        feather.replace();
    },

    // --- Helpers ---
    openModal(html) {
        const overlay = document.getElementById('modal-overlay');
        overlay.innerHTML = html;
        overlay.style.display = 'flex';
        feather.replace();
    },

    closeModal() {
        const overlay = document.getElementById('modal-overlay');
        overlay.style.display = 'none';
        overlay.innerHTML = '';
    },

    // --- Views ---

    async renderDashboard(container) {
        const stats = await Store.getDashboardStats();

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

    async renderStudents(container) {
        const students = await Store.getStudents();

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
                <td><span class="font-bold">${s.full_name}</span></td>
                <td>${s.grade_name || 'Unassigned'}</td>
                <td>
                    <div class="flex flex-col">
                        <span>${s.parent_name}</span>
                        <span class="text-muted" style="font-size: 0.75rem;">${s.phone}</span>
                    </div>
                </td>
                <td><span class="badge badge-success">${s.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>
                    <button class="btn btn-secondary" onclick="App.navigateTo('student_profile', ${s.id})">Profile</button>
                </td>
            </tr>
        `).join('');
    },

    async renderStudentProfile(container, studentId) {
        const student = await Store.getStudent(studentId);
        const attendance = await Store.getStudentAttendance(studentId);
        const results = await Store.getStudentResults(studentId);
        // const cls = Store.getStudentClass(student.grade_id); // we get grade_name inside student req

        // Calculate Stats
        const totalDays = attendance.length;
        const presentDays = attendance.filter(a => a.status === 'Present').length;
        const attendanceRate = totalDays ? Math.round((presentDays / totalDays) * 100) : 0;

        container.innerHTML = `
            <div class="fade-in">
                <div class="page-header">
                    <div class="flex items-center gap-md">
                        <button class="btn btn-secondary" onclick="App.navigateTo('students')"><i data-feather="arrow-left"></i> Back</button>
                        <h2>Student Profile</h2>
                    </div>
                    <button class="btn btn-primary" onclick="App.showEditStudentModal(${student.id})">Edit Profile</button>
                </div>

                <!-- Info Cards -->
                <div class="grid grid-cols-2 gap-lg" style="margin-bottom: 24px;">
                    <div class="card">
                        <h3 style="margin-bottom: 16px;">Personal Info</h3>
                        <div class="grid grid-cols-2 gap-md text-sm">
                            <div><span class="text-muted">Name:</span> <br> <b>${student.full_name}</b></div>
                            <div><span class="text-muted">ID:</span> <br> #${student.id}</div>
                            <div><span class="text-muted">Class:</span> <br> ${student.grade_name || 'Unassigned'}</div>
                            <div><span class="text-muted">Parent:</span> <br> ${student.parent_name}</div>
                            <div><span class="text-muted">Phone:</span> <br> ${student.phone}</div>
                            <div><span class="text-muted">Enrolled:</span> <br> ${student.enrollment_date}</div>
                        </div>
                    </div>
                    <div class="card">
                        <h3 style="margin-bottom: 16px;">Attendance Stats</h3>
                        <div class="flex items-center gap-lg">
                            <div style="flex: 1;">
                                <span class="text-muted">Attendance Rate</span>
                                <div style="font-size: 3rem; font-weight: 700; color: ${attendanceRate > 75 ? 'var(--success)' : 'var(--danger)'};">
                                    ${attendanceRate}%
                                </div>
                                <span class="text-muted">${presentDays} Present / ${totalDays} Days</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Attendance Grid -->
                <div class="card" style="margin-bottom: 24px;">
                    <h3 style="margin-bottom: 16px;">Recent Attendance History</h3>
                    <div class="flex gap-sm" style="flex-wrap: wrap;">
                        ${attendance.slice(0, 30).map(a => `
                            <div title="${a.date}: ${a.status}" 
                                 class="attendance-dot ${a.status === 'Present' ? 'dot-present' : a.status === 'Absent' ? 'dot-absent' : 'dot-late'}"
                                 style="width: 24px; height: 24px;">
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Exam Results -->
                <div class="card">
                    <h3 style="margin-bottom: 16px;">Exam Report</h3>
                    <div class="table-container">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Exam</th>
                                    <th>Subject</th>
                                    <th>Score</th>
                                    <th>Max Marks</th>
                                    <th>Grade</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${results.length > 0 ? results.map(r => `
                                    <tr>
                                        <td>${r.exam_name}</td>
                                        <td>${r.subject}</td>
                                        <td><b>${r.score}</b></td>
                                        <td>${r.max_marks}</td>
                                        <td><span class="badge ${r.score >= 50 ? 'badge-success' : 'badge-danger'}">
                                            ${r.score >= 90 ? 'A' : r.score >= 70 ? 'B' : r.score >= 50 ? 'C' : 'F'}
                                        </span></td>
                                    </tr>
                                `).join('') : '<tr><td colspan="5" class="text-muted">No exams recorded yet.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },

    async renderClasses(container) {
        const classes = await Store.getClasses();
        container.innerHTML = `
            <div class="fade-in">
                <div class="page-header">
                    <h2>Class Management</h2>
                    <button class="btn btn-primary" onclick="App.showAddClassModal()">
                        <i data-feather="plus"></i> Add Class
                    </button>
                </div>
                <div class="card">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Class Name</th>
                                <th>Assigned Teacher</th>
                                <th>Students</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${classes.map(c => `
                                <tr>
                                    <td><span class="font-bold">${c.name}</span></td>
                                    <td>${c.teacher_name || 'Unassigned'}</td>
                                    <td>-</td>
                                    <td><button class="btn btn-secondary">Edit</button></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    async renderTeachers(container) {
        const teachers = await Store.getTeachers();
        container.innerHTML = `
            <div class="fade-in">
                <div class="page-header">
                    <h2>Staff & Teachers</h2>
                    <button class="btn btn-primary" onclick="App.showAddTeacherModal()">
                        <i data-feather="plus"></i> Add Teacher
                    </button>
                </div>
                <div class="grid grid-cols-2 gap-md">
                    ${teachers.map(t => `
                        <div class="card">
                            <div class="flex items-center gap-md">
                                <div style="width: 48px; height: 48px; background: var(--border); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
                                    <i data-feather="user"></i>
                                </div>
                                <div>
                                    <h4 style="margin-bottom: 4px;">${t.name}</h4>
                                    <span class="badge badge-neutral">${t.subject}</span>
                                </div>
                            </div>
                            <div style="margin-top: 16px; font-size: 0.875rem;" class="text-muted">
                                <i data-feather="phone" style="width: 14px;"></i> ${t.phone}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },

    async renderExams(container) {
        const exams = await Store.getExams();
        container.innerHTML = `
            <div class="fade-in">
                 <div class="page-header">
                    <h2>Exam Management</h2>
                    <button class="btn btn-primary" onclick="App.showAddExamModal()">
                        <i data-feather="plus"></i> Create Exam
                    </button>
                </div>
                <div class="card">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Exam Name</th>
                                <th>Subject</th>
                                <th>Date</th>
                                <th>Max Marks</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${exams.map(e => `
                                <tr>
                                    <td><span class="font-bold">${e.name}</span></td>
                                    <td>${e.subject}</td>
                                    <td>${e.date}</td>
                                    <td>${e.max_marks}</td>
                                    <td><button class="btn btn-secondary">Input Marks</button></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    // --- Action Modals ---


    async showAddStudentModal() {
        const classes = await Store.getClasses();
        let classOptions = '<option value="">Select Grade/Class...</option>';

        if (classes.length === 0) {
            classOptions = '<option value="" disabled>No classes found! Please add a class first.</option>';
        } else {
            classes.forEach(c => {
                classOptions += `<option value="${c.id}">${c.name}</option>`;
            });
        }

        const modal = `
            <div class="card" style="width: 400px;">
                <h3 style="margin-bottom: 20px;">Add New Student</h3>
                <div class="form-group"><input id="stName" placeholder="Full Name" class="form-input"></div>
                <div class="form-group"><input id="stParent" placeholder="Parent Name" class="form-input"></div>
                <div class="form-group"><input id="stPhone" placeholder="Phone" class="form-input"></div>
                <div class="form-group">
                    <select id="stGrade" class="form-input">
                        ${classOptions}
                    </select>
                </div>
                
                <div class="flex justify-between" style="margin-top: 20px">
                    <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
                    ${classes.length > 0
                ? '<button class="btn btn-primary" onclick="App.handleAddStudent()">Save</button>'
                : '<button class="btn btn-disabled" disabled>Add Class First</button>'
            }
                </div>
                ${classes.length === 0 ? '<p class="text-danger" style="margin-top:10px; font-size: 0.9em;">You must create a Class before adding students.</p>' : ''}
            </div>
        `;
        this.openModal(modal);
    },

    async handleAddStudent() {
        const name = document.getElementById('stName').value;
        const parent = document.getElementById('stParent').value;
        const phone = document.getElementById('stPhone').value;
        const gradeId = document.getElementById('stGrade').value;

        if (!name || !gradeId) {
            alert("Please fill in Name and Select a Class");
            return;
        }

        await Store.addStudent({
            fullName: name,
            parentName: parent,
            phone: phone,
            gradeId: parseInt(gradeId),
            enrollmentDate: new Date().toISOString().split('T')[0],
            isActive: true
        });
        this.closeModal();
        this.navigateTo('students');
    },

    async showEditStudentModal(id) {
        const student = await Store.getStudent(id);
        if (!student) return;

        const modal = `
            <div class="card" style="width: 400px;">
                <h3 style="margin-bottom: 20px;">Edit Student</h3>
                <div class="form-group">
                    <label class="form-label">Full Name</label>
                    <input id="editStName" value="${student.full_name}" class="form-input">
                </div>
                <div class="form-group">
                    <label class="form-label">Parent Name</label>
                    <input id="editStParent" value="${student.parent_name}" class="form-input">
                </div>
                <div class="form-group">
                    <label class="form-label">Phone</label>
                    <input id="editStPhone" value="${student.phone}" class="form-input">
                </div>
                <div class="flex justify-between" style="margin-top: 20px">
                    <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
                    <button class="btn btn-primary" onclick="App.handleUpdateStudent(${id})">Update</button>
                </div>
            </div>
        `;
        this.openModal(modal);
    },

    async handleUpdateStudent(id) {
        const fullName = document.getElementById('editStName').value;
        const parentName = document.getElementById('editStParent').value;
        const phone = document.getElementById('editStPhone').value;

        await Store.updateStudent(id, { fullName, parentName, phone });
        this.closeModal();
        this.navigateTo('student_profile', id);
    },

    async showAddClassModal() {
        const teachers = await Store.getTeachers();
        const options = teachers.map(t => `<option value="${t.id}">${t.name} (${t.subject})</option>`).join('');

        const modal = `
            <div class="card" style="width: 400px;">
                <h3 style="margin-bottom: 20px;">Add New Class</h3>
                <div class="form-group">
                    <label class="form-label">Class Name</label>
                    <input id="clsName" placeholder="e.g. Grade 1A" class="form-input">
                </div>
                <div class="form-group">
                    <label class="form-label">Assign Teacher</label>
                    <select id="clsTeacher" class="form-input">
                        <option value="">Select Teacher...</option>
                        ${options}
                    </select>
                </div>
                <div class="flex justify-between" style="margin-top: 20px">
                    <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
                    <button class="btn btn-primary" onclick="App.handleAddClass()">Save</button>
                </div>
            </div>
        `;
        this.openModal(modal);
    },

    async handleAddClass() {
        const name = document.getElementById('clsName').value;
        const teacherId = document.getElementById('clsTeacher').value;
        if (name) {
            await Store.addClass({ name, teacherId: teacherId ? parseInt(teacherId) : null });
            this.closeModal();
            this.navigateTo('classes');
        }
    },

    showAddTeacherModal() {
        const modal = `
            <div class="card" style="width: 400px;">
                <h3 style="margin-bottom: 20px;">Add New Teacher</h3>
                <div class="form-group"><input id="tName" placeholder="Full Name" class="form-input"></div>
                <div class="form-group"><input id="tSubject" placeholder="Subject" class="form-input"></div>
                <div class="form-group"><input id="tPhone" placeholder="Phone" class="form-input"></div>
                <div class="flex justify-between" style="margin-top: 20px">
                    <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
                    <button class="btn btn-primary" onclick="App.handleAddTeacher()">Save</button>
                </div>
            </div>
        `;
        this.openModal(modal);
    },

    async handleAddTeacher() {
        const name = document.getElementById('tName').value;
        const subject = document.getElementById('tSubject').value;
        const phone = document.getElementById('tPhone').value;
        if (name) {
            await Store.addTeacher({ name, subject, phone });
            this.closeModal();
            this.navigateTo('teachers');
        }
    },

    showAddExamModal() {
        const modal = `
            <div class="card" style="width: 400px;">
                <h3 style="margin-bottom: 20px;">Create New Exam</h3>
                <div class="form-group"><input id="exName" placeholder="Exam Name" class="form-input"></div>
                <div class="form-group"><input id="exSubject" placeholder="Subject" class="form-input"></div>
                <div class="form-group"><input id="exDate" type="date" class="form-input"></div>
                <div class="form-group"><input id="exMax" type="number" placeholder="Max Marks" class="form-input"></div>
                <div class="flex justify-between" style="margin-top: 20px">
                    <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
                    <button class="btn btn-primary" onclick="App.handleAddExam()">Save</button>
                </div>
            </div>
        `;
        this.openModal(modal);
    },

    async handleAddExam() {
        const name = document.getElementById('exName').value;
        const subject = document.getElementById('exSubject').value;
        const date = document.getElementById('exDate').value;
        const max = document.getElementById('exMax').value;
        if (name && subject) {
            await Store.addExam({ name, subject, date, maxMarks: max || 100 });
            this.closeModal();
            this.navigateTo('exams');
        }
    },

    async handleSearch(query) {
        const results = await Store.searchStudents(query);
        document.getElementById('studentsTableBody').innerHTML = this.generateStudentRows(results);
    },

    async renderAttendance(container) {
        const students = await Store.getStudents();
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
                                        <td>${s.full_name}</td>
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

    async saveAttendance() {
        const students = await Store.getStudents();
        const date = new Date().toISOString().split('T')[0];
        const records = students.map(s => {
            const radios = document.getElementsByName(`att_${s.id}`);
            let status = 'Present';
            for (const r of radios) {
                if (r.checked) status = r.value;
            }
            return { studentId: s.id, date, status };
        });

        await Store.recordAttendance(records);
        alert("Attendance Saved Successfully!");
        this.navigateTo('dashboard');
    },

    async renderFees(container) {
        const fees = await Store.getFees();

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
                <td>${f.student_name}</td>
                <td>${f.month}</td>
                <td>$${f.amount_due}</td>
                <td>
                    <span class="badge ${f.status === 'Paid' ? 'badge-success' : 'badge-warning'}">
                        ${f.status}
                    </span>
                </td>
                <td>
                    <button class="btn btn-secondary" onclick="App.toggleFee(${f.id}, '${f.status}')">
                        ${f.status === 'Paid' ? 'Mark Unpaid' : 'Mark Paid'}
                    </button>
                </td>
            </tr>
        `).join('');
    },

    async toggleFee(id, currentStatus) {
        await Store.toggleFeeStatus(id, currentStatus);
        const fees = await Store.getFees();
        document.getElementById('feesTableBody').innerHTML = this.generateFeeRows(fees);
    }
};

App.init();
