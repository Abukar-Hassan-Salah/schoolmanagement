const Store = {
    data: {
        students: [],
        fees: [],
        attendance: [],
        teachers: [],
        classes: [],
        exams: [],
        examResults: []
    },

    init() {
        const stored = localStorage.getItem('dugsiga_data');
        if (stored) {
            this.data = JSON.parse(stored);
            // Migration check: ensure new arrays exist if loading old data
            if (!this.data.teachers) this.data.teachers = [];
            if (!this.data.classes) this.data.classes = [];
            if (!this.data.exams) this.data.exams = [];
            if (!this.data.examResults) this.data.examResults = [];
        } else {
            this.seedData();
        }
    },

    save() {
        localStorage.setItem('dugsiga_data', JSON.stringify(this.data));
    },

    seedData() {
        // Seed Teachers
        const teacherNames = ["Ali Maalim", "Hawa Jama", "Yusuf Ahmed", "Sarah Hassan"];
        const subjects = ["Mathematics", "Science", "History", "English"];

        this.data.teachers = teacherNames.map((name, i) => ({
            id: i + 1,
            name: name,
            subject: subjects[i],
            phone: "+252 61 " + Math.floor(8000000 + Math.random() * 900000)
        }));

        // Seed Classes
        this.data.classes = [
            { id: 1, name: "Grade 8A", teacherId: 1 },
            { id: 2, name: "Grade 8B", teacherId: 2 },
            { id: 3, name: "Grade 7A", teacherId: 3 }
        ];

        // Seed Students
        const names = [
            "Ahmed Hassan", "Fatima Ali", "Mohamed Abdi", "Safio Yasin",
            "Ibrahim Farah", "Ayan Gedi", "Khadija Omar", "Abdi Rashid",
            "Zahra Yusuf", "Omar Bile"
        ];

        this.data.students = names.map((name, index) => ({
            id: index + 1,
            fullName: name,
            gradeId: (index % 3) + 1, // Store ID instead of string
            parentName: name.split(" ")[1] + " Parent",
            phone: "+252 61 " + Math.floor(1000000 + Math.random() * 9000000),
            enrollmentDate: new Date().toISOString().split('T')[0],
            isActive: true
        }));

        // Seed Attendance (Last 14 Days)
        const today = new Date();
        for (let i = 0; i < 14; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            this.data.students.forEach(student => {
                const rand = Math.random();
                let status = "Present";
                if (rand > 0.9) status = "Absent";
                else if (rand > 0.8) status = "Late";

                this.data.attendance.push({
                    studentId: student.id,
                    date: dateStr,
                    status: status
                });
            });
        }

        // Seed Fees
        this.data.students.forEach(student => {
            this.data.fees.push({
                id: Date.now() + Math.random(),
                studentId: student.id,
                month: "December 2025",
                amountDue: 50,
                amountPaid: Math.random() > 0.5 ? 50 : 0,
                status: Math.random() > 0.5 ? "Paid" : "Pending",
                paymentDate: Math.random() > 0.5 ? new Date().toISOString().split('T')[0] : null
            });
        });

        // Seed Exams
        this.data.exams = [
            { id: 1, name: "Midterm Math", date: "2025-11-15", subject: "Mathematics", maxMarks: 100 },
            { id: 2, name: "Midterm Science", date: "2025-11-20", subject: "Science", maxMarks: 100 }
        ];

        // Seed Exam Results
        this.data.students.forEach(student => {
            this.data.exams.forEach(exam => {
                this.data.examResults.push({
                    id: Date.now() + Math.random(),
                    examId: exam.id,
                    studentId: student.id,
                    score: Math.floor(50 + Math.random() * 50)
                });
            });
        });

        this.save();
    },

    // --- Helpers ---
    getStudent(id) {
        return this.data.students.find(s => s.id === parseInt(id));
    },

    getStudentClass(gradeId) {
        return this.data.classes.find(c => c.id === gradeId);
    },

    getStudents() {
        return this.data.students.map(s => {
            const cls = this.data.classes.find(c => c.id === s.gradeId);
            return { ...s, grade: cls ? cls.name : 'Unassigned' };
        });
    },

    addStudent(student) {
        student.id = Date.now();
        student.isActive = true;
        this.data.students.push(student);
        this.save();
    },

    searchStudents(query) {
        const lowerQuery = query.toLowerCase();
        return this.getStudents().filter(s =>
            s.fullName.toLowerCase().includes(lowerQuery) ||
            s.id.toString().includes(lowerQuery)
        );
    },

    // --- Fees ---
    getFees() {
        return this.data.fees.map(fee => {
            const student = this.data.students.find(s => s.id === fee.studentId);
            return { ...fee, studentName: student ? student.fullName : 'Unknown' };
        });
    },

    toggleFeeStatus(id) {
        const fee = this.data.fees.find(f => f.id === id);
        if (fee) {
            if (fee.status === "Paid") {
                fee.status = "Pending";
                fee.amountPaid = 0;
                fee.paymentDate = null;
            } else {
                fee.status = "Paid";
                fee.amountPaid = fee.amountDue;
                fee.paymentDate = new Date().toISOString().split('T')[0];
            }
            this.save();
        }
    },

    // --- Attendance ---
    getAttendance(date) {
        return this.data.attendance.filter(a => a.date === date);
    },

    getStudentAttendance(studentId) {
        return this.data.attendance.filter(a => a.studentId === parseInt(studentId)).sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    recordAttendance(records) {
        records.forEach(record => {
            const existingIndex = this.data.attendance.findIndex(
                a => a.studentId === record.studentId && a.date === record.date
            );
            if (existingIndex > -1) {
                this.data.attendance.splice(existingIndex, 1);
            }
            this.data.attendance.push(record);
        });
        this.save();
    },

    // --- Teachers & Classes ---
    getTeachers() { return this.data.teachers; },

    addTeacher(teacher) {
        teacher.id = Date.now();
        this.data.teachers.push(teacher);
        this.save();
    },

    getClasses() {
        return this.data.classes.map(c => {
            const teacher = this.data.teachers.find(t => t.id == c.teacherId);
            return { ...c, teacherName: teacher ? teacher.name : 'Unassigned' };
        });
    },

    addClass(cls) {
        cls.id = Date.now();
        this.data.classes.push(cls);
        this.save();
    },

    // --- Exams ---
    getExams() { return this.data.exams; },

    addExam(exam) {
        exam.id = Date.now();
        this.data.exams.push(exam);
        this.save();
    },

    getStudentResults(studentId) {
        return this.data.examResults
            .filter(r => r.studentId === parseInt(studentId))
            .map(r => {
                const exam = this.data.exams.find(e => e.id === r.examId);
                return { ...r, examName: exam?.name, subject: exam?.subject, maxMarks: exam?.maxMarks };
            });
    },

    // --- Student Updates ---
    updateStudent(id, updates) {
        const index = this.data.students.findIndex(s => s.id === parseInt(id));
        if (index > -1) {
            this.data.students[index] = { ...this.data.students[index], ...updates };
            this.save();
        }
    },

    getDashboardStats() {
        const totalStudents = this.data.students.length;

        let totalRevenue = 0;
        this.data.fees.forEach(f => {
            if (f.status === "Paid") totalRevenue += f.amountPaid;
        });

        const today = new Date().toISOString().split('T')[0];
        const todayAttendance = this.data.attendance.filter(a => a.date === today);

        const present = todayAttendance.filter(a => a.status === 'Present').length;
        const absent = todayAttendance.filter(a => a.status === 'Absent').length;
        const late = todayAttendance.filter(a => a.status === 'Late').length;

        return {
            totalStudents,
            totalRevenue,
            attendanceToday: { present, absent, late }
        };
    }
};

Store.init();
