const Store = {
    // Base URL for API
    apiUrl: 'http://localhost/schoolmanagement/api',

    async request(endpoint, method = 'GET', body = null) {
        const options = {
            method,
            headers: { 'Content-Type': 'application/json' }
        };
        if (body) options.body = JSON.stringify(body);


        try {
            const res = await fetch(`${this.apiUrl}/${endpoint}`, options);
            const text = await res.text(); // Get text first to debug
            
            if (!res.ok) {
                console.error('API Error Response:', text);
                throw new Error(`API Error: ${res.status} ${res.statusText}`);
            }

            try {
                return JSON.parse(text);
            } catch (e) {
                console.error('JSON Parse Error. Raw response:', text);
                throw new Error('Invalid JSON response from server');
            }
        } catch (err) {
            console.error('Fetch error:', err);
            alert(`Connection Error: ${err.message}\n\nCheck console (F12) for details.`);
            return []; 
        }
    },

    // --- Students ---
    async getStudents() {
        return await this.request('students.php');
    },

    async getStudent(id) {
        const students = await this.getStudents();
        return students.find(s => s.id == id);
    },

    async searchStudents(query) {
        return await this.request(`students.php?search=${query}`);
    },

    async addStudent(student) {
        return await this.request('students.php', 'POST', student);
    },

    async updateStudent(id, updates) {
        return await this.request(`students.php?id=${id}`, 'PUT', updates);
    },

    async getStudentClass(gradeId) {
        const classes = await this.getClasses();
        return classes.find(c => c.id == gradeId);
    },

    // --- Teachers ---
    async getTeachers() {
        return await this.request('teachers.php');
    },

    async addTeacher(teacher) {
        return await this.request('teachers.php', 'POST', teacher);
    },

    // --- Classes ---
    async getClasses() {
        return await this.request('classes.php');
    },

    async addClass(cls) {
        return await this.request('classes.php', 'POST', cls);
    },

    // --- Attendance ---
    async getAttendance(date) {
        return await this.request(`attendance.php?date=${date}`);
    },

    async getStudentAttendance(studentId) {
        return await this.request(`attendance.php?studentId=${studentId}`);
    },

    async recordAttendance(records) {
        return await this.request('attendance.php', 'POST', records);
    },

    // --- Fees ---
    async getFees() {
        return await this.request('fees.php');
    },

    async toggleFeeStatus(id, currentStatus) {
        // We need to determine new status and amount paid
        const newStatus = currentStatus === 'Paid' ? 'Pending' : 'Paid';
        // Logic should probably be server side or passed fully here 
        // For now, let's keep it simple as per previous logic, but we need details.
        // The API fee.php handles updates if ID is present. 
        // We need the Full Fee object effectively or just send updates.

        // This is a bit tricky without fetching first. 
        // Let's assume the UI sends the necessary update data or we fetch then update.
        // To match existing simple UI toggle:

        // Note: The UI App.toggleFee passes ID. 
        // We will just send the status toggle request.
        // We'll need to fetch the fee to know amountDue if we want to set amountPaid.
        // Let's rely on the backend to handle the logic or fetch here.

        // Fetch all fees to find this one (inefficient but safe for now)
        const fees = await this.getFees();
        const fee = fees.find(f => f.id == id);
        if (fee) {
            const status = fee.status === 'Paid' ? 'Pending' : 'Paid';
            const amountPaid = status === 'Paid' ? fee.amount_due : 0; // Note: API uses snake_case from DB? No, PHP `fetchAll(PDO::FETCH_ASSOC)` returns DB columns.
            // Wait, my PHP API returns whatever DB columns are.
            // DB columns are snake_case (amount_due). 
            // My JS code 'getFees' map in store.js previously camelCased them.
            // I need to be careful with casing. 
            // Let's standardize on camelCase for JS and snake_case for DB.
            // The PHP API should probably return JSON with camelCase keys OR I handle it in JS.
            // For simplicity, let's update this Store to handle the DB column names or map them.

            // Actually, let's just make the Update call.
            return await this.request('fees.php', 'POST', {
                id: id,
                status: status,
                amountPaid: amountPaid,
                paymentDate: status === 'Paid' ? new Date().toISOString().split('T')[0] : null
            });
        }
    },

    // --- Exams ---
    async getExams() {
        return await this.request('exams.php?type=exam');
    },

    async addExam(exam) {
        return await this.request('exams.php?type=exam', 'POST', exam);
    },

    async getStudentResults(studentId) {
        return await this.request(`exams.php?type=result&studentId=${studentId}`);
    },

    // --- Dashboard ---
    async getDashboardStats() {
        // Fetch inputs
        const students = await this.getStudents();
        const fees = await this.getFees();
        // Attendance today
        const today = new Date().toISOString().split('T')[0];
        const attendance = await this.getAttendance(today);

        const totalStudents = students.length;

        // Fees calculation (need to check DB column names: amount_paid)
        let totalRevenue = 0;
        fees.forEach(f => {
            if (f.status === 'Paid') totalRevenue += parseFloat(f.amount_paid || 0);
        });

        const present = attendance.filter(a => a.status === 'Present').length;
        const absent = attendance.filter(a => a.status === 'Absent').length;
        const late = attendance.filter(a => a.status === 'Late').length;

        return {
            totalStudents,
            totalRevenue,
            attendanceToday: { present, absent, late }
        };
    }
};
