// ==================== DEFAULT DATA (9 FIXED SUBJECTS + DEMO STUDENT) ====================
const DEFAULT_SUBJECTS = [
  { id: 'sub_1', name: 'English', total: 100 },
  { id: 'sub_2', name: 'Urdu', total: 100 },
  { id: 'sub_3', name: 'Math', total: 100 },
  { id: 'sub_4', name: 'Science', total: 100 },
  { id: 'sub_5', name: 'Computer', total: 100 },
  { id: 'sub_6', name: 'Islamiat', total: 100 },
  { id: 'sub_7', name: 'Chemistry', total: 100 },
  { id: 'sub_8', name: 'Physics', total: 100 },
  { id: 'sub_9', name: 'Biology', total: 100 }
];

function makeAvatar(name) {
  const initials = (name || 'AA')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" rx="100" fill="#d8d0f0"/><text x="100" y="118" text-anchor="middle" fill="#4a3f78" font-size="68" font-weight="700" font-family="Arial,sans-serif">${initials}</text></svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

const DEFAULT_STUDENT = {
  id: 'stu_1',
  name: 'Aks Ali',
  father: 'Muhammad Ali',
  roll: 'UA-2026-01',
  studentClass: '10th',
  section: 'Section A',
  date: '2026-12-13',
  photo: makeAvatar('Aks Ali'),
  marks: {
    sub_1: 86,
    sub_2: 84,
    sub_3: 92,
    sub_4: 85,
    sub_5: 95,
    sub_6: 88,
    sub_7: 80,
    sub_8: 82,
    sub_9: 83
  }
};

let subjects = JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));
let students = [JSON.parse(JSON.stringify(DEFAULT_STUDENT))];
let instituteName = 'Udaar Academy Digital Hala Campus';
let activeStudentId = 'stu_1';
let isSignUpMode = false;

function safeGetStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function safeSetStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

function loadState() {
  subjects = safeGetStorage('udaar_subjects', JSON.parse(JSON.stringify(DEFAULT_SUBJECTS)));
  students = safeGetStorage('udaar_students', [JSON.parse(JSON.stringify(DEFAULT_STUDENT))]);
  try {
    instituteName = localStorage.getItem('udaar_institute') || 'Udaar Academy Digital Hala Campus';
  } catch (e) {
    instituteName = 'Udaar Academy Digital Hala Campus';
  }
  if (!Array.isArray(students) || !students.length) {
    students = [JSON.parse(JSON.stringify(DEFAULT_STUDENT))];
  }
  if (!Array.isArray(subjects) || !subjects.length) {
    subjects = JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));
  }
  activeStudentId = students[0].id;
}

function saveState() {
  safeSetStorage('udaar_subjects', subjects);
  safeSetStorage('udaar_students', students);
  try {
    localStorage.setItem('udaar_institute', instituteName);
  } catch (e) {}
}

// ==================== TAB SWITCHING ====================
function switchTab(tabId) {
  const menuItems = document.querySelectorAll('.menu-item[data-tab]');
  const tabPanels = document.querySelectorAll('.tab-panel');
  const pageTitle = document.getElementById('page-title');
  const sidebar = document.querySelector('.sidebar');

  menuItems.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });

  tabPanels.forEach(panel => {
    panel.classList.toggle('hidden', panel.id !== tabId);
  });

  const activeBtn = document.querySelector(`.menu-item[data-tab="${tabId}"]`);
  if (activeBtn && pageTitle) {
    const labelEl = activeBtn.querySelector('span');
    if (labelEl) pageTitle.textContent = labelEl.textContent;
  }

  if (sidebar) sidebar.classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.switchTab = switchTab;

