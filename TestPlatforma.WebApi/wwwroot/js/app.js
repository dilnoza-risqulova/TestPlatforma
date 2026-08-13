// ================================================================
// TestPlatforma — Main Application Logic
// Auth-aware, Role-based SPA
// ================================================================

'use strict';

// ── API reference ────────────────────────────────────────────────
const api = window.api || window.TestPlatformaAPI;

// ── Application State ────────────────────────────────────────────
const state = {
  session: null,          // current user session from localStorage
  viewMode: 'student',    // effective view: 'student' | 'teacher'
  currentView: 'home',
  subjects: [],
  tests: [],
  studentTests: [],
  activeTest: null,
  activeQuiz: {
    test: null,
    studentName: '',
    answers: {},
    currentIndex: 0,
    timeElapsed: 0,
    timerInterval: null
  },
  lastResult: null,
  teacherTab: 'tests',
  selectedTestForQuestions: null,
  selectedTestForResults: null,
  resultsList: []
};

// ── DOM References ───────────────────────────────────────────────
const appContainer = document.getElementById('app-container');
const modalContainer = document.getElementById('modal-container');
const modalContent = document.getElementById('modal-content');
const toastContainer = document.getElementById('toast-container');

// ── Bootstrap ─────────────────────────────────────────────────────
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

async function initApp() {
  // Get session from index.html's getAppSession()
  state.session = (typeof window.getAppSession === 'function')
    ? window.getAppSession()
    : JSON.parse(localStorage.getItem('tp_session') || 'null');

  if (!state.session) {
    window.location.replace('./login.html');
    return;
  }

  // Set initial view mode based on role
  state.viewMode = (typeof window.getViewMode === 'function')
    ? window.getViewMode()
    : state.session.role;

  // Register mode switch callback from index.html
  window.onModeSwitch = (mode) => {
    state.viewMode = mode;
    state.currentView = mode === 'teacher' ? 'teacher-dashboard' : 'student-catalog';
    render();
  };

  // Register home render callback
  window.renderHome = () => {
    state.currentView = state.viewMode === 'teacher' ? 'teacher-dashboard' : 'student-catalog';
    render();
  };

  // Setup modal close on backdrop click
  modalContainer.addEventListener('click', (e) => {
    if (e.target === modalContainer) closeModal();
  });

  // Load initial data
  try {
    const subjects = await api.getSubjects();
    state.subjects = subjects || [];
    updateConnectionBadge(false);
  } catch {
    updateConnectionBadge(true);
  }

  // Initial render
  state.currentView = state.viewMode === 'teacher' ? 'teacher-dashboard' : 'student-catalog';
  render();
}

// ── Connection Badge ──────────────────────────────────────────────
function updateConnectionBadge(isDemo) {
  const badge = document.getElementById('connection-badge');
  const text = document.getElementById('connection-text');
  if (!badge || !text) return;

  if (isDemo) {
    badge.style.background = 'rgba(245,158,11,0.1)';
    badge.style.color = '#fbbf24';
    badge.style.borderColor = 'rgba(245,158,11,0.25)';
    text.textContent = 'Demo';
    const dot = document.getElementById('conn-dot');
    if (dot) { dot.style.background = '#fbbf24'; }
  } else {
    badge.style.background = 'rgba(16,185,129,0.1)';
    badge.style.color = '#34d399';
    badge.style.borderColor = 'rgba(52,211,153,0.25)';
    text.textContent = 'Live API';
    const dot = document.getElementById('conn-dot');
    if (dot) { dot.style.background = '#34d399'; }
  }
}

// ── Toast Notification ────────────────────────────────────────────
function showToast(message, type = 'success') {
  const icons = {
    success: { icon: 'fa-circle-check', color: '#34d399' },
    error: { icon: 'fa-circle-xmark', color: '#f87171' },
    info: { icon: 'fa-circle-info', color: '#22d3ee' },
    warning: { icon: 'fa-triangle-exclamation', color: '#fbbf24' }
  };
  const t = icons[type] || icons.info;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <i class="fa-solid ${t.icon}" style="color:${t.color};font-size:16px;flex-shrink:0;"></i>
    <span style="flex:1;color:var(--text-primary);">${escHtml(message)}</span>
    <button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--text-muted);cursor:pointer;padding:2px;font-size:13px;flex-shrink:0;">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'fadeIn 0.3s ease-out reverse';
    setTimeout(() => toast.remove(), 280);
  }, 3500);
}

// ── Modal ─────────────────────────────────────────────────────────
function openModal(html) {
  modalContent.innerHTML = html;
  modalContainer.style.display = 'flex';
  modalContainer.style.animation = '';
  void modalContainer.offsetHeight;
}

function closeModal() {
  modalContainer.style.display = 'none';
  modalContent.innerHTML = '';
}

