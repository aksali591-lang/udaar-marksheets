// ==================== DEFAULT DATA & STATE ====================
const DEFAULT_SUBJECTS = [
  { id: 'sub1', name: 'English', total: 100 },
  { id: 'sub2', name: 'Urdu', total: 100 },
  { id: 'sub3', name: 'Math', total: 100 },
  { id: 'sub4', name: 'Science', total: 100 },
  { id: 'sub5', name: 'Computer', total: 100 },
  { id: 'sub6', name: 'Islamiat', total: 100 },
  { id: 'sub7', name: 'Chemistry', total: 100 },
  { id: 'sub8', name: 'Physics', total: 100 },
  { id: 'sub9', name: 'Pak Studies', total: 100 }
];

const DEFAULT_STUDENT = {
  id: 'stu1',
  name: 'Aks Ali',
  father: 'Muhammad Ali',
  roll: 'UA-2026-01',
  studentClass: '10th',
  section: 'Section A',
  date: '2026-12-13',
  photo: 'https://ui-avatars.com/api/?name=Aks+Ali&background=d8d0f0&color=4a3f78&size=200',
  marks: {
    sub1: 86,
    sub2: 84,
    sub3: 92,
    sub4: 85,
    sub5: 95,
    sub6: 88,
    sub7: 80,
    sub8: 82,
    sub9: 73
  }
};

let subjects = JSON.parse(localStorage.getItem('udaar_subjects')) || [...DEFAULT_SUBJECTS];
let students = JSON.parse(localStorage.getItem('udaar_students')) || [DEFAULT_STUDENT];
let activeStudentId = localStorage.getItem('udaar_active_student') || students[0].id;
let instituteName = localStorage.getItem('udaar_institute') || 'Udaar Academy Digital Hala Campus';
let isSignupMode = false;

function saveState() {
  localStorage.setItem('udaar_subjects', JSON.stringify(subjects));
  localStorage.setItem('udaar_students', JSON.stringify(students));
  localStorage.setItem('udaar_active_student', activeStudentId);
  localStorage.setItem('udaar_institute', instituteName);
}

// ==================== AUTH & NAVIGATION ====================
const loginScreen = document.getElementById('login-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const loginForm = document.getElementById('login-form');
const toggleSignup = document.getElementById('toggle-signup');
const authHeading = document.getElementById('auth-heading');
const authBtn = document.getElementById('auth-btn');
const loginError = document.getElementById('login-error');

toggleSignup.addEventListener('click', () => {
  isSignupMode = !isSignupMode;
  authHeading.textContent = isSignupMode ? 'Create Portal Account' : 'Udaar Academy';
  authBtn.textContent = isSignupMode ? 'Sign Up' : 'Login';
  toggleSignup.textContent = isSignupMode ? 'Login' : 'Sign Up';
  loginError.textContent = '';
});

document.getElementById('forgot-link').addEventListener('click', () => {
  alert('Default Demo Login:\nUsername: admin\nPassword: 1234');
});

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const user = document.getElementById('login-username').value.trim();
  const pass = document.getElementById('login-password').value.trim();

  if (isSignupMode) {
    if (user.length < 3 || pass.length < 3) {
      loginError.textContent = 'Username & password must be at least 3 characters.';
      return;
    }
    localStorage.setItem('udaar_admin_user', JSON.stringify({ user, pass }));
    isSignupMode = false;
    authHeading.textContent = 'Udaar Academy';
    authBtn.textContent = 'Login';
    toggleSignup.textContent = 'Sign Up';
    loginError.style.color = '#279b56';
    loginError.textContent = 'Account created! Please login now.';
    return;
  }

  const savedUser = JSON.parse(localStorage.getItem('udaar_admin_user'));
  const validDefault = (user === 'admin' && pass === '1234');
  const validCustom = savedUser && (user === savedUser.user && pass === savedUser.pass);

  if (validDefault || validCustom) {
    sessionStorage.setItem('udaar_logged_in', 'true');
    showDashboard();
  } else {
    loginError.style.color = '#e74c3c';
    loginError.textContent = 'Invalid username or password (Try admin / 1234)';
  }
});