// ==================== CALCULATIONS ====================
function calculateResult(student) {
  let totalMax = 0;
  let totalObtained = 0;
  let allPassed = true;

  subjects.forEach(sub => {
    const obt = Number((student.marks && student.marks[sub.id]) || 0);
    const max = Number(sub.total || 100);
    totalMax += max;
    totalObtained += obt;
    if (max > 0 && (obt / max) * 100 < 33) {
      allPassed = false;
    }
  });

  const percentage = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(2) : '0.00';
  const pctNum = parseFloat(percentage);

  let grade = 'F';
  if (!allPassed || pctNum < 33) grade = 'Fail';
  else if (pctNum >= 80) grade = 'A+';
  else if (pctNum >= 70) grade = 'A';
  else if (pctNum >= 60) grade = 'B';
  else if (pctNum >= 50) grade = 'C';
  else grade = 'D';

  return {
    totalMax,
    totalObtained,
    percentage,
    grade,
    status: allPassed && pctNum >= 33 ? 'PASSED' : 'FAIL'
  };
}

// ==================== RENDERERS ====================
function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function setHtml(id, val) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = val;
}

function setSrc(id, val) {
  const el = document.getElementById(id);
  if (el) el.src = val;
}

function renderProfile() {
  const student = students.find(s => s.id === activeStudentId) || students[0];
  if (!student) return;
  activeStudentId = student.id;

  const res = calculateResult(student);
  const photoSrc = student.photo && student.photo.startsWith('data:')
    ? student.photo
    : makeAvatar(student.name);

  setSrc('display-photo', photoSrc);
  setText('display-name', student.name);
  setText('display-roll', student.roll);
  setText('display-father', student.father);
  setText('display-class', `${student.studentClass} - ${student.section}`);
  setText('display-date', student.date);

  setText('summary-obtained', res.totalObtained);
  setText('summary-total', res.totalMax);
  setText('summary-percent', `${res.percentage}%`);
  setText('summary-grade', `Grade: ${res.grade}`);
  setText('summary-status', res.status);

  let timelineHtml = '';
  subjects.forEach(sub => {
    const obt = Number((student.marks && student.marks[sub.id]) || 0);
    const isPass = (obt / (sub.total || 100)) * 100 >= 33;
    timelineHtml += `
      <div class="timeline-item">
        <div class="timeline-left">
          <div class="timeline-icon"><i class="fa-solid fa-book"></i></div>
          <div>
            <strong>${sub.name}</strong>
            <div style="font-size:12px;color:#777;">Marks: ${obt} / ${sub.total}</div>
          </div>
        </div>
        <span class="status-pill ${isPass ? 'status-pass' : 'status-fail'}">
          ${isPass ? 'Pass' : 'Fail'}
        </span>
      </div>
    `;
  });
  setHtml('profile-marks-timeline', timelineHtml);

  fillEditForm(student);
  setText('subject-count-badge', subjects.length);
  setText('student-count-badge', students.length);
}

function renderMarksInputs(existingMarks = {}) {
  let html = '';
  subjects.forEach(sub => {
    const val = existingMarks[sub.id] !== undefined ? existingMarks[sub.id] : '';
    html += `
      <div class="mark-input-card">
        <label>${sub.name} (Max: ${sub.total})</label>
        <input type="number" class="subject-mark-input" data-sub-id="${sub.id}" min="0" max="${sub.total}" value="${val}" placeholder="0 - ${sub.total}" />
      </div>
    `;
  });
  setHtml('marks-inputs-container', html);
}

function fillEditForm(student) {
  const idEl = document.getElementById('edit-student-id');
  const nameEl = document.getElementById('inp-name');
  const fatherEl = document.getElementById('inp-father');
  const rollEl = document.getElementById('inp-roll');
  const classEl = document.getElementById('inp-class');
  const secEl = document.getElementById('inp-section');
  const dateEl = document.getElementById('inp-date');

  if (idEl) idEl.value = student.id;
  if (nameEl) nameEl.value = student.name;
  if (fatherEl) fatherEl.value = student.father;
  if (rollEl) rollEl.value = student.roll;
  if (classEl) classEl.value = student.studentClass;
  if (secEl) secEl.value = student.section;
  if (dateEl) dateEl.value = student.date;
  renderMarksInputs(student.marks || {});
}

