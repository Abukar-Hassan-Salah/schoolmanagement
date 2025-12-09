const Store = {
    data: {
        students: [],
        fees: [],
        attendance: []
    },

    init() {
        const stored = localStorage.getItem('dugsiga_data');
        if (stored) {
            this.data = JSON.parse(stored);
        } else {
            this.seedData();
        }
    },

    save() {
        localStorage.setItem('dugsiga_data', JSON.stringify(this.data));
    },

    seedData() {
        // Seed Students
        const names = [
            "Ahmed Hassan", "Fatima Ali", "Mohamed Abdi", "Safio Yasin",
            "Ibrahim Farah", "Ayan Gedi", "Khadija Omar"
        ];

        this.data.students = names.map((name, index) => ({
            id: index + 1,
            fullName: name,
            grade: "Grade " + (8 + (index % 4)),
            parentName: name.split(" ")[1] + " Parent",
            phone: "+252 61 " + Math.floor(1000000 + Math.random() * 9000000),
            enrollmentDate: new Date().toISOString().split('T')[0],
            isActive: true
        }));

        // Seed Attendance (Last 7 Days)
        const today = new Date();
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            this.data.students.forEach(student => {
                // Random status: 80% Present, 10% Absent, 10% Late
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

        this.save();
    },

    // --- Students ---
    getStudents() {
        return this.data.students;
    },

    addStudent(student) {
        student.id = Date.now();
        student.isActive = true;
        this.data.students.push(student);
        this.save();
    },

    searchStudents(query) {
        const lowerQuery = query.toLowerCase();
        return this.data.students.filter(s =>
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
        return this.data.attendance.filter(a => a.studentId === studentId);
    },

    recordAttendance(records) {
        // records: Array of { studentId, date, status }
        records.forEach(record => {
            // Remove existing record for same day/student if exists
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

    getDashboardStats() {
        const totalStudents = this.data.students.length;

        let totalRevenue = 0;
        this.data.fees.forEach(f => {
            if (f.status === "Paid") totalRevenue += f.amountPaid;
        });

        const today = new Date().toISOString().split('T')[0];
        const todayAttendance = this.data.attendance.filter(a => a.date === today);

        // Calculate counts
        const present = todayAttendance.filter(a => a.status === 'Present').length;
        const absent = todayAttendance.filter(a => a.status === 'Absent').length;
        const late = todayAttendance.filter(a => a.status === 'Late').length;

        // If no attendance taken today yet, absent = total students (technically) 
        // OR we just show 0 for everything. Let's show what we have.

        return {
            totalStudents,
            totalRevenue,
            attendanceToday: { present, absent, late }
        };
    }
};

Store.init();
