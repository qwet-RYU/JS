const STORAGE_KEY = 'students';

let students = [];
let editingStudentId = null;

// Ambil elemen HTML
const studentForm = document.getElementById('studentForm');
const studentName = document.getElementById('studentName');
const studentScore = document.getElementById('studentScore');
const studentList = document.getElementById('studentList');
const totalStudentsElement = document.getElementById('totalStudents');
const averageScoreElement = document.getElementById('averageScore');
const alertMessage = document.getElementById('alertMessage');
const submitButton = studentForm.querySelector('button[type="submit"]');

// Ambil data dari LocalStorage
function loadStudents() {
  const savedStudents = localStorage.getItem(STORAGE_KEY);

  if (savedStudents) {
    students = JSON.parse(savedStudents);
  } else {
    students = [];
  }
}

// Simpan data ke LocalStorage
function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

// Tampilkan pesan
function showAlert(message, type = 'success') {
  alertMessage.textContent = message;
  alertMessage.hidden = false;
  alertMessage.className = `alert-message ${type}`;

  setTimeout(() => {
    alertMessage.hidden = true;
    alertMessage.textContent = '';
  }, 3000);
}

// Tampilkan daftar siswa
function renderStudentList() {
  studentList.innerHTML = '';

  if (students.length === 0) {
    studentList.innerHTML = `
      <div class="empty">📭 Belum ada data siswa.</div>
    `;
    return;
  }

  for (let i = 0; i < students.length; i++) {
    const student = students[i];

    const studentItem = document.createElement('div');
    studentItem.className = 'student-item';

    studentItem.innerHTML = `
      <div class="student-name">
        <span class="student-number">${i + 1}.</span>
        ${student.name}
      </div>

      <div class="score">${student.score}</div>

      <div class="action-buttons">
        <button
          class="edit-btn"
          type="button"
          data-id="${student.id}"
        >
          ✏️ Ubah
        </button>

        <button
          class="delete-btn"
          type="button"
          data-id="${student.id}"
        >
          🗑️ Hapus
        </button>
      </div>
    `;

    studentList.appendChild(studentItem);
  }
}

// Update total dan rata-rata
function updateStats() {
  const totalStudents = students.length;
  let totalScore = 0;

  for (let i = 0; i < students.length; i++) {
    totalScore += Number(students[i].score);
  }

  let averageScore = 0;

  if (totalStudents > 0) {
    averageScore = totalScore / totalStudents;
  }

  totalStudentsElement.textContent = totalStudents;
  averageScoreElement.textContent = averageScore;
}

// Reset form dan mode edit
function resetForm() {
  studentForm.reset();
  editingStudentId = null;
  submitButton.textContent = '➕ Tambah Siswa';
}

// Tambah atau update student
function handleFormSubmit(event) {
  event.preventDefault();

  const name = studentName.value.trim();
  const score = Number(studentScore.value);

  if (name === '') {
    showAlert('Nama siswa wajib diisi.', 'error');
    return;
  }

  if (
    studentScore.value === '' ||
    Number.isNaN(score) ||
    score < 0 ||
    score > 100
  ) {
    showAlert('Nilai harus berupa angka 0 sampai 100.', 'error');
    return;
  }

  // Mode update
  if (editingStudentId !== null) {
    const studentIndex = students.findIndex(
      student => student.id === editingStudentId
    );

    if (studentIndex === -1) {
      showAlert('Data siswa tidak ditemukan.', 'error');
      resetForm();
      return;
    }

    students[studentIndex].name = name;
    students[studentIndex].score = score;

    saveStudents();
    renderStudentList();
    updateStats();
    resetForm();

    showAlert(`Data siswa ${name} berhasil diperbarui.`);
    return;
  }

  // Mode tambah
  const newStudent = {
    id: Date.now(),
    name: name,
    score: score
  };

  students.push(newStudent);

  saveStudents();
  renderStudentList();
  updateStats();
  resetForm();

  showAlert(`Data siswa ${name} berhasil ditambahkan.`);
}

// Masukkan data student ke form
function editStudent(id) {
  const student = students.find(student => student.id === id);

  if (!student) {
    showAlert('Data siswa tidak ditemukan.', 'error');
    return;
  }

  studentName.value = student.name;
  studentScore.value = student.score;
  editingStudentId = student.id;
  submitButton.textContent = '💾 Update Siswa';

  studentName.focus();
}

// Hapus student
function deleteStudent(id) {
  const student = students.find(student => student.id === id);

  if (!student) {
    showAlert('Data siswa tidak ditemukan.', 'error');
    return;
  }

  const confirmed = confirm(
    `Apakah kamu yakin ingin menghapus siswa ${student.name}?`
  );

  if (!confirmed) {
    return;
  }

  students = students.filter(student => student.id !== id);

  saveStudents();
  renderStudentList();
  updateStats();

  if (editingStudentId === id) {
    resetForm();
  }

  showAlert(`Data siswa ${student.name} berhasil dihapus.`);
}

// Event submit form
studentForm.addEventListener('submit', handleFormSubmit);

// Event tombol Ubah dan Hapus
studentList.addEventListener('click', event => {
  const clickedButton = event.target.closest('button');

  if (!clickedButton) {
    return;
  }

  const id = Number(clickedButton.dataset.id);

  if (clickedButton.classList.contains('edit-btn')) {
    editStudent(id);
  }

  if (clickedButton.classList.contains('delete-btn')) {
    deleteStudent(id);
  }
});

// Inisialisasi aplikasi
loadStudents();
renderStudentList();
updateStats();