function prepareNewStudent() {
  const idEl = document.getElementById('edit-student-id');
  const formEl = document.getElementById('student-data-form');
  const dateEl = document.getElementById('inp-date');
  if (idEl) idEl.value = '';
  if (formEl) formEl.reset();
  if (dateEl) dateEl.value = new Date().toISOString().split('T')[0];
  renderMarksInputs({});
  switchTab('entry-tab');
}
window.prepareNewStudent = prepareNewStudent;

function saveStudentFromForm(openPreviewAfter = false) {
  const id = (document.getElementById('edit-student-id')?.value) || ('stu_' + Date.now());
  const name = (document.getElementById('inp-name')?.value || '').trim() || 'New Student';
  const father = (document.getElementById('inp-father')?.value || '').trim() || '-';
  const roll = (document.getElementById('inp-roll')?.value || '').trim() || 'UA-2026';
  const studentClass = (document.getElementById('inp-class')?.value || '').trim() || 'Class';
  const section = (document.getElementById('inp-section')?.value || '').trim() || 'A';
  const date = document.getElementById('inp-date')?.value || '2026-12-13';

  const marks = {};
  document.querySelectorAll('.subject-mark-input').forEach(inp => {
    marks[inp.dataset.subId] = Number(inp.value || 0);
  });

  const existingIndex = students.findIndex(s => s.id === id);
  const existingPhoto = existingIndex >= 0 ? students[existingIndex].photo : makeAvatar(name);
  const fileInput = document.getElementById('inp-photo');

  const finalizeSave = (photoDataUrl) => {
    const record = { id, name, father, roll, studentClass, section, date, photo: photoDataUrl, marks };
    if (existingIndex >= 0) students[existingIndex] = record;
    else students.push(record);

    activeStudentId = id;
    saveState();
    renderProfile();
    renderStudentsTable();

    if (openPreviewAfter) openFullMarksheet();
    else switchTab('profile-tab');
  };

  if (fileInput && fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = (e) => finalizeSave(e.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    finalizeSave(existingPhoto);
  }
}

function renderStudentsTable(filterText = '') {
  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(filterText.toLowerCase()) ||
    s.roll.toLowerCase().includes(filterText.toLowerCase())
  );

  let html = '';
  filtered.forEach(stu => {
    const res = calculateResult(stu);
    const thumb = stu.photo && stu.photo.startsWith('data:') ? stu.photo : makeAvatar(stu.name);
    html += `
      <tr>
        <td><img src="${thumb}" class="table-thumb" /></td>
        <td><strong>${stu.roll}</strong></td>
        <td>${stu.name}</td>
        <td>${stu.studentClass} (${stu.section})</td>
        <td>${res.totalObtained} / ${res.totalMax}</td>
        <td><strong>${res.percentage}%</strong></td>
        <td>
          <button type="button" class="action-mini-btn" style="background:#ede8fa;color:#685f99;" onclick="selectStudent('${stu.id}', 'profile-tab')">View</button>
          <button type="button" class="action-mini-btn" style="background:#e3f7eb;color:#279b56;" onclick="selectStudent('${stu.id}', 'preview-tab')">Print</button>
          <button type="button" class="action-mini-btn" style="background:#fde8e8;color:#d63031;" onclick="deleteStudent('${stu.id}')">Del</button>
        </td>
      </tr>
    `;
  });
  setHtml('students-table-body', html);
}

window.selectStudent = function(id, targetTab) {
  activeStudentId = id;
  renderProfile();
  if (targetTab === 'preview-tab') openFullMarksheet();
  else switchTab(targetTab);
};

window.deleteStudent = function(id) {
  if (students.length <= 1) return;
  students = students.filter(s => s.id !== id);
  activeStudentId = students[0].id;
  saveState();
  renderProfile();
  renderStudentsTable();
};