// ── HTML Escape ───────────────────────────────────────────────────
function escHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Loading state ─────────────────────────────────────────────────
function setLoading(msg = 'Yuklanmoqda...') {
  appContainer.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:center;min-height:60vh;">
      <div style="text-align:center;">
        <div class="spinner" style="width:40px;height:40px;border-width:3px;margin:0 auto 16px;"></div>
        <p style="color:var(--text-muted);font-size:14px;">${escHtml(msg)}</p>
      </div>
    </div>`;
}

// ── Empty state ───────────────────────────────────────────────────
function emptyState(icon, title, subtitle, actionHtml = '') {
  return `
    <div style="text-align:center;padding:60px 20px;animation:fadeIn 0.4s ease-out;">
      <div style="font-size:48px;margin-bottom:16px;opacity:0.7;">${icon}</div>
      <h3 style="font-size:18px;font-weight:700;color:var(--text-primary);margin-bottom:8px;">${escHtml(title)}</h3>
      <p style="color:var(--text-secondary);font-size:14px;max-width:360px;margin:0 auto 20px;">${escHtml(subtitle)}</p>
      ${actionHtml}
    </div>`;
}

// ── Main Render ───────────────────────────────────────────────────
function render() {
  const view = state.currentView;

  if (view === 'teacher-dashboard') return renderTeacherDashboard();
  if (view === 'question-builder') return renderQuestionBuilder();
  if (view === 'student-catalog') return renderStudentCatalog();
  if (view === 'quiz-runner') return renderQuizRunner();
  if (view === 'result-view') return renderResultView();

  // Default: based on role
  if (state.viewMode === 'teacher') {
    state.currentView = 'teacher-dashboard';
  } else {
    state.currentView = 'student-catalog';
  }
  render();
}

// ================================================================
// ── STUDENT VIEWS ─────────────────────────────────────────────────
// ================================================================

async function renderStudentCatalog() {
  state.currentView = 'student-catalog';
  setLoading("Testlar yuklanmoqda...");

  try {
    const tests = await api.getStudentTests();
    state.studentTests = tests || [];
    updateConnectionBadge(api.getIsDemoMode());
  } catch (err) {
    updateConnectionBadge(true);
    state.studentTests = [];
  }

  const session = state.session;
  const greeting = getGreeting();

  // Stats
  const totalTests = state.studentTests.length;
  const subjects = [...new Set(state.studentTests.map(t => t.subjectName).filter(Boolean))];

  appContainer.innerHTML = `
    <div style="animation:fadeIn 0.4s ease-out;">

      <!-- Welcome Banner -->
      <div style="background:linear-gradient(135deg,rgba(79,70,229,0.2) 0%,rgba(168,85,247,0.15) 50%,rgba(34,211,238,0.1) 100%);
        border:1px solid rgba(99,102,241,0.25);border-radius:20px;padding:28px 32px;margin-bottom:28px;
        display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;overflow:hidden;position:relative;">
        <div style="position:absolute;right:-40px;top:-40px;width:200px;height:200px;border-radius:50%;
          background:radial-gradient(circle,rgba(99,102,241,0.15),transparent 70%);pointer-events:none;"></div>
        <div>
          <p style="font-size:13px;color:var(--text-secondary);margin-bottom:4px;">
            <i class="fa-solid fa-sun" style="color:var(--amber-400);margin-right:6px;"></i>${greeting}
          </p>
          <h2 style="font-size:24px;font-weight:800;background:linear-gradient(135deg,#fff,#c7d2fe);
            -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:6px;">
            ${escHtml(session?.username || 'O\'quvchi')}! 🎓
          </h2>
          <p style="font-size:14px;color:var(--text-secondary);">Bilimingizni sinab ko'ring — testlar sizni kutmoqda!</p>
        </div>
        <div style="display:flex;gap:16px;flex-wrap:wrap;">
          <div style="text-align:center;background:rgba(15,23,42,0.5);border-radius:14px;padding:16px 24px;border:1px solid var(--glass-border);">
            <div style="font-size:28px;font-weight:800;color:var(--indigo-500);">${totalTests}</div>
            <div style="font-size:12px;color:var(--text-muted);">Mavjud test</div>
          </div>
          <div style="text-align:center;background:rgba(15,23,42,0.5);border-radius:14px;padding:16px 24px;border:1px solid var(--glass-border);">
            <div style="font-size:28px;font-weight:800;color:var(--cyan-400);">${subjects.length}</div>
            <div style="font-size:12px;color:var(--text-muted);">Fan</div>
          </div>
        </div>
      </div>

      <!-- Filter by Subject -->
      ${subjects.length > 1 ? `
      <div style="margin-bottom:20px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <span style="font-size:12px;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:1px;margin-right:4px;">Fan:</span>
        <button onclick="filterBySubject('')" id="filter-all" style="padding:6px 14px;border-radius:999px;font-size:12px;font-weight:600;cursor:pointer;
          border:1px solid var(--indigo-500);background:rgba(99,102,241,0.15);color:var(--indigo-500);">
          Barchasi
        </button>
        ${subjects.map(s => `
          <button onclick="filterBySubject('${escHtml(s)}')" style="padding:6px 14px;border-radius:999px;font-size:12px;font-weight:600;cursor:pointer;
            border:1px solid var(--glass-border);background:transparent;color:var(--text-secondary);transition:all 0.2s;"
            onmouseover="this.style.borderColor='rgba(99,102,241,0.5)';this.style.color='var(--text-primary)'"
            onmouseout="this.style.borderColor='var(--glass-border)';this.style.color='var(--text-secondary)'">
            ${escHtml(s)}
          </button>
        `).join('')}
      </div>` : ''}

      <!-- Tests Grid -->
      <div style="margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;">
        <h3 style="font-size:16px;font-weight:700;color:var(--text-primary);">
          <i class="fa-solid fa-list-check" style="color:var(--indigo-500);margin-right:8px;"></i>
          Mavjud testlar
        </h3>
        <span style="font-size:12px;color:var(--text-muted);">${totalTests} ta test</span>
      </div>

      <div id="tests-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px;" class="stagger-children">
        ${state.studentTests.length === 0
          ? emptyState('📋', 'Hozircha test yo\'q', 'O\'qituvchi yangi testlar qo\'shganda bu yerda ko\'rinadi.')
          : state.studentTests.map((t, i) => renderStudentTestCard(t, i)).join('')
        }
      </div>
    </div>
  `;
}

window.filterBySubject = function(subject) {
  const grid = document.getElementById('tests-grid');
  const cards = grid ? grid.querySelectorAll('[data-subject]') : [];
  cards.forEach(card => {
    const cardSubject = card.getAttribute('data-subject');
    card.style.display = (!subject || cardSubject === subject) ? '' : 'none';
  });
};

function renderStudentTestCard(t, index) {
  const qCount = t.questionsCount || 0;
  const pct = t.passingPercentage || 60;
  return `
    <div class="glass-card" data-subject="${escHtml(t.subjectName || '')}"
      style="border-radius:16px;padding:24px;cursor:pointer;animation:fadeInUp 0.4s ease-out ${index * 60}ms both;position:relative;overflow:hidden;"
      onclick="startQuiz('${escHtml(t.id)}')"
      onmouseover="this.style.transform='translateY(-3px)'"
      onmouseout="this.style.transform='translateY(0)'">
      <!-- Subtle gradient decoration -->
      <div style="position:absolute;top:-20px;right:-20px;width:100px;height:100px;border-radius:50%;
        background:radial-gradient(circle,rgba(99,102,241,0.12),transparent 70%);pointer-events:none;"></div>

      <!-- Subject badge -->
      <div style="margin-bottom:14px;">
        <span style="padding:4px 10px;border-radius:999px;font-size:11px;font-weight:600;
          background:rgba(99,102,241,0.12);color:var(--indigo-500);border:1px solid rgba(99,102,241,0.25);">
          <i class="fa-solid fa-book" style="margin-right:4px;"></i>${escHtml(t.subjectName || 'Fan')}
        </span>
      </div>

      <!-- Title -->
      <h4 style="font-size:16px;font-weight:700;color:var(--text-primary);margin-bottom:8px;line-height:1.4;">
        ${escHtml(t.title)}
      </h4>
      ${t.description ? `<p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escHtml(t.description)}</p>` : '<div style="margin-bottom:14px;"></div>'}

      <!-- Stats row -->
      <div style="display:flex;align-items:center;gap:16px;padding-top:14px;border-top:1px solid var(--glass-border);">
        <span style="font-size:12px;color:var(--text-muted);">
          <i class="fa-solid fa-circle-question" style="color:var(--cyan-400);margin-right:5px;"></i>${qCount} savol
        </span>
        <span style="font-size:12px;color:var(--text-muted);">
          <i class="fa-solid fa-bullseye" style="color:var(--amber-400);margin-right:5px;"></i>${pct}% o'tish
        </span>
        <button style="margin-left:auto;padding:8px 16px;border-radius:10px;font-size:12px;font-weight:700;
          background:linear-gradient(135deg,var(--indigo-600),var(--purple-500));color:white;border:none;cursor:pointer;
          display:flex;align-items:center;gap:6px;transition:all 0.2s;box-shadow:0 4px 12px rgba(99,102,241,0.3);"
          onmouseover="this.style.boxShadow='0 6px 20px rgba(99,102,241,0.5)'"
          onmouseout="this.style.boxShadow='0 4px 12px rgba(99,102,241,0.3)'">
          <i class="fa-solid fa-play" style="font-size:10px;"></i>Boshlash
        </button>
      </div>
    </div>
  `;
}

// ── Quiz Runner ───────────────────────────────────────────────────
window.startQuiz = async function(testId) {
  // Ask for student name first
  const session = state.session;
  const defaultName = session?.username || '';

  openModal(`
    <div style="text-align:center;">
      <div style="width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,var(--indigo-600),var(--purple-500));
        display:flex;align-items:center;justify-content:center;margin:0 auto 16px;font-size:28px;">🎓</div>
      <h3 style="font-size:20px;font-weight:800;color:var(--text-primary);margin-bottom:6px;">Testni boshlash</h3>
      <p style="font-size:14px;color:var(--text-secondary);margin-bottom:24px;">Ismingizni tasdiqlang va testni boshlang</p>
      <div class="input-wrapper" style="margin-bottom:20px;">
        <i class="input-icon fa-solid fa-user"></i>
        <input type="text" id="quiz-student-name" class="input-field" placeholder="To'liq ismingiz..."
          value="${escHtml(defaultName)}" style="text-align:left;" />
      </div>
      <div style="display:flex;gap:10px;">
        <button onclick="closeModal()" class="btn btn-ghost" style="flex:1;">
          <i class="fa-solid fa-xmark"></i> Bekor
        </button>
        <button onclick="confirmStartQuiz('${escHtml(testId)}')" class="btn btn-primary" style="flex:2;">
          <i class="fa-solid fa-play" style="font-size:11px;"></i> Boshlash
        </button>
      </div>
    </div>
  `);

  setTimeout(() => {
    const input = document.getElementById('quiz-student-name');
    if (input) { input.focus(); input.select(); }
  }, 100);
};

window.confirmStartQuiz = async function(testId) {
  const nameInput = document.getElementById('quiz-student-name');
  const name = nameInput ? nameInput.value.trim() : '';
  if (!name) { showToast('Ism kiriting!', 'warning'); return; }

  closeModal();
  setLoading("Test yuklanmoqda...");

  try {
    const test = await api.getStudentTestById(testId);
    state.activeQuiz = {
      test,
      studentName: name,
      answers: {},
      currentIndex: 0,
      timeElapsed: 0,
      timerInterval: null
    };
    state.currentView = 'quiz-runner';
    renderQuizRunner();
    startQuizTimer();
  } catch (err) {
    showToast(err.message || 'Test yuklanmadi', 'error');
    renderStudentCatalog();
  }
};

function startQuizTimer() {
  if (state.activeQuiz.timerInterval) clearInterval(state.activeQuiz.timerInterval);
  state.activeQuiz.timerInterval = setInterval(() => {
    state.activeQuiz.timeElapsed++;
    const el = document.getElementById('quiz-timer');
    if (el) {
      const m = Math.floor(state.activeQuiz.timeElapsed / 60);
      const s = state.activeQuiz.timeElapsed % 60;
      el.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    }
  }, 1000);
}

function renderQuizRunner() {
  const { test, answers, currentIndex } = state.activeQuiz;
  if (!test || !test.questions) return renderStudentCatalog();

  const questions = test.questions;
  const q = questions[currentIndex];
  const totalQ = questions.length;
  const answeredCount = Object.keys(answers).length;
  const progress = Math.round((answeredCount / totalQ) * 100);

  appContainer.innerHTML = `
    <div style="max-width:720px;margin:0 auto;animation:fadeIn 0.35s ease-out;">

      <!-- Header -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
        <div>
          <h2 style="font-size:18px;font-weight:800;color:var(--text-primary);">${escHtml(test.title)}</h2>
          <p style="font-size:13px;color:var(--text-secondary);">
            <i class="fa-solid fa-user" style="margin-right:4px;color:var(--indigo-500);"></i>${escHtml(state.activeQuiz.studentName)}
          </p>
        </div>
        <div style="display:flex;align-items:center;gap:16px;">
          <div style="background:rgba(15,23,42,0.7);border:1px solid var(--glass-border);border-radius:10px;
            padding:10px 16px;font-family:monospace;font-size:18px;font-weight:700;color:var(--cyan-400);" id="quiz-timer">
            00:00
          </div>
          <button onclick="confirmSubmitQuiz()" class="btn btn-primary btn-sm">
            <i class="fa-solid fa-paper-plane" style="font-size:11px;"></i>Topshirish
          </button>
        </div>
      </div>

      <!-- Progress -->
      <div style="margin-bottom:20px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);margin-bottom:6px;">
          <span>${currentIndex + 1} / ${totalQ} savol</span>
          <span>${answeredCount} ta javob berildi</span>
        </div>
        <div class="progress-bar">
          <div class="progress-bar-fill" style="width:${progress}%;"></div>
        </div>
      </div>

      <!-- Question navigation dots -->
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:24px;">
        ${questions.map((_, i) => {
          const isAnswered = answers[questions[i].id] != null;
          const isCurrent = i === currentIndex;
          return `<button onclick="goToQuestion(${i})"
            style="width:32px;height:32px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;border:1.5px solid;
              transition:all 0.2s;
              ${isCurrent ? 'background:var(--indigo-600);border-color:var(--indigo-500);color:white;box-shadow:0 4px 12px rgba(99,102,241,0.35);' :
                isAnswered ? 'background:rgba(52,211,153,0.15);border-color:var(--emerald-400);color:var(--emerald-400);' :
                'background:transparent;border-color:var(--glass-border);color:var(--text-muted);'}"
            title="Savol ${i+1}">${i + 1}</button>`;
        }).join('')}
      </div>

      <!-- Current Question Card -->
      <div class="glass-card" style="border-radius:20px;padding:32px;margin-bottom:20px;animation:fadeIn 0.3s ease-out;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
          <span style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--indigo-600),var(--purple-500));
            display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:white;flex-shrink:0;">
            ${currentIndex + 1}
          </span>
          <div style="font-size:11px;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:1px;">
            ${q.points} ball
          </div>
        </div>
        <p style="font-size:17px;font-weight:600;color:var(--text-primary);line-height:1.6;margin-bottom:24px;">
          ${escHtml(q.text)}
        </p>

        <!-- Options -->
        <div style="display:flex;flex-direction:column;gap:10px;" id="options-list">
          ${(q.options || []).map((opt, oi) => {
            const isSelected = answers[q.id] === opt.id;
            const letter = String.fromCharCode(65 + oi);
            return `
              <div class="option-card ${isSelected ? 'selected' : ''}" id="opt-${escHtml(opt.id)}"
                onclick="selectAnswer('${escHtml(q.id)}','${escHtml(opt.id)}')"
                style="display:flex;align-items:center;gap:14px;">
                <div style="width:32px;height:32px;border-radius:8px;flex-shrink:0;display:flex;align-items:center;justify-content:center;
                  font-size:13px;font-weight:700;transition:all 0.2s;
                  ${isSelected ? 'background:var(--indigo-600);color:white;' : 'background:rgba(255,255,255,0.05);color:var(--text-muted);'}">
                  ${letter}
                </div>
                <span style="font-size:14px;font-weight:500;color:${isSelected ? 'var(--text-primary)' : 'var(--text-secondary)'};">
                  ${escHtml(opt.text)}
                </span>
              </div>`;
          }).join('')}
        </div>
      </div>

      <!-- Navigation -->
      <div style="display:flex;gap:10px;justify-content:space-between;">
        <button onclick="prevQuestion()" class="btn btn-ghost" ${currentIndex === 0 ? 'disabled style="opacity:0.4;cursor:not-allowed;"' : ''}>
          <i class="fa-solid fa-arrow-left"></i> Oldingi
        </button>
        <div style="display:flex;gap:10px;">
          ${currentIndex < totalQ - 1
            ? `<button onclick="nextQuestion()" class="btn btn-secondary">Keyingi <i class="fa-solid fa-arrow-right"></i></button>`
            : `<button onclick="confirmSubmitQuiz()" class="btn btn-primary">
                <i class="fa-solid fa-paper-plane" style="font-size:11px;"></i> Testni yakunlash
               </button>`
          }
        </div>
      </div>
    </div>
  `;
}

window.selectAnswer = function(questionId, optionId) {
  state.activeQuiz.answers[questionId] = optionId;
  // Re-render only the options section for smooth UX
  renderQuizRunner();
};

window.goToQuestion = function(index) {
  state.activeQuiz.currentIndex = index;
  renderQuizRunner();
};

window.nextQuestion = function() {
  const total = state.activeQuiz.test?.questions?.length || 0;
  if (state.activeQuiz.currentIndex < total - 1) {
    state.activeQuiz.currentIndex++;
    renderQuizRunner();
  }
};

window.prevQuestion = function() {
  if (state.activeQuiz.currentIndex > 0) {
    state.activeQuiz.currentIndex--;
    renderQuizRunner();
  }
};

window.confirmSubmitQuiz = function() {
  const { test, answers } = state.activeQuiz;
  const total = test?.questions?.length || 0;
  const answered = Object.keys(answers).length;
  const unanswered = total - answered;

  openModal(`
    <div style="text-align:center;">
      <div style="font-size:48px;margin-bottom:16px;">${unanswered > 0 ? '⚠️' : '✅'}</div>
      <h3 style="font-size:18px;font-weight:800;color:var(--text-primary);margin-bottom:8px;">Testni topshirish</h3>
      ${unanswered > 0
        ? `<p style="font-size:14px;color:var(--amber-400);margin-bottom:8px;"><strong>${unanswered} ta savol</strong>ga javob berilmadi!</p>
           <p style="font-size:13px;color:var(--text-secondary);margin-bottom:20px;">Javob berilmagan savollar noto'g'ri hisoblanadi.</p>`
        : `<p style="font-size:14px;color:var(--emerald-400);margin-bottom:8px;">Barcha ${total} ta savolga javob berdingiz!</p>
           <p style="font-size:13px;color:var(--text-secondary);margin-bottom:20px;">Natijangizni ko'rish uchun topshiring.</p>`
      }
      <div style="display:flex;gap:10px;">
        <button onclick="closeModal()" class="btn btn-ghost" style="flex:1;">Davom etish</button>
        <button onclick="submitQuiz()" class="btn btn-primary" style="flex:2;">
          <i class="fa-solid fa-paper-plane" style="font-size:11px;"></i> Topshirish
        </button>
      </div>
    </div>
  `);
};

window.submitQuiz = async function() {
  closeModal();
  const { test, studentName, answers } = state.activeQuiz;

  if (state.activeQuiz.timerInterval) {
    clearInterval(state.activeQuiz.timerInterval);
  }

  setLoading("Natija hisoblanmoqda...");

  try {
    const answersArray = Object.entries(answers).map(([qId, optId]) => ({
      QuestionId: qId,
      SelectedOptionId: optId
    }));

    const result = await api.submitStudentTest(test.id, {
      studentName: studentName,
      StudentName: studentName,
      Answers: answersArray,
      answers: answersArray
    });

    state.lastResult = {
      ...result,
      timeElapsed: state.activeQuiz.timeElapsed,
      testTitle: result.testTitle || test.title
    };
    state.currentView = 'result-view';
    renderResultView();
  } catch (err) {
    showToast(err.message || 'Xatolik yuz berdi', 'error');
    renderQuizRunner();
  }
};

// ── Result View ───────────────────────────────────────────────────
function renderResultView() {
  const r = state.lastResult;
  if (!r) { renderStudentCatalog(); return; }

  const pct = parseFloat(r.percentage || 0);
  const passed = r.isPassed;
  const passingPct = r.passingPercentage || 60;
  const svgDeg = Math.round((pct / 100) * 360);
  const timeMin = Math.floor((r.timeElapsed || 0) / 60);
  const timeSec = (r.timeElapsed || 0) % 60;

  appContainer.innerHTML = `
    <div style="max-width:600px;margin:0 auto;animation:fadeIn 0.5s ease-out;">

      <!-- Result Card -->
      <div class="glass-card" style="border-radius:24px;padding:40px;text-align:center;margin-bottom:20px;
        border:1px solid ${passed ? 'rgba(52,211,153,0.3)' : 'rgba(248,113,113,0.3)'};
        box-shadow:0 20px 60px ${passed ? 'rgba(52,211,153,0.12)' : 'rgba(248,113,113,0.12)'};">

        <!-- Status icon -->
        <div style="font-size:56px;margin-bottom:12px;animation:popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) 0.2s both;">
          ${passed ? '🏆' : '📖'}
        </div>

        <h2 style="font-size:24px;font-weight:900;margin-bottom:4px;
          color:${passed ? 'var(--emerald-400)' : 'var(--rose-400)'};">
          ${passed ? 'Tabriklaymiz!' : 'Keyingi safar!'}
        </h2>
        <p style="font-size:14px;color:var(--text-secondary);margin-bottom:28px;">
          ${passed ? 'Siz testdan muvaffaqiyatli o\'tdingiz!' : 'O\'tish chegarasiga yetmadingiz, yana urinib ko\'ring.'}
        </p>

        <!-- Score Circle -->
        <div style="position:relative;width:150px;height:150px;margin:0 auto 28px;
          background:conic-gradient(${passed ? 'var(--emerald-400)' : 'var(--rose-400)'} ${pct * 3.6}deg, rgba(255,255,255,0.05) 0);
          border-radius:50%;box-shadow:0 0 40px ${passed ? 'rgba(52,211,153,0.3)' : 'rgba(248,113,113,0.25)'};
          animation:popIn 0.6s cubic-bezier(0.34,1.56,0.64,1) 0.3s both;">
          <div style="position:absolute;inset:12px;border-radius:50%;background:#0a0f1e;display:flex;flex-direction:column;align-items:center;justify-content:center;">
            <span style="font-size:30px;font-weight:900;color:${passed ? 'var(--emerald-400)' : 'var(--rose-400)'};">${pct.toFixed(0)}%</span>
            <span style="font-size:11px;color:var(--text-muted);">${passed ? 'O\'tdingiz' : 'O\'tmadingiz'}</span>
          </div>
        </div>

        <!-- Stats Grid -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:24px;">
          <div style="background:rgba(15,23,42,0.6);border-radius:14px;padding:16px;border:1px solid var(--glass-border);">
            <div style="font-size:22px;font-weight:800;color:var(--text-primary);">${r.correctAnswersCount || 0} / ${r.totalQuestions || 0}</div>
            <div style="font-size:12px;color:var(--text-muted);">To'g'ri javoblar</div>
          </div>
          <div style="background:rgba(15,23,42,0.6);border-radius:14px;padding:16px;border:1px solid var(--glass-border);">
            <div style="font-size:22px;font-weight:800;color:var(--text-primary);">${r.score || 0} / ${r.maxScore || 0}</div>
            <div style="font-size:12px;color:var(--text-muted);">Ball</div>
          </div>
          <div style="background:rgba(15,23,42,0.6);border-radius:14px;padding:16px;border:1px solid var(--glass-border);">
            <div style="font-size:22px;font-weight:800;color:var(--amber-400);">${passingPct}%</div>
            <div style="font-size:12px;color:var(--text-muted);">O'tish chegarasi</div>
          </div>
          <div style="background:rgba(15,23,42,0.6);border-radius:14px;padding:16px;border:1px solid var(--glass-border);">
            <div style="font-size:22px;font-weight:800;color:var(--cyan-400);">${timeMin}:${String(timeSec).padStart(2,'0')}</div>
            <div style="font-size:12px;color:var(--text-muted);">Sarflangan vaqt</div>
          </div>
        </div>

        <div style="font-size:13px;color:var(--text-secondary);margin-bottom:24px;">
          <i class="fa-solid fa-user" style="color:var(--indigo-500);margin-right:6px;"></i>
          ${escHtml(r.studentName || state.activeQuiz.studentName)} •
          <span style="margin-left:4px;">${escHtml(r.testTitle || 'Test')}</span>
        </div>

        <!-- Passing bar -->
        <div style="margin-bottom:24px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);margin-bottom:6px;">
            <span>Natija: ${pct.toFixed(1)}%</span>
            <span>O'tish: ${passingPct}%</span>
          </div>
          <div style="position:relative;height:8px;background:rgba(255,255,255,0.06);border-radius:999px;overflow:visible;">
            <div style="height:100%;border-radius:999px;width:${Math.min(pct,100)}%;
              background:${passed ? 'linear-gradient(90deg,var(--emerald-400),#10b981)' : 'linear-gradient(90deg,var(--rose-400),#ef4444)'};
              transition:width 1s ease;"></div>
            <!-- Passing threshold marker -->
            <div style="position:absolute;top:-3px;left:${passingPct}%;transform:translateX(-50%);
              width:3px;height:14px;background:var(--amber-400);border-radius:2px;" title="O'tish chegarasi"></div>
          </div>
        </div>

        <!-- Actions -->
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button onclick="renderStudentCatalog()" class="btn btn-ghost" style="flex:1;min-width:140px;">
            <i class="fa-solid fa-arrow-left"></i> Testlar ro'yxati
          </button>
          <button onclick="startQuiz('${escHtml(r.testId || state.activeQuiz.test?.id || '')}')" class="btn btn-primary" style="flex:1;min-width:140px;">
            <i class="fa-solid fa-rotate-right"></i> Qayta yechish
          </button>
        </div>
      </div>
    </div>
  `;
}

// ================================================================
// ── TEACHER VIEWS ──────────────────────────────────────────────────
// ================================================================

async function renderTeacherDashboard() {
  state.currentView = 'teacher-dashboard';
  setLoading("Panel yuklanmoqda...");

  try {
    const [tests, subjects] = await Promise.all([
      api.getTests(),
      api.getSubjects()
    ]);
    state.tests = tests || [];
    state.subjects = subjects || [];
    updateConnectionBadge(api.getIsDemoMode());
  } catch {
    updateConnectionBadge(true);
  }

  const published = state.tests.filter(t => t.isPublished).length;
  const draft = state.tests.filter(t => !t.isPublished).length;
  const tab = state.teacherTab;

  appContainer.innerHTML = `
    <div style="animation:fadeIn 0.35s ease-out;">

      <!-- Dashboard Header -->
      <div style="margin-bottom:28px;">
        <h2 style="font-size:22px;font-weight:800;background:linear-gradient(135deg,#fff,#c7d2fe);
          -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:4px;">
          <i class="fa-solid fa-chalkboard-user" style="-webkit-text-fill-color:var(--indigo-500);margin-right:10px;"></i>
          O'qituvchi paneli
        </h2>
        <p style="font-size:14px;color:var(--text-secondary);">Xush kelibsiz, <strong style="color:var(--text-primary);">${escHtml(state.session?.username || 'O\'qituvchi')}</strong>! Platformani boshqaring.</p>
      </div>

      <!-- Stats Row -->
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px;margin-bottom:28px;" class="stagger-children">
        ${statCard('fa-list-check', 'Jami testlar', state.tests.length, 'var(--indigo-500)')}
        ${statCard('fa-globe', 'Nashr qilingan', published, 'var(--emerald-400)')}
        ${statCard('fa-pen-to-square', 'Qoralama', draft, 'var(--amber-400)')}
        ${statCard('fa-book-open', 'Fanlar', state.subjects.length, 'var(--cyan-400)')}
      </div>

      <!-- Tab Navigation -->
      <div style="display:flex;gap:2px;background:rgba(10,15,30,0.8);padding:4px;border-radius:14px;
        border:1px solid var(--glass-border);margin-bottom:20px;width:fit-content;">
        ${tabBtn('tests', 'fa-list-check', 'Testlar', tab)}
        ${tabBtn('subjects', 'fa-book-open', 'Fanlar', tab)}
        ${tabBtn('results', 'fa-chart-bar', 'Natijalar', tab)}
      </div>

      <!-- Tab Content -->
      <div id="tab-content">
        ${tab === 'tests' ? renderTeacherTestsTab() :
          tab === 'subjects' ? renderTeacherSubjectsTab() :
          renderTeacherResultsTab()}
      </div>
    </div>
  `;
}

function statCard(icon, label, value, color) {
  return `
    <div class="stat-card" style="animation:fadeInUp 0.4s ease-out both;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
        <div style="width:40px;height:40px;border-radius:12px;background:${color}22;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <i class="fa-solid ${icon}" style="color:${color};font-size:16px;"></i>
        </div>
        <span style="font-size:13px;color:var(--text-secondary);font-weight:500;">${label}</span>
      </div>
      <div style="font-size:32px;font-weight:900;background:linear-gradient(135deg,#fff,#a5b4fc);
        -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;line-height:1;">
        ${value}
      </div>
    </div>`;
}

function tabBtn(id, icon, label, currentTab) {
  const isActive = currentTab === id;
  return `<button onclick="switchTeacherTab('${id}')"
    style="padding:9px 20px;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;border:none;
      display:flex;align-items:center;gap:7px;transition:all 0.2s;
      ${isActive ? 'background:var(--indigo-600);color:white;box-shadow:0 4px 12px rgba(99,102,241,0.35);'
                 : 'background:transparent;color:var(--text-secondary);'}"
    onmouseover="${!isActive ? "this.style.color='var(--text-primary)'" : ''}"
    onmouseout="${!isActive ? "this.style.color='var(--text-secondary)'" : ''}">
    <i class="fa-solid ${icon}" style="font-size:12px;"></i>${label}
  </button>`;
}

window.switchTeacherTab = function(tab) {
  state.teacherTab = tab;
  renderTeacherDashboard();
};

// ── Tests Tab ─────────────────────────────────────────────────────
function renderTeacherTestsTab() {
  if (state.tests.length === 0) {
    return `<div>
      ${emptyState('📋', 'Hali test qo\'shilmagan', 'Birinchi testingizni yarating va o\'quvchilarga yuboring!',
        `<button onclick="openCreateTestModal()" class="btn btn-primary">
          <i class="fa-solid fa-plus"></i> Yangi test yaratish
        </button>`)}
    </div>`;
  }

  return `
    <div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
        <h3 style="font-size:16px;font-weight:700;color:var(--text-primary);">
          <i class="fa-solid fa-list-check" style="color:var(--indigo-500);margin-right:8px;"></i>Barcha testlar
        </h3>
        <button onclick="openCreateTestModal()" class="btn btn-primary btn-sm">
          <i class="fa-solid fa-plus"></i> Yangi test
        </button>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;" class="stagger-children">
        ${state.tests.map((t, i) => renderTeacherTestRow(t, i)).join('')}
      </div>
    </div>
  `;
}

function renderTeacherTestRow(t, index) {
  const isPublished = t.isPublished;
  return `
    <div class="glass-card" style="border-radius:14px;padding:18px 22px;
      animation:fadeInUp 0.35s ease-out ${index * 50}ms both;">
      <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
        <div style="flex:1;min-width:200px;">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:4px;">
            <h4 style="font-size:15px;font-weight:700;color:var(--text-primary);">${escHtml(t.title)}</h4>
            <span class="badge ${isPublished ? 'badge-published' : 'badge-draft'}">
              <i class="fa-solid ${isPublished ? 'fa-circle-check' : 'fa-circle-dot'}" style="font-size:9px;"></i>
              ${isPublished ? 'Nashr' : 'Qoralama'}
            </span>
          </div>
          <div style="display:flex;gap:14px;font-size:12px;color:var(--text-muted);">
            <span><i class="fa-solid fa-book" style="margin-right:4px;color:var(--indigo-500);"></i>${escHtml(t.subjectName || 'Fan')}</span>
            <span><i class="fa-solid fa-circle-question" style="margin-right:4px;color:var(--cyan-400);"></i>${t.questionsCount || 0} savol</span>
          </div>
        </div>
        <!-- Actions -->
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button onclick="openQuestionsManager('${escHtml(t.id)}')" class="btn btn-secondary btn-sm" title="Savollarni boshqarish">
            <i class="fa-solid fa-circle-question"></i> Savollar
          </button>
          <button onclick="viewTestResults('${escHtml(t.id)}')" class="btn btn-ghost btn-sm" title="Natijalar">
            <i class="fa-solid fa-chart-bar"></i> Natijalar
          </button>
          <button onclick="togglePublish('${escHtml(t.id)}', ${isPublished})"
            class="btn btn-sm ${isPublished ? 'btn-danger' : 'btn-secondary'}" title="${isPublished ? 'Yashirish' : 'Nashr qilish'}">
            <i class="fa-solid ${isPublished ? 'fa-eye-slash' : 'fa-globe'}"></i>
            ${isPublished ? 'Yashirish' : 'Nashr'}
          </button>
          <button onclick="confirmDeleteTest('${escHtml(t.id)}', '${escHtml(t.title)}')" class="btn btn-danger btn-sm" title="O'chirish">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

