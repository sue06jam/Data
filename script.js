document.addEventListener('DOMContentLoaded', function() {
    const GOOGLE_SHEETS_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbze0Ekij4Tg-r1xocB2wc6UPqbWBIg7zfkNmX0oFUHmamrpaLI3BAOEOMEgvdD9OsNx/exec';

    let students = [
        { id: 'UA2020123', fullName: 'Alex Chen', course: 'Computer Science', yearLevel: 2, age: 20 },
        { id: 'UA2020456', fullName: 'Jordan Rivera', course: 'Mechanical Eng', yearLevel: 3, age: 22 },
        { id: 'UA2020789', fullName: 'Taylor Kim', course: 'Business Admin', yearLevel: 1, age: 19 }
    ];

    let editingId = null;
    let searchTerm = '';

    const managementDiv = document.getElementById('management-section');
    const exitDiv = document.getElementById('exit-section');
    const tbody = document.getElementById('tableBody');
    const studentCountSpan = document.getElementById('studentCount');
    const navCountSpan = document.getElementById('navCount');
    const syncStatusDiv = document.getElementById('syncStatus');
    const idInput = document.getElementById('studentId');
    const nameInput = document.getElementById('fullName');
    const courseInput = document.getElementById('course');
    const yearInput = document.getElementById('yearLevel');
    const ageInput = document.getElementById('age');
    const addBtn = document.getElementById('addBtn');
    const cancelBtn = document.getElementById('cancelEditBtn');
    const searchBtn = document.getElementById('searchBtn');
    const showAllBtn = document.getElementById('showAllBtn');
    const exitBtn = document.getElementById('exitBtn');
    const restartBtn = document.getElementById('restartBtn');
    const searchInput = document.getElementById('searchInput');

    async function sendToGoogleSheets(studentData) {
        try {
            syncStatusDiv.innerHTML = '🔄 Syncing to Google Sheets...';
            syncStatusDiv.className = 'syncing';
            
            await fetch(GOOGLE_SHEETS_WEBAPP_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(studentData)
            });
            
            syncStatusDiv.innerHTML = '✅ Synced to Google Sheets!';
            syncStatusDiv.className = 'synced';
            
            setTimeout(() => {
                syncStatusDiv.innerHTML = '';
                syncStatusDiv.className = '';
            }, 3000);
            
        } catch (error) {
            console.error('Error sending to Google Sheets:', error);
            syncStatusDiv.innerHTML = '❌ Failed to sync to Google Sheets';
            syncStatusDiv.className = 'error';
            
            setTimeout(() => {
                syncStatusDiv.innerHTML = '';
                syncStatusDiv.className = '';
            }, 3000);
        }
    }

    function clearForm() {
        idInput.value = '';
        nameInput.value = '';
        courseInput.value = '';
        yearInput.value = '1';
        ageInput.value = '18';
        idInput.disabled = false;
        nameInput.disabled = false;
        editingId = null;
        addBtn.textContent = '➕ ADD STUDENT';
    }

    function loadStudentForEdit(student) {
        idInput.value = student.id;
        nameInput.value = student.fullName;
        courseInput.value = student.course;
        yearInput.value = student.yearLevel;
        ageInput.value = student.age;
        idInput.disabled = true;
        nameInput.disabled = true;
        editingId = student.id;
        addBtn.textContent = '✏️ UPDATE STUDENT';
    }

    function escapeHtml(unsafe) {
        if (unsafe === undefined || unsafe === null) return '';
        return String(unsafe)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function updateCounts() {
        const count = students.length;
        studentCountSpan.textContent = `${count} record${count !== 1 ? 's' : ''}`;
        navCountSpan.textContent = `${count} record${count !== 1 ? 's' : ''}`;
    }

    function render() {
        let filtered = students;
        if (searchTerm.trim() !== '') {
            const term = searchTerm.trim().toLowerCase();
            filtered = students.filter(s => 
                s.id.toLowerCase().includes(term) || 
                s.fullName.toLowerCase().includes(term)
            );
        }

        if (filtered.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="empty-message">✨ No student records found ✨</td></tr>`;
        } else {
            let html = '';
            filtered.forEach(s => {
                html += `<tr>
                    <td><strong>${escapeHtml(s.id)}</strong></td>
                    <td>${escapeHtml(s.fullName)}</td>
                    <td>${escapeHtml(s.course)}</td>
                    <td>${escapeHtml(s.yearLevel)}</td>
                    <td>${escapeHtml(s.age)}</td>
                    <td class="action-cell">
                        <button class="small-btn edit-btn" data-id="${escapeHtml(s.id)}">✎ edit</button>
                        <button class="small-btn delete-btn" data-id="${escapeHtml(s.id)}">✕ delete</button>
                    </td>
                </tr>`;
            });
            tbody.innerHTML = html;
        }

        updateCounts();

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                const student = students.find(s => s.id === id);
                if (student) loadStudentForEdit(student);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                deleteStudentById(id);
            });
        });
    }

    function deleteStudentById(id) {
        if (confirm('Delete this student record?')) {
            students = students.filter(s => s.id !== id);
            if (editingId === id) clearForm();
            render();
        }
    }

    async function handleAddUpdate() {
        const idVal = idInput.value.trim();
        const nameVal = nameInput.value.trim();
        const courseVal = courseInput.value.trim();
        const yearVal = parseInt(yearInput.value, 10);
        const ageVal = parseInt(ageInput.value, 10);

        if (!idVal || !nameVal || !courseVal || isNaN(yearVal) || isNaN(ageVal)) {
            alert('❌ Please fill in all fields correctly.');
            return;
        }
        if (yearVal < 1 || yearVal > 6) { 
            alert('Year level must be between 1 and 6.'); 
            return; 
        }
        if (ageVal < 15 || ageVal > 100) { 
            alert('Age must be between 15 and 100.'); 
            return; 
        }

        if (editingId) {
            const index = students.findIndex(s => s.id === editingId);
            if (index === -1) {
                alert('Student record not found.');
                clearForm();
                render();
                return;
            }
            students[index].course = courseVal;
            students[index].yearLevel = yearVal;
            students[index].age = ageVal;
            clearForm();
            render();
        } else {
            if (students.some(s => s.id === idVal)) {
                alert(`Student ID "${idVal}" already exists.`);
                return;
            }
            
            const newStudent = {
                id: idVal,
                fullName: nameVal,
                course: courseVal,
                yearLevel: yearVal,
                age: ageVal
            };
            
            students.push(newStudent);
            clearForm();
            render();
            
            await sendToGoogleSheets(newStudent);
        }
    }

    addBtn.addEventListener('click', handleAddUpdate);
    cancelBtn.addEventListener('click', clearForm);
    searchBtn.addEventListener('click', () => {
        searchTerm = searchInput.value;
        render();
    });
    showAllBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchTerm = '';
        render();
    });
    exitBtn.addEventListener('click', () => {
        students = [];
        clearForm();
        searchTerm = '';
        searchInput.value = '';
        managementDiv.style.display = 'none';
        exitDiv.style.display = 'flex';
    });
    restartBtn.addEventListener('click', () => {
        students = [
            { id: 'UA2020123', fullName: 'Alex Chen', course: 'Computer Science', yearLevel: 2, age: 20 },
            { id: 'UA2020456', fullName: 'Jordan Rivera', course: 'Mechanical Eng', yearLevel: 3, age: 22 },
            { id: 'UA2020789', fullName: 'Taylor Kim', course: 'Business Admin', yearLevel: 1, age: 19 }
        ];
        clearForm();
        searchTerm = '';
        searchInput.value = '';
        managementDiv.style.display = 'block';
        exitDiv.style.display = 'none';
        render();
    });
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchBtn.click();
    });
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') e.preventDefault();
        });
    });

    render();
});