function renderSubjectsManager() {
  let html = '';
  subjects.forEach((sub, idx) => {
    html += `
      <div class="sub-manage-item">
        <div>
          <strong>${idx + 1}. ${sub.name}</strong>
          <div style="font-size:12px;color:#666;">Max Marks: ${sub.total}</div>
        </div>
        <div>
          <button type="button" class="action-mini-btn" style="background:#ede8fa;color:#685f99;" onclick="editSubjectTotal('${sub.id}')">Edit</button>
          <button type="button" class="action-mini-btn" style="background:#fde8e8;color:#d63031;" onclick="deleteSubject('${sub.id}')">X</button>
        </div>
      </div>
    `;
  });
  setHtml('subjects-manage-list', html);
}

window.editSubjectTotal = function(subId) {
  const sub = subjects.find(s => s.id === subId);
  if (!sub) return;
  const newName = prompt('Edit Subject Name:', sub.name);
  const newTotal = prompt('Edit Max Marks:', sub.total);
  if (newName && newTotal) {
    sub.name = newName.trim();
    sub.total = Number(newTotal);
    saveState();
    renderSubjectsManager();
    renderProfile();
  }
};

window.deleteSubject = function(subId) {
  if (subjects.length <= 1) return;
  subjects = subjects.filter(s => s.id !== subId);
  saveState();
  renderSubjectsManager();
  renderProfile();
};

function openFullMarksheet() {
  const student = students.find(s => s.id === activeStudentId) || students[0];
  if (!student) return;

  const res = calculateResult(student);
  const msPhoto = student.photo && student.photo.startsWith('data:') ? student.photo : makeAvatar(student.name);

  setText('ms-institute-name', instituteName);
  setSrc('ms-student-photo', msPhoto);
  setText('ms-name', student.name);
  setText('ms-roll', student.roll);
  setText('ms-father', student.father);
  setText('ms-class-sec', `${student.studentClass} - ${student.section}`);
  setText('ms-date', student.date);

  let rowsHtml = '';
  subjects.forEach((sub, index) => {
    const max = Number(sub.total);
    const passMark = Math.ceil(max * 0.33);
    const obt = Number((student.marks && student.marks[sub.id]) || 0);
    const subPct = ((obt / max) * 100).toFixed(1);
    const passed = obt >= passMark;

    rowsHtml += `
      <tr>
        <td>${index + 1}</td>
        <td>${sub.name}</td>
        <td>${max}</td>
        <td>${passMark}</td>
        <td><strong>${obt}</strong></td>
        <td>${subPct}%</td>
        <td style="color:${passed ? '#1e8449' : '#c0392b'};font-weight:600;">
          ${passed ? 'Pass' : 'Fail'}
        </td>
      </tr>
    `;
  });
  setHtml('ms-table-body', rowsHtml);

  setHtml('ms-grand-total', `<strong>${res.totalMax}</strong>`);
  setHtml('ms-pass-total', `<strong>${Math.ceil(res.totalMax * 0.33)}</strong>`);
  setHtml('ms-grand-obtained', `<strong>${res.totalObtained}</strong>`);
  setHtml('ms-grand-percent', `<strong>${res.percentage}%</strong>`);
  setHtml('ms-grand-remark', `<strong>${res.status}</strong>`);

  setText('ms-box-percent', `${res.percentage}%`);
  setText('ms-box-grade', res.grade);
  setText('ms-box-status', res.status === 'PASSED' ? 'PASSED SUCCESSFULLY' : 'NEEDS IMPROVEMENT');

  switchTab('preview-tab');
}
window.openFullMarksheet = openFullMarksheet;