// ── Subjects Tab ──────────────────────────────────────────────────
function renderTeacherSubjectsTab() {
  return `
    <div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
        <h3 style="font-size:16px;font-weight:700;color:var(--text-primary);">
          <i class="fa-solid fa-book-open" style="color:var(--cyan-400);margin-right:8px;"></i>Fanlar
        </h3>
        <button onclick="openAddSubjectModal()" class="btn btn-primary btn-sm">
          <i class="fa-solid fa-plus"></i> Fan qo'shish
        </button>
      </div>
      ${state.subjects.length === 0
        ? emptyState('📚', 'Fan qo\'shilmagan', 'Birinchi fanni qo\'shing!',
            `<button onclick="openAddSubjectModal()" class="btn btn-primary"><i class="fa-solid fa-plus"></i> Fan qo'shish</button>`)
        : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;" class="stagger-children">
            ${state.subjects.map((s, i) => `
              <div class="glass-card" style="border-radius:14px;padding:18px 20px;display:flex;align-items:center;
                justify-content:space-between;animation:fadeInUp 0.35s ease-out ${i*50}ms both;">
                <div style="display:flex;align-items:center;gap:12px;">
                  <div style="width:38px;height:38px;border-radius:10px;background:rgba(34,211,238,0.1);
                    display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                    <i class="fa-solid fa-book" style="color:var(--cyan-400);"></i>
                  </div>
                  <div>
                    <div style="font-size:15px;font-weight:700;color:var(--text-primary);">${escHtml(s.name)}</div>
                    <div style="font-size:11px;color:var(--text-muted);">
                      ${state.tests.filter(t => t.subjectName === s.name).length} ta test
                    </div>
                  </div>
                </div>
                <button onclick="confirmDeleteSubject('${escHtml(s.id)}','${escHtml(s.name)}')" class="btn btn-danger btn-sm">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            `).join('')}
           </div>`
      }
    </div>
  `;
}