document.getElementById('logout-btn').addEventListener('click', () => {
  sessionStorage.removeItem('udaar_logged_in');
  dashboardScreen.classList.add('hidden');
  loginScreen.classList.remove('hidden');
  closeSidebar();
});

// Mobile Sidebar Drawer Controls
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');

function openSidebar() {
  sidebar.classList.add('open');
  sidebarOverlay.classList.remove('hidden');
}

function closeSidebar() {
  sidebar.classList.remove('open');
  sidebarOverlay.classList.add('hidden');
}

mobileMenuToggle.addEventListener('click', () => {
  if (sidebar.classList.contains('open')) {
    closeSidebar();
  } else {
    openSidebar();
  }
});

sidebarOverlay.addEventListener('click', closeSidebar);

// Tab Switching
const tabTitles = {
  'profile-tab': 'Student Profile',
  'entry-tab': 'Add / Edit Marks',
  'students-tab': 'All Students',
  'subjects-tab': 'Subjects Setup',
  'preview-tab': 'Marksheet Preview',
  'settings-tab': 'Campus Settings'
};

function switchTab(tabId) {
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.add('hidden');
    panel.classList.remove('active');
  });
  document.querySelectorAll('.menu-item[data-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });

  const target = document.getElementById(tabId);
  if (target) {
    target.classList.remove('hidden');
    target.classList.add('active');
  }
  document.getElementById('page-title').textContent = tabTitles[tabId] || 'Dashboard';
  closeSidebar();

  if (tabId === 'preview-tab') {
    renderMarksheetPreview();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.menu-item[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('quick-preview-top').addEventListener('click', openFullMarksheet);

function openFullMarksheet() {
  switchTab('preview-tab');
}

// ==================== CALCULATIONS & RENDERING ====================
function getActiveStudent() {
  return students.find(s => s.id === activeStudentId) || students[0];
}

function calculateGrade(percent) {
  if (percent >= 80) return 'A+';
  if (percent >= 70) return 'A';
  if (percent >= 60) return 'B';
  if (percent >= 50) return 'C';
  if (percent >= 33) return 'D';
  return 'F';
}

function calculateStudentResult(student) {
  let totalMax = 0;
  let totalObtained = 0;
  let anySubjectFailed = false;

  subjects.forEach(sub => {
    const max = Number(sub.total) || 100;
    const obt = Number(student.marks[sub.id] ?? 0);
    const passMark = Math.ceil(max * 0.33);
    totalMax += max;
    totalObtained += obt;
    if (obt < passMark) anySubjectFailed = true;
  });

  const percent = totalMax > 0 ? ((totalObtained / totalMax) * 100) : 0;
  const passed = !anySubjectFailed && percent >= 33;
  const grade = passed ? calculateGrade(percent) : 'F';

  return {
    totalMax,
    totalObtained,
    percent: percent.toFixed(2),
    grade,
    passed
  };
}

function renderProfileAndSummary() {
  const stu = getActiveStudent();
  if (!stu) return;

  const res = calculateStudentResult(stu);

  document.getElementById('display-photo').src = stu.photo;
  document.getElementById('display-name').textContent = stu.name;
  document.getElementById('display-roll').textContent = stu.roll;
  document.getElementById('display-father').textContent = stu.father;
  document.getElementById('display-class').textContent = `${stu.studentClass} - ${stu.section}`;
  document.getElementById('display-date').textContent = stu.date;

  document.getElementById('summary-obtained').textContent = res.totalObtained;
  document.getElementById('summary-total').textContent = res.totalMax;
  document.getElementById('summary-percent').textContent = `${res.percent}%`;
  document.getElementById('summary-grade').textContent = `Grade: ${res.grade}`;
  document.getElementById('summary-status').textContent = res.passed ? 'PASSED' : 'FAILED';

  const timeline = document.getElementById('profile-marks-timeline');
  timeline.innerHTML = '';

  subjects.forEach(sub => {
    const obt = Number(stu.marks[sub.id] ?? 0);
    const max = Number(sub.total) || 100;
    const passMark = Math.ceil(max * 0.33);
    const isPass = obt >= passMark;

    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
      <div class="timeline-left">
        <div class="timeline-icon"><i class="fa-solid fa-book"></i></div>
        <div>
          <strong>${sub.name}</strong>
          <div style="font-size:12px;color:#666;">Obtained: <strong>${obt}</strong> / ${max}</div>
        </div>
      </div>
      <span class="status-pill ${isPass ? 'status-pass' : 'status-fail'}">
        ${isPass ? 'Pass' : 'Fail'}
      </span>
    `;
    timeline.appendChild(item);
  });

  document.getElementById('subject-count-badge').textContent = subjects.length;
  document.getElementById('student-count-badge').textContent = students.length;
}

// ==================== ENTRY FORM ====================
function loadStudentIntoForm(student) {
  document.getElementById('edit-student-id').value = student ? student.id : '';
  document.getElementById('inp-name').value = student ? student.name : '';
  document.getElementById('inp-father').value = student ? student.father : '';
  document.getElementById('inp-roll').value = student ? student.roll : `UA-2026-0${students.length + 1}`;
  document.getElementById('inp-class').value = student ? student.studentClass : '10th';
  document.getElementById('inp-section').value = student ? student.section : 'Section A';
  document.getElementById('inp-date').value = student ? student.date : new Date().toISOString().split('T')[0];

  const container = document.getElementById('marks-inputs-container');
  container.innerHTML = '';

  subjects.forEach(sub => {
    const val = student && student.marks[sub.id] !== undefined ? student.marks[sub.id] : '';
    const div = document.createElement('div');
    div.className = 'mark-input-card';
    div.innerHTML = `
      <label>${sub.name} (Max: ${sub.total})</label>
      <input type="number" min="0" max="${sub.total}" data-sub-id="${sub.id}" value="${val}" placeholder="0 - ${sub.total}" required />
    `;
    container.appendChild(div);
  });
}

function prepareNewStudent() {
  loadStudentIntoForm(null);
  switchTab('entry-tab');
}

document.getElementById('new-student-reset-btn').addEventListener('click', () => {
  loadStudentIntoForm(null);
});

function saveStudentFromForm(openPreviewAfter = false) {
  const editId = document.getElementById('edit-student-id').value;
  const name = document.getElementById('inp-name').value.trim();
  const father = document.getElementById('inp-father').value.trim();
  const roll = document.getElementById('inp-roll').value.trim();
  const studentClass = document.getElementById('inp-class').value.trim();
  const section = document.getElementById('inp-section').value.trim();
  const date = document.getElementById('inp-date').value;

  const marks = {};
  document.querySelectorAll('#marks-inputs-container input').forEach(inp => {
    marks[inp.dataset.subId] = Number(inp.value) || 0;
  });

  const photoInput = document.getElementById('inp-photo');

  const finalizeSave = (photoDataUrl) => {
    if (editId) {
      const idx = students.findIndex(s => s.id === editId);
      if (idx !== -1) {
        students[idx] = {
          ...students[idx],
          name,
          father,
          roll,
          studentClass,
          section,
          date,
          photo: photoDataUrl || students[idx].photo,
          marks
        };
        activeStudentId = editId;
      }
    } else {
      const newId = 'stu_' + Date.now();
      const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=d8d0f0&color=4a3f78&size=200`;
      students.push({
        id: newId,
        name,
        father,
        roll,
        studentClass,
        section,
        date,
        photo: photoDataUrl || defaultAvatar,
        marks
      });
      activeStudentId = newId;
    }

    saveState();
    renderAll();

    if (openPreviewAfter) {
      openFullMarksheet();
    } else {
      switchTab('profile-tab');
    }
  };

  if (photoInput.files && photoInput.files[0]) {
    const reader = new FileReader();
    reader.onload = (ev) => finalizeSave(ev.target.result);
    reader.readAsDataURL(photoInput.files[0]);
  } else {
    finalizeSave(null);
  }
}

document.getElementById('student-data-form').addEventListener('submit', (e) => {
  e.preventDefault();
  saveStudentFromForm(false);
});

document.getElementById('save-and-preview-btn').addEventListener('click', () => {
  const form = document.getElementById('student-data-form');
  if (form.checkValidity()) {
    saveStudentFromForm(true);
  } else {
    form.reportValidity();
  }
});

// ==================== ALL STUDENTS TABLE ====================
function renderStudentsTable() {
  const tbody = document.getElementById('students-table-body');
  tbody.innerHTML = '';

  students.forEach(stu => {
    const res = calculateStudentResult(stu);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${stu.photo}" class="table-thumb" alt="${stu.name}"></td>
      <td><strong>${stu.roll}</strong></td>
      <td>${stu.name}</td>
      <td>${stu.studentClass} - ${stu.section}</td>
      <td>${res.totalObtained} / ${res.totalMax}</td>
      <td><strong>${res.percent}%</strong></td>
      <td>
        <button class="action-mini-btn" style="background:#ede8fa;color:#685f99;" onclick="selectAndView('${stu.id}')">View</button>
        <button class="action-mini-btn" style="background:#e3f2fd;color:#1976d2;" onclick="editStudentRecord('${stu.id}')">Edit</button>
        ${students.length > 1 ? `<button class="action-mini-btn" style="background:#fdecea;color:#d93025;" onclick="deleteStudentRecord('${stu.id}')">Del</button>` : ''}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function selectAndView(id) {
  activeStudentId = id;
  saveState();
  renderAll();
  openFullMarksheet();
}

function editStudentRecord(id) {
  const stu = students.find(s => s.id === id);
  if (!stu) return;
  activeStudentId = id;
  loadStudentIntoForm(stu);
  switchTab('entry-tab');
}

function deleteStudentRecord(id) {
  if (!confirm('Delete this student record?')) return;
  students = students.filter(s => s.id !== id);
  if (activeStudentId === id) {
    activeStudentId = students[0].id;
  }
  saveState();
  renderAll();
}

// ==================== SUBJECTS SETUP ====================
function renderSubjectsManage() {
  const grid = document.getElementById('subjects-manage-list');
  grid.innerHTML = '';

  subjects.forEach(sub => {
    const div = document.createElement('div');
    div.className = 'sub-manage-item';
    div.innerHTML = `
      <div>
        <strong>${sub.name}</strong>
        <div style="font-size:11.5px;color:#666;">Max Marks: ${sub.total}</div>
      </div>
      ${subjects.length > 1 ? `<button class="action-mini-btn" style="background:#fdecea;color:#d93025;" onclick="removeSubject('${sub.id}')"><i class="fa-solid fa-trash"></i></button>` : ''}
    `;
    grid.appendChild(div);
  });
}

document.getElementById('add-subject-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('new-sub-name').value.trim();
  const total = Number(document.getElementById('new-sub-total').value) || 100;
  if (!name) return;

  subjects.push({
    id: 'sub_' + Date.now(),
    name,
    total
  });

  document.getElementById('new-sub-name').value = '';
  saveState();
  renderAll();
});

function removeSubject(id) {
  subjects = subjects.filter(s => s.id !== id);
  saveState();
  renderAll();
}

// ==================== MARKSHEET PREVIEW RENDER ====================
function renderMarksheetPreview() {
  const stu = getActiveStudent();
  if (!stu) return;

  const res = calculateStudentResult(stu);

  document.getElementById('ms-institute-name').textContent = instituteName;
  document.getElementById('ms-student-photo').src = stu.photo;
  document.getElementById('ms-name').textContent = stu.name;
  document.getElementById('ms-roll').textContent = stu.roll;
  document.getElementById('ms-father').textContent = stu.father;
  document.getElementById('ms-class-sec').textContent = `${stu.studentClass} - ${stu.section}`;
  document.getElementById('ms-date').textContent = stu.date;

  const tbody = document.getElementById('ms-table-body');
  tbody.innerHTML = '';

  let totalPassMarks = 0;

  subjects.forEach((sub, index) => {
    const max = Number(sub.total) || 100;
    const pass = Math.ceil(max * 0.33);
    const obt = Number(stu.marks[sub.id] ?? 0);
    const subPercent = ((obt / max) * 100).toFixed(1);
    const isPass = obt >= pass;
    totalPassMarks += pass;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${sub.name}</td>
      <td>${max}</td>
      <td>${pass}</td>
      <td><strong>${obt}</strong></td>
      <td>${subPercent}%</td>
      <td style="color:${isPass ? '#1e8e3e' : '#d93025'};font-weight:600;">${isPass ? 'Pass' : 'Fail'}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById('ms-grand-total').innerHTML = `<strong>${res.totalMax}</strong>`;
  document.getElementById('ms-pass-total').innerHTML = `<strong>${totalPassMarks}</strong>`;
  document.getElementById('ms-grand-obtained').innerHTML = `<strong>${res.totalObtained}</strong>`;
  document.getElementById('ms-grand-percent').innerHTML = `<strong>${res.percent}%</strong>`;
  document.getElementById('ms-grand-remark').innerHTML = `<strong>${res.passed ? 'PASS' : 'FAIL'}</strong>`;

  document.getElementById('ms-box-percent').textContent = `${res.percent}%`;
  document.getElementById('ms-box-grade').textContent = res.grade;
  document.getElementById('ms-box-status').textContent = res.passed
    ? (Number(res.percent) >= 80 ? 'PASSED WITH DISTINCTION' : 'PASSED')
    : 'NEEDS IMPROVEMENT (FAIL)';
}

// ==================== SEARCH & SETTINGS ====================
document.getElementById('search-btn').addEventListener('click', () => {
  const q = document.getElementById('search-student-input').value.trim().toLowerCase();
  if (!q) return;

  const found = students.find(
    s => s.roll.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
  );

  if (found) {
    activeStudentId = found.id;
    saveState();
    renderAll();
    switchTab('profile-tab');
  } else {
    alert('No student found matching: ' + q);
  }
});

document.getElementById('save-settings-btn').addEventListener('click', () => {
  const val = document.getElementById('setting-institute').value.trim();
  if (val) {
    instituteName = val;
    saveState();
    renderMarksheetPreview();
    alert('Institute name updated!');
  }
});

document.getElementById('reset-demo-btn').addEventListener('click', () => {
  if (!confirm('Reset all data back to default demo?')) return;
  subjects = [...DEFAULT_SUBJECTS];
  students = [DEFAULT_STUDENT];
  activeStudentId = DEFAULT_STUDENT.id;
  instituteName = 'Udaar Academy Digital Hala Campus';
  saveState();
  renderAll();
  alert('Demo data restored!');
});

// ==================== INITIALIZE ====================
function renderAll() {
  document.getElementById('setting-institute').value = instituteName;
  renderProfileAndSummary();
  loadStudentIntoForm(getActiveStudent());
  renderStudentsTable();
  renderSubjectsManage();
  renderMarksheetPreview();
}

function showDashboard() {
  loginScreen.classList.add('hidden');
  dashboardScreen.classList.remove('hidden');
  renderAll();
}

if (sessionStorage.getItem('udaar_logged_in') === 'true') {
  showDashboard();
}