// ==================== GLOBAL EVENT DELEGATION ====================
function handleLoginSubmit() {
  const user = (document.getElementById('login-username')?.value || '').trim();
  const pass = (document.getElementById('login-password')?.value || '').trim();
  const errEl = document.getElementById('login-error');

  if (isSignUpMode) {
    try {
      localStorage.setItem('udaar_admin_user', user);
      localStorage.setItem('udaar_admin_pass', pass);
    } catch (e) {}
    isSignUpMode = false;
    setText('auth-heading', 'Udaar Academy');
    setText('auth-btn', 'Login');
    setText('toggle-signup', 'Sign Up');
    if (errEl) {
      errEl.style.color = '#27ae60';
      errEl.textContent = 'Account created! Click Login now.';
    }
    return;
  }

  let savedUser = 'admin';
  let savedPass = '1234';
  try {
    savedUser = localStorage.getItem('udaar_admin_user') || 'admin';
    savedPass = localStorage.getItem('udaar_admin_pass') || '1234';
  } catch (e) {}

  if ((user === savedUser && pass === savedPass) || (user === 'admin' && pass === '1234')) {
    document.getElementById('login-screen')?.classList.add('hidden');
    document.getElementById('dashboard-screen')?.classList.remove('hidden');
    renderProfile();
    renderStudentsTable();
    renderSubjectsManager();
  } else if (errEl) {
    errEl.style.color = '#e74c3c';
    errEl.textContent = 'Invalid login! Use admin / 1234';
  }
}

document.addEventListener('submit', (e) => {
  if (e.target && e.target.id === 'login-form') {
    e.preventDefault();
    handleLoginSubmit();
  } else if (e.target && e.target.id === 'student-data-form') {
    e.preventDefault();
    saveStudentFromForm(false);
  } else if (e.target && e.target.id === 'add-subject-form') {
    e.preventDefault();
    const nameEl = document.getElementById('new-sub-name');
    const totalEl = document.getElementById('new-sub-total');
    const name = (nameEl?.value || '').trim();
    const total = Number(totalEl?.value || 100);
    if (!name) return;
    subjects.push({ id: 'sub_' + Date.now(), name, total });
    if (nameEl) nameEl.value = '';
    saveState();
    renderSubjectsManager();
    renderProfile();
  }
});

document.addEventListener('click', (e) => {
  const target = e.target;

  if (target.closest('#auth-btn')) {
    e.preventDefault();
    handleLoginSubmit();
    return;
  }

  if (target.closest('#toggle-signup')) {
    isSignUpMode = !isSignUpMode;
    setText('auth-heading', isSignUpMode ? 'Create Admin Account' : 'Udaar Academy');
    setText('auth-btn', isSignUpMode ? 'Sign Up' : 'Login');
    setText('toggle-signup', isSignUpMode ? 'Login' : 'Sign Up');
    setText('login-error', '');
    return;
  }

  if (target.closest('#logout-btn')) {
    document.getElementById('dashboard-screen')?.classList.add('hidden');
    document.getElementById('login-screen')?.classList.remove('hidden');
    return;
  }

  const menuBtn = target.closest('.menu-item[data-tab]');
  if (menuBtn) {
    const tab = menuBtn.dataset.tab;
    if (tab === 'preview-tab') openFullMarksheet();
    else switchTab(tab);
    return;
  }

  if (target.closest('#mobile-menu-toggle')) {
    document.querySelector('.sidebar')?.classList.toggle('open');
    return;
  }

  if (target.closest('#quick-preview-top')) {
    openFullMarksheet();
    return;
  }

  if (target.closest('#new-student-reset-btn')) {
    prepareNewStudent();
    return;
  }

  if (target.closest('#save-and-preview-btn')) {
    saveStudentFromForm(true);
    return;
  }

  if (target.closest('#save-settings-btn')) {
    const val = (document.getElementById('setting-institute')?.value || '').trim();
    if (val) {
      instituteName = val;
      saveState();
      alert('Institute name updated!');
    }
    return;
  }

  if (target.closest('#reset-demo-btn')) {
    try { localStorage.clear(); } catch (err) {}
    location.reload();
  }
});

document.addEventListener('input', (e) => {
  if (e.target && e.target.id === 'search-student-input') {
    renderStudentsTable(e.target.value);
    switchTab('students-tab');
  }
});

loadState();
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const instInput = document.getElementById('setting-institute');
    if (instInput) instInput.value = instituteName;
    renderProfile();
    renderStudentsTable();
    renderSubjectsManager();
  });
} else {
  const instInput = document.getElementById('setting-institute');
  if (instInput) instInput.value = instituteName;
  renderProfile();
  renderStudentsTable();
  renderSubjectsManager();
}