// ── Results Tab ───────────────────────────────────────────────────
function renderTeacherResultsTab() {
  const publishedTests = state.tests.filter(t => t.isPublished);
  return `
    <div>
      <h3 style="font-size:16px;font-weight:700;color:var(--text-primary);margin-bottom:16px;">
        <i class="fa-solid fa-chart-bar" style="color:var(--purple-500);margin-right:8px;"></i>Test natijalari
      </h3>
      ${publishedTests.length === 0
        ? emptyState('📊', 'Nashr qilingan test yo\'q', 'Testlarni nashr qilganingizdan so\'ng natijalar bu yerda ko\'rinadi.')
        : `<div style="display:flex;flex-direction:column;gap:10px;" class="stagger-children">
            ${publishedTests.map((t, i) => `
              <div class="glass-card" style="border-radius:14px;padding:18px 22px;animation:fadeInUp 0.35s ease-out ${i*50}ms both;
                cursor:pointer;" onclick="viewTestResults('${escHtml(t.id)}')"
                onmouseover="this.style.transform='translateY(-2px)'"
                onmouseout="this.style.transform='translateY(0)'">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                  <div>
                    <div style="font-size:15px;font-weight:700;color:var(--text-primary);margin-bottom:4px;">${escHtml(t.title)}</div>
                    <div style="font-size:12px;color:var(--text-muted);">
                      <i class="fa-solid fa-book" style="color:var(--indigo-500);margin-right:4px;"></i>${escHtml(t.subjectName || 'Fan')}
                      <span style="margin:0 8px;opacity:0.4;">•</span>
                      <i class="fa-solid fa-circle-question" style="color:var(--cyan-400);margin-right:4px;"></i>${t.questionsCount || 0} savol
                    </div>
                  </div>
                  <button class="btn btn-secondary btn-sm">
                    <i class="fa-solid fa-chart-line"></i> Ko'rish
                  </button>
                </div>
              </div>
            `).join('')}
           </div>`
      }
    </div>
  `;
}

// ── Create Test Modal ─────────────────────────────────────────────
window.openCreateTestModal = function() {
  openModal(`
    <div>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;">
        <div style="width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,var(--indigo-600),var(--purple-500));
          display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;">📋</div>
        <div>
          <h3 style="font-size:18px;font-weight:800;color:var(--text-primary);margin-bottom:2px;">Yangi test yaratish</h3>
          <p style="font-size:13px;color:var(--text-secondary);">Test ma'lumotlarini kiriting</p>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Fan *</label>
        <select id="ct-subject" class="input-field" style="cursor:pointer;" required>
          <option value="">— Fanni tanlang —</option>
          ${state.subjects.map(s => `<option value="${escHtml(s.id)}">${escHtml(s.name)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Test nomi *</label>
        <div class="input-wrapper">
          <i class="input-icon fa-solid fa-file-lines"></i>
          <input type="text" id="ct-title" class="input-field" placeholder="Masalan: Algebra va Geometriya" required />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Tavsif (ixtiyoriy)</label>
        <textarea id="ct-desc" class="input-field" rows="2" placeholder="Test haqida qisqacha ma'lumot..."
          style="resize:vertical;min-height:70px;"></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">O'tish foizi (%) *</label>
        <div class="input-wrapper">
          <i class="input-icon fa-solid fa-bullseye"></i>
          <input type="number" id="ct-pct" class="input-field" value="60" min="0" max="100" required />
        </div>
      </div>

      <div style="display:flex;gap:10px;margin-top:4px;">
        <button onclick="closeModal()" class="btn btn-ghost" style="flex:1;">Bekor</button>
        <button onclick="createTest()" class="btn btn-primary" style="flex:2;">
          <i class="fa-solid fa-plus"></i> Yaratish
        </button>
      </div>
    </div>
  `);

  setTimeout(() => document.getElementById('ct-title')?.focus(), 100);
};

window.createTest = async function() {
  const subjectId = document.getElementById('ct-subject')?.value;
  const title = document.getElementById('ct-title')?.value.trim();
  const description = document.getElementById('ct-desc')?.value.trim();
  const passingPct = parseInt(document.getElementById('ct-pct')?.value) || 60;

  if (!subjectId) { showToast('Fan tanlang!', 'warning'); return; }
  if (!title) { showToast('Test nomini kiriting!', 'warning'); return; }
  if (passingPct < 0 || passingPct > 100) { showToast("O'tish foizi 0-100 oralig'ida bo'lishi kerak!", 'warning'); return; }

  closeModal();
  try {
    await api.createTest({
      SubjectId: subjectId, subjectId,
      Title: title, title,
      Description: description, description,
      PassingPercentage: passingPct, passingPercentage: passingPct
    });
    showToast('Test muvaffaqiyatli yaratildi!', 'success');
    renderTeacherDashboard();
  } catch (err) {
    showToast(err.message || 'Test yaratilmadi', 'error');
  }
};

// ── Toggle Publish ────────────────────────────────────────────────
window.togglePublish = async function(testId, isCurrentlyPublished) {
  try {
    if (isCurrentlyPublished) {
      await api.unpublishTest(testId);
      showToast("Test yashirildi", 'info');
    } else {
      await api.publishTest(testId);
      showToast("Test nashr qilindi! ✅", 'success');
    }
    renderTeacherDashboard();
  } catch (err) {
    showToast(err.message || 'Xatolik yuz berdi', 'error');
  }
};

// ── Delete Test ───────────────────────────────────────────────────
window.confirmDeleteTest = function(testId, testTitle) {
  openModal(`
    <div style="text-align:center;">
      <div style="font-size:48px;margin-bottom:12px;">🗑️</div>
      <h3 style="font-size:18px;font-weight:800;color:var(--text-primary);margin-bottom:8px;">Testni o'chirish</h3>
      <p style="font-size:14px;color:var(--text-secondary);margin-bottom:6px;">
        Quyidagi testni o'chirmoqchisiz:
      </p>
      <p style="font-size:15px;font-weight:700;color:var(--rose-400);margin-bottom:20px;">"${escHtml(testTitle)}"</p>
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:24px;">Bu amalni qaytarib bo'lmaydi!</p>
      <div style="display:flex;gap:10px;">
        <button onclick="closeModal()" class="btn btn-ghost" style="flex:1;">Bekor</button>
        <button onclick="deleteTest('${escHtml(testId)}')" class="btn btn-danger" style="flex:1;">
          <i class="fa-solid fa-trash"></i> O'chirish
        </button>
      </div>
    </div>
  `);
};

window.deleteTest = async function(testId) {
  closeModal();
  try {
    await api.deleteTest(testId);
    showToast("Test o'chirildi", 'info');
    renderTeacherDashboard();
  } catch (err) {
    showToast(err.message || 'Xatolik', 'error');
  }
};

// ── Subjects: Add/Delete ──────────────────────────────────────────
window.openAddSubjectModal = function() {
  openModal(`
    <div>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:22px;">
        <div style="width:44px;height:44px;border-radius:12px;background:rgba(34,211,238,0.12);
          display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;">📚</div>
        <div>
          <h3 style="font-size:18px;font-weight:800;color:var(--text-primary);">Yangi fan qo'shish</h3>
          <p style="font-size:13px;color:var(--text-secondary);">Fan nomini kiriting</p>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Fan nomi *</label>
        <div class="input-wrapper">
          <i class="input-icon fa-solid fa-book"></i>
          <input type="text" id="sub-name" class="input-field" placeholder="Masalan: Matematika" required />
        </div>
      </div>
      <div style="display:flex;gap:10px;">
        <button onclick="closeModal()" class="btn btn-ghost" style="flex:1;">Bekor</button>
        <button onclick="addSubject()" class="btn btn-primary" style="flex:2;">
          <i class="fa-solid fa-plus"></i> Qo'shish
        </button>
      </div>
    </div>
  `);
  setTimeout(() => document.getElementById('sub-name')?.focus(), 100);
};

window.addSubject = async function() {
  const name = document.getElementById('sub-name')?.value.trim();
  if (!name) { showToast('Fan nomini kiriting!', 'warning'); return; }
  closeModal();
  try {
    await api.createSubject(name);
    showToast('Fan qo\'shildi!', 'success');
    renderTeacherDashboard();
  } catch (err) {
    showToast(err.message || 'Xatolik', 'error');
  }
};

window.confirmDeleteSubject = function(subId, subName) {
  openModal(`
    <div style="text-align:center;">
      <div style="font-size:48px;margin-bottom:12px;">⚠️</div>
      <h3 style="font-size:18px;font-weight:800;color:var(--text-primary);margin-bottom:8px;">Fanni o'chirish</h3>
      <p style="font-size:14px;color:var(--rose-400);margin-bottom:6px;font-weight:600;">"${escHtml(subName)}"</p>
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:24px;">Bu fanga tegishli testlar ham ta'sirlanishi mumkin!</p>
      <div style="display:flex;gap:10px;">
        <button onclick="closeModal()" class="btn btn-ghost" style="flex:1;">Bekor</button>
        <button onclick="deleteSubject('${escHtml(subId)}')" class="btn btn-danger" style="flex:1;">
          <i class="fa-solid fa-trash"></i> O'chirish
        </button>
      </div>
    </div>
  `);
};

window.deleteSubject = async function(subId) {
  closeModal();
  try {
    await api.deleteSubject(subId);
    showToast("Fan o'chirildi", 'info');
    renderTeacherDashboard();
  } catch (err) {
    showToast(err.message || 'Xatolik', 'error');
  }
};

// ── Question Builder ──────────────────────────────────────────────
window.openQuestionsManager = async function(testId) {
  state.selectedTestForQuestions = testId;
  state.currentView = 'question-builder';
  renderQuestionBuilder();
};

async function renderQuestionBuilder() {
  const testId = state.selectedTestForQuestions;
  if (!testId) { renderTeacherDashboard(); return; }

  setLoading("Savollar yuklanmoqda...");

  let test = null;
  try {
    test = await api.getTestById(testId);
  } catch {
    showToast('Test yuklanmadi', 'error');
    renderTeacherDashboard();
    return;
  }

  const questions = test.questions || [];

  appContainer.innerHTML = `
    <div style="max-width:800px;margin:0 auto;animation:fadeIn 0.35s ease-out;">

      <!-- Back button & Header -->
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:24px;">
        <button onclick="goBackToDashboard()" class="btn btn-ghost btn-sm">
          <i class="fa-solid fa-arrow-left"></i> Orqaga
        </button>
        <div style="flex:1;">
          <h2 style="font-size:18px;font-weight:800;color:var(--text-primary);margin-bottom:2px;">${escHtml(test.title)}</h2>
          <p style="font-size:13px;color:var(--text-secondary);">${questions.length} ta savol • Savollarni boshqarish</p>
        </div>
        <button onclick="openAddQuestionModal('${escHtml(testId)}')" class="btn btn-primary btn-sm">
          <i class="fa-solid fa-plus"></i> Savol qo'shish
        </button>
      </div>

      <!-- Questions List -->
      <div id="questions-list">
        ${questions.length === 0
          ? emptyState('❓', 'Hali savol qo\'shilmagan', 'Birinchi savolingizni qo\'shing!',
              `<button onclick="openAddQuestionModal('${escHtml(testId)}')" class="btn btn-primary">
                <i class="fa-solid fa-plus"></i> Savol qo'shish
              </button>`)
          : questions.map((q, i) => renderQuestionCard(q, i)).join('')
        }
      </div>

      <!-- Add Question btn at bottom -->
      ${questions.length > 0 ? `
      <div style="margin-top:16px;text-align:center;">
        <button onclick="openAddQuestionModal('${escHtml(testId)}')" class="btn btn-secondary">
          <i class="fa-solid fa-plus"></i> Yana savol qo'shish
        </button>
      </div>` : ''}
    </div>
  `;
}

function renderQuestionCard(q, index) {
  return `
    <div class="glass-card" style="border-radius:14px;padding:22px;margin-bottom:12px;
      animation:fadeInUp 0.35s ease-out ${index*50}ms both;">
      <div style="display:flex;align-items:flex-start;gap:12px;">
        <div style="width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,var(--indigo-600),var(--purple-500));
          display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:white;flex-shrink:0;margin-top:1px;">
          ${index + 1}
        </div>
        <div style="flex:1;">
          <p style="font-size:15px;font-weight:600;color:var(--text-primary);margin-bottom:12px;line-height:1.5;">
            ${escHtml(q.text)}
          </p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${(q.options || []).map((opt, oi) => {
              const letter = String.fromCharCode(65 + oi);
              return `
                <div style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:8px;
                  ${opt.isCorrect ? 'background:rgba(52,211,153,0.12);border:1px solid rgba(52,211,153,0.3);' : 'background:rgba(15,23,42,0.5);border:1px solid var(--glass-border);'}">
                  <span style="width:22px;height:22px;border-radius:6px;font-size:11px;font-weight:700;flex-shrink:0;
                    display:flex;align-items:center;justify-content:center;
                    ${opt.isCorrect ? 'background:var(--emerald-400);color:#0a0f1e;' : 'background:rgba(255,255,255,0.06);color:var(--text-muted);'}">
                    ${letter}
                  </span>
                  <span style="font-size:13px;color:${opt.isCorrect ? 'var(--emerald-400)' : 'var(--text-secondary)'};font-weight:${opt.isCorrect ? '600' : '400'};">
                    ${escHtml(opt.text)}
                    ${opt.isCorrect ? '<i class="fa-solid fa-check" style="margin-left:4px;font-size:10px;"></i>' : ''}
                  </span>
                </div>`;
            }).join('')}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px;">
            <span style="font-size:12px;color:var(--text-muted);">
              <i class="fa-solid fa-star" style="color:var(--amber-400);margin-right:4px;"></i>${q.points || 0} ball
            </span>
            <button onclick="confirmDeleteQuestion('${escHtml(q.id)}')" class="btn btn-danger btn-sm">
              <i class="fa-solid fa-trash"></i> O'chirish
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

window.openAddQuestionModal = function(testId) {
  openModal(`
    <div style="max-height:80vh;overflow-y:auto;padding-right:4px;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:22px;">
        <div style="width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,var(--indigo-600),var(--purple-500));
          display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;">❓</div>
        <div>
          <h3 style="font-size:18px;font-weight:800;color:var(--text-primary);">Yangi savol qo'shish</h3>
          <p style="font-size:13px;color:var(--text-secondary);">Savol va 4 ta javob variantini kiriting</p>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Savol matni *</label>
        <textarea id="q-text" class="input-field" rows="3" placeholder="Savol matnini kiriting..." style="resize:vertical;min-height:80px;"></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Ball *</label>
        <div class="input-wrapper">
          <i class="input-icon fa-solid fa-star"></i>
          <input type="number" id="q-points" class="input-field" value="5" min="1" max="100" />
        </div>
      </div>

      <div style="margin-bottom:16px;">
        <label class="form-label" style="margin-bottom:12px;display:block;">
          Javob variantlari * <span style="color:var(--emerald-400);font-size:11px;">(to'g'ri javobni belgilang)</span>
        </label>
        ${['A', 'B', 'C', 'D'].map((letter, i) => `
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
            <div style="width:32px;height:32px;border-radius:8px;background:rgba(99,102,241,0.12);
              display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--indigo-500);font-size:13px;flex-shrink:0;">
              ${letter}
            </div>
            <input type="text" id="opt-text-${i}" class="input-field" placeholder="${letter} varianti..." style="flex:1;" />
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;flex-shrink:0;
              padding:8px 12px;border-radius:8px;border:1.5px solid var(--glass-border);
              background:rgba(15,23,42,0.4);font-size:12px;color:var(--text-secondary);
              transition:all 0.2s;" id="radio-label-${i}">
              <input type="radio" name="correct-opt" id="opt-correct-${i}" value="${i}"
                onclick="highlightCorrectOption(${i})"
                style="accent-color:var(--emerald-400);" />
              To'g'ri
            </label>
          </div>
        `).join('')}
      </div>

      <div style="display:flex;gap:10px;">
        <button onclick="closeModal()" class="btn btn-ghost" style="flex:1;">Bekor</button>
        <button onclick="addQuestion('${escHtml(testId)}')" class="btn btn-primary" style="flex:2;">
          <i class="fa-solid fa-plus"></i> Qo'shish
        </button>
      </div>
    </div>
  `);
  setTimeout(() => document.getElementById('q-text')?.focus(), 100);
};

window.highlightCorrectOption = function(index) {
  ['A', 'B', 'C', 'D'].forEach((_, i) => {
    const label = document.getElementById(`radio-label-${i}`);
    if (label) {
      label.style.borderColor = i === index ? 'var(--emerald-400)' : 'var(--glass-border)';
      label.style.background = i === index ? 'rgba(52,211,153,0.1)' : 'rgba(15,23,42,0.4)';
      label.style.color = i === index ? 'var(--emerald-400)' : 'var(--text-secondary)';
    }
  });
};

window.addQuestion = async function(testId) {
  const text = document.getElementById('q-text')?.value.trim();
  const points = parseInt(document.getElementById('q-points')?.value) || 5;
  const correctRadio = document.querySelector('input[name="correct-opt"]:checked');

  if (!text) { showToast('Savol matnini kiriting!', 'warning'); return; }
  if (!correctRadio) { showToast('To\'g\'ri javobni belgilang!', 'warning'); return; }

  const correctIndex = parseInt(correctRadio.value);
  const options = [0, 1, 2, 3].map(i => {
    const optText = document.getElementById(`opt-text-${i}`)?.value.trim() || '';
    return { text: optText, Text: optText, isCorrect: i === correctIndex, IsCorrect: i === correctIndex };
  });

  if (options.some(o => !o.text)) { showToast('Barcha 4 ta javob variantini kiriting!', 'warning'); return; }

  closeModal();
  try {
    await api.addQuestion(testId, { text, Text: text, points, Points: points, options, Options: options });
    showToast('Savol qo\'shildi!', 'success');
    openQuestionsManager(testId);
  } catch (err) {
    showToast(err.message || 'Xatolik', 'error');
  }
};

window.confirmDeleteQuestion = function(questionId) {
  openModal(`
    <div style="text-align:center;">
      <div style="font-size:48px;margin-bottom:12px;">🗑️</div>
      <h3 style="font-size:18px;font-weight:800;color:var(--text-primary);margin-bottom:8px;">Savolni o'chirish</h3>
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:24px;">Bu savolni o'chirishni tasdiqlaysizmi?</p>
      <div style="display:flex;gap:10px;">
        <button onclick="closeModal()" class="btn btn-ghost" style="flex:1;">Bekor</button>
        <button onclick="deleteQuestion('${escHtml(questionId)}')" class="btn btn-danger" style="flex:1;">
          <i class="fa-solid fa-trash"></i> O'chirish
        </button>
      </div>
    </div>
  `);
};

window.deleteQuestion = async function(questionId) {
  closeModal();
  const testId = state.selectedTestForQuestions;
  try {
    await api.deleteQuestion(questionId);
    showToast("Savol o'chirildi", 'info');
    openQuestionsManager(testId);
  } catch (err) {
    showToast(err.message || 'Xatolik', 'error');
  }
};

// ── View Test Results ─────────────────────────────────────────────
window.viewTestResults = async function(testId) {
  state.selectedTestForResults = testId;
  state.teacherTab = 'results';
  setLoading("Natijalar yuklanmoqda...");

  try {
    const [results, test] = await Promise.all([
      api.getTestResults(testId),
      api.getTestById(testId)
    ]);

    state.resultsList = results || [];
    const totalAttempts = results.length;
    const passed = results.filter(r => r.isPassed).length;
    const avgPct = totalAttempts > 0
      ? (results.reduce((s, r) => s + (r.percentage || 0), 0) / totalAttempts).toFixed(1)
      : 0;

    appContainer.innerHTML = `
      <div style="max-width:800px;margin:0 auto;animation:fadeIn 0.35s ease-out;">

        <div style="display:flex;align-items:center;gap:14px;margin-bottom:24px;flex-wrap:wrap;">
          <button onclick="renderTeacherDashboard()" class="btn btn-ghost btn-sm">
            <i class="fa-solid fa-arrow-left"></i> Orqaga
          </button>
          <div>
            <h2 style="font-size:18px;font-weight:800;color:var(--text-primary);margin-bottom:2px;">${escHtml(test?.title || 'Test natijalari')}</h2>
            <p style="font-size:13px;color:var(--text-secondary);">Barcha urinishlar natijalari</p>
          </div>
        </div>

        <!-- Summary stats -->
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;margin-bottom:24px;">
          ${statCard('fa-users', 'Jami urinishlar', totalAttempts, 'var(--indigo-500)')}
          ${statCard('fa-circle-check', 'O\'tganlar', passed, 'var(--emerald-400)')}
          ${statCard('fa-circle-xmark', 'O\'tmaganlar', totalAttempts - passed, 'var(--rose-400)')}
          ${statCard('fa-chart-line', 'O\'rtacha %', avgPct + '%', 'var(--amber-400)')}
        </div>

        <!-- Results Table -->
        ${results.length === 0
          ? emptyState('📊', 'Hali hech kim test yechmagan', 'Test nashr qilingan, o\'quvchilar uringanida natijalar bu yerda ko\'rinadi.')
          : `<div class="glass-card" style="border-radius:16px;overflow:hidden;">
              <table style="width:100%;border-collapse:collapse;">
                <thead>
                  <tr style="background:rgba(99,102,241,0.08);border-bottom:1px solid var(--glass-border);">
                    <th style="padding:14px 18px;text-align:left;font-size:12px;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.8px;">#</th>
                    <th style="padding:14px 18px;text-align:left;font-size:12px;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.8px;">O'quvchi</th>
                    <th style="padding:14px 18px;text-align:center;font-size:12px;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.8px;">Ball</th>
                    <th style="padding:14px 18px;text-align:center;font-size:12px;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.8px;">%</th>
                    <th style="padding:14px 18px;text-align:center;font-size:12px;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.8px;">Natija</th>
                    <th style="padding:14px 18px;text-align:right;font-size:12px;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.8px;">Vaqt</th>
                  </tr>
                </thead>
                <tbody>
                  ${results.map((r, i) => `
                    <tr style="border-bottom:1px solid rgba(255,255,255,0.04);transition:background 0.2s;"
                      onmouseover="this.style.background='rgba(99,102,241,0.05)'"
                      onmouseout="this.style.background='transparent'">
                      <td style="padding:14px 18px;font-size:13px;color:var(--text-muted);font-weight:600;">${i + 1}</td>
                      <td style="padding:14px 18px;">
                        <div style="display:flex;align-items:center;gap:10px;">
                          <div style="width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,var(--indigo-600),var(--purple-500));
                            display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:white;flex-shrink:0;">
                            ${(r.studentName || '?').charAt(0).toUpperCase()}
                          </div>
                          <span style="font-size:14px;font-weight:600;color:var(--text-primary);">${escHtml(r.studentName || 'Noma\'lum')}</span>
                        </div>
                      </td>
                      <td style="padding:14px 18px;text-align:center;font-size:14px;font-weight:700;color:var(--text-primary);">
                        ${r.score || 0} / ${r.maxScore || 0}
                      </td>
                      <td style="padding:14px 18px;text-align:center;">
                        <span style="font-size:14px;font-weight:700;color:${r.isPassed ? 'var(--emerald-400)' : 'var(--rose-400)'};">
                          ${parseFloat(r.percentage || 0).toFixed(1)}%
                        </span>
                      </td>
                      <td style="padding:14px 18px;text-align:center;">
                        <span class="badge ${r.isPassed ? 'badge-passed' : 'badge-failed'}">
                          <i class="fa-solid ${r.isPassed ? 'fa-check' : 'fa-xmark'}" style="font-size:9px;"></i>
                          ${r.isPassed ? 'O\'tdi' : 'O\'tmadi'}
                        </span>
                      </td>
                      <td style="padding:14px 18px;text-align:right;font-size:12px;color:var(--text-muted);">
                        ${r.submittedAt ? formatDate(r.submittedAt) : '—'}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>`
        }
      </div>
    `;
  } catch (err) {
    showToast('Natijalar yuklanmadi', 'error');
    renderTeacherDashboard();
  }
};

// ── Back to Dashboard ─────────────────────────────────────────────
window.goBackToDashboard = function() {
  state.selectedTestForQuestions = null;
  renderTeacherDashboard();
};

// ── Utilities ─────────────────────────────────────────────────────
function formatDate(dateStr) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('uz-Latn', { day: '2-digit', month: '2-digit', year: 'numeric' })
      + ' ' + d.toLocaleTimeString('uz-Latn', { hour: '2-digit', minute: '2-digit' });
  } catch { return dateStr; }
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 6) return 'Xayrli kecha';
  if (h < 12) return 'Xayrli tong';
  if (h < 18) return 'Xayrli kun';
  return 'Xayrli kech';
}

// Expose globals
window.renderStudentCatalog = renderStudentCatalog;
window.renderTeacherDashboard = renderTeacherDashboard;
window.closeModal = closeModal;
window.showToast = showToast;
