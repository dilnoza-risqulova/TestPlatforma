// TestPlatforma API Client & Data Provider with Automatic Mock Fallback

const API_BASE_URL = window.location.origin + '/api';

// Live vs Demo state
let isDemoMode = false;

// Mock database in memory for Demo / Offline Mode
let mockSubjects = [
  { id: 'sub-1', name: 'Matematika' },
  { id: 'sub-2', name: 'Fizika' },
  { id: 'sub-3', name: 'Dasturlash (C# & .NET)' }
];

let mockTests = [
  {
    id: 'test-1',
    subjectId: 'sub-1',
    subjectName: 'Matematika',
    title: 'Algebra va Geometriya Asoslari',
    description: 'Tenglamalar, tengsizliklar va 3D geometrik shakllar bo\'yicha bilimlarni sinash.',
    passingPercentage: 70,
    questionsCount: 3,
    isPublished: true,
    questions: [
      {
        id: 'q-1',
        text: '2x + 10 = 20 tenglamada x nechaga teng?',
        points: 5,
        options: [
          { id: 'opt-1', text: '5', isCorrect: true },
          { id: 'opt-2', text: '10', isCorrect: false },
          { id: 'opt-3', text: '15', isCorrect: false },
          { id: 'opt-4', text: '20', isCorrect: false }
        ]
      },
      {
        id: 'q-2',
        text: 'Kvadratning tomoni 6 sm ga teng bo\'lsa, uning yuzi qanchaga teng?',
        points: 5,
        options: [
          { id: 'opt-5', text: '12 sm²', isCorrect: false },
          { id: 'opt-6', text: '24 sm²', isCorrect: false },
          { id: 'opt-7', text: '36 sm²', isCorrect: true },
          { id: 'opt-8', text: '48 sm²', isCorrect: false }
        ]
      },
      {
        id: 'q-3',
        text: 'Doiraning yuzi formulasi qaysi?',
        points: 5,
        options: [
          { id: 'opt-9', text: 'S = π * r²', isCorrect: true },
          { id: 'opt-10', text: 'S = 2 * π * r', isCorrect: false },
          { id: 'opt-11', text: 'S = a * b', isCorrect: false },
          { id: 'opt-12', text: 'S = (a + b) / 2', isCorrect: false }
        ]
      }
    ]
  },
  {
    id: 'test-2',
    subjectId: 'sub-3',
    subjectName: 'Dasturlash (C# & .NET)',
    title: 'C# va EF Core Backend Testi',
    description: 'OOP prinsiplari, LINQ hamda Entity Framework Core bilimlari.',
    passingPercentage: 60,
    questionsCount: 2,
    isPublished: true,
    questions: [
      {
        id: 'q-4',
        text: 'C# da obyekt xotiradan qaysi mexanizm orqali avtomatik tozalanadi?',
        points: 10,
        options: [
          { id: 'opt-13', text: 'Garbage Collector (GC)', isCorrect: true },
          { id: 'opt-14', text: 'Memory Leak Cleaner', isCorrect: false },
          { id: 'opt-15', text: 'Manual Free()', isCorrect: false },
          { id: 'opt-16', text: 'Task Manager', isCorrect: false }
        ]
      },
      {
        id: 'q-5',
        text: 'ASP.NET Core da Dependency Injection uchun qaysi lifetime xotirada so'rov (request) davomida bir martalik obyekt yaratadi?',
        points: 10,
        options: [
          { id: 'opt-17', text: 'Singleton', isCorrect: false },
          { id: 'opt-18', text: 'Scoped', isCorrect: true },
          { id: 'opt-19', text: 'Transient', isCorrect: false },
          { id: 'opt-20', text: 'Static', isCorrect: false }
        ]
      }
    ]
  }
];

let mockAttempts = [
  {
    id: 'att-1',
    testId: 'test-1',
    studentName: 'AliCom Developer',
    correctAnswersCount: 3,
    totalQuestions: 3,
    score: 15,
    maxScore: 15,
    percentage: 100.0,
    isPassed: true,
    submittedAt: new Date(Date.now() - 3600000).toISOString()
  }
];

// Helper Fetch wrapper
async function request(endpoint, options = {}) {
  if (isDemoMode) {
    throw new Error('DEMO_MODE');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);

  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      signal: controller.signal,
      ...options
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errorJson = await res.json().catch(() => ({}));
      throw new Error(errorJson.message || `Server xatosi: ${res.status}`);
    }

    const json = await res.json();
    return json.data !== undefined ? json.data : json;
  } catch (err) {
    clearTimeout(timeoutId);
    console.warn('Backend so\'rovida xatolik yoki timeout yuz berdi. Demo rejimga o\'tildi.', err);
    setDemoMode(true);
    throw new Error('DEMO_MODE_ACTIVATED');
  }
}

// API Methods
const api = {
  getIsDemoMode: () => isDemoMode,
  setDemoMode: (val) => { isDemoMode = val; },

  // Subjects
  getSubjects: async () => {
    try {
      return await request('/subjects');
    } catch {
      return [...mockSubjects];
    }
  },

  createSubject: async (name) => {
    try {
      return await request('/subjects', {
        method: 'POST',
        body: JSON.stringify({ name })
      });
    } catch {
      const newSub = { id: 'sub-' + Date.now(), name };
      mockSubjects.push(newSub);
      return newSub;
    }
  },

  deleteSubject: async (id) => {
    try {
      return await request(`/subjects/${id}`, { method: 'DELETE' });
    } catch {
      mockSubjects = mockSubjects.filter(s => s.id !== id);
      return true;
    }
  },

  // Tests (Teacher)
  getTests: async () => {
    try {
      return await request('/tests');
    } catch {
      return mockTests.map(t => ({
        id: t.id,
        title: t.title,
        subjectName: mockSubjects.find(s => s.id === t.subjectId)?.name || t.subjectName || 'Fan',
        questionsCount: t.questions ? t.questions.length : (t.questionsCount || 0),
        isPublished: t.isPublished
      }));
    }
  },

  getTestById: async (id) => {
    try {
      return await request(`/tests/${id}`);
    } catch {
      const t = mockTests.find(x => x.id === id);
      if (!t) throw new Error('Test topilmadi');
      return {
        id: t.id,
        title: t.title,
        description: t.description,
        passingPercentage: t.passingPercentage,
        isPublished: t.isPublished,
        questions: (t.questions || []).map(q => ({
          id: q.id,
          text: q.text,
          points: q.points,
          options: q.options.map(o => ({ id: o.id, text: o.text, isCorrect: o.isCorrect }))
        }))
      };
    }
  },

  createTest: async (dto) => {
    try {
      return await request('/tests', {
        method: 'POST',
        body: JSON.stringify(dto)
      });
    } catch {
      const sub = mockSubjects.find(s => s.id === dto.subjectId);
      const newTest = {
        id: 'test-' + Date.now(),
        subjectId: dto.SubjectId || dto.subjectId,
        subjectName: sub ? sub.name : 'Fan',
        title: dto.Title || dto.title,
        description: dto.Description || dto.description,
        passingPercentage: dto.PassingPercentage || dto.passingPercentage,
        isPublished: false,
        questions: []
      };
      mockTests.push(newTest);
      return newTest;
    }
  },

  publishTest: async (id) => {
    try {
      return await request(`/tests/${id}/publish`, { method: 'PATCH' });
    } catch {
      const t = mockTests.find(x => x.id === id);
      if (t) {
        if (!t.questions || t.questions.length === 0) {
          throw new Error('Kamida bitta savoli bo\'lmagan test nashr qilinmaydi');
        }
        t.isPublished = true;
      }
      return true;
    }
  },

  unpublishTest: async (id) => {
    try {
      return await request(`/tests/${id}/unpublish`, { method: 'PATCH' });
    } catch {
      const t = mockTests.find(x => x.id === id);
      if (t) t.isPublished = false;
      return true;
    }
  },

  deleteTest: async (id) => {
    try {
      return await request(`/tests/${id}`, { method: 'DELETE' });
    } catch {
      mockTests = mockTests.filter(t => t.id !== id);
      return true;
    }
  },

  getTestResults: async (testId) => {
    try {
      return await request(`/tests/${testId}/results`);
    } catch {
      return mockAttempts
        .filter(a => a.testId === testId)
        .map(a => ({
          id: a.id,
          studentName: a.studentName,
          score: a.score,
          maxScore: a.maxScore,
          percentage: a.percentage,
          isPassed: a.isPassed,
          submittedAt: a.submittedAt
        }));
    }
  },

  // Questions
  addQuestion: async (testId, dto) => {
    try {
      return await request(`/tests/${testId}/questions`, {
        method: 'POST',
        body: JSON.stringify(dto)
      });
    } catch {
      const t = mockTests.find(x => x.id === testId);
      if (t) {
        if (!t.questions) t.questions = [];
        t.questions.push({
          id: 'q-' + Date.now(),
          text: dto.text,
          points: dto.points,
          options: dto.options.map((o, idx) => ({
            id: 'opt-' + Date.now() + '-' + idx,
            text: o.text,
            isCorrect: o.isCorrect
          }))
        });
      }
      return true;
    }
  },

  deleteQuestion: async (questionId) => {
    try {
      return await request(`/questions/${questionId}`, { method: 'DELETE' });
    } catch {
      mockTests.forEach(t => {
        if (t.questions) {
          t.questions = t.questions.filter(q => q.id !== questionId);
        }
      });
      return true;
    }
  },

  // Student Tests & Attempts
  getStudentTests: async () => {
    try {
      return await request('/student-tests');
    } catch {
      return mockTests
        .filter(t => t.isPublished)
        .map(t => ({
          id: t.id,
          title: t.title,
          description: t.description,
          subjectName: mockSubjects.find(s => s.id === t.subjectId)?.name || t.subjectName || 'Fan',
          questionsCount: t.questions ? t.questions.length : (t.questionsCount || 0),
          passingPercentage: t.passingPercentage
        }));
    }
  },

  getStudentTestById: async (id) => {
    try {
      return await request(`/student-tests/${id}`);
    } catch {
      const t = mockTests.find(x => x.id === id && x.isPublished);
      if (!t) throw new Error('Test topilmadi yoki nashr qilinmagan');
      return {
        id: t.id,
        title: t.title,
        description: t.description,
        passingPercentage: t.passingPercentage,
        questions: (t.questions || []).map(q => ({
          id: q.id,
          text: q.text,
          points: q.points,
          options: q.options.map(o => ({ id: o.id, text: o.text })) // Hide isCorrect for student
        }))
      };
    }
  },

  submitStudentTest: async (testId, dto) => {
    try {
      return await request(`/student-tests/${testId}/submit`, {
        method: 'POST',
        body: JSON.stringify(dto)
      });
    } catch {
      const t = mockTests.find(x => x.id === testId);
      if (!t) throw new Error('Test topilmadi');

      let score = 0;
      let maxScore = 0;
      let correctCount = 0;
      const totalQuestions = t.questions ? t.questions.length : 0;

      (t.questions || []).forEach(q => {
        maxScore += q.points;
        const selectedOptId = dto.answers ? dto.answers[q.id] : null;
        const correctOpt = q.options.find(o => o.isCorrect);
        if (correctOpt && selectedOptId === correctOpt.id) {
          score += q.points;
          correctCount++;
        }
      });

      const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
      const isPassed = percentage >= t.passingPercentage;

      const result = {
        attemptId: 'att-' + Date.now(),
        studentName: dto.studentName,
        testTitle: t.title,
        score,
        maxScore,
        correctAnswersCount: correctCount,
        totalQuestions,
        percentage: parseFloat(percentage.toFixed(1)),
        isPassed,
        passingPercentage: t.passingPercentage,
        submittedAt: new Date().toISOString()
      };

      mockAttempts.push({
        id: result.attemptId,
        testId: t.id,
        studentName: result.studentName,
        correctAnswersCount: result.correctAnswersCount,
        totalQuestions: result.totalQuestions,
        score: result.score,
        maxScore: result.maxScore,
        percentage: result.percentage,
        isPassed: result.isPassed,
        submittedAt: result.submittedAt
      });

      return result;
    }
  },

  getAttemptById: async (id) => {
    try {
      return await request(`/attempts/${id}`);
    } catch {
      const att = mockAttempts.find(a => a.id === id);
      if (!att) throw new Error('Urinish topilmadi');
      const t = mockTests.find(x => x.id === att.testId);
      return {
        ...att,
        testTitle: t ? t.title : 'Test',
        passingPercentage: t ? t.passingPercentage : 60
      };
    }
  }
};

window.api = api;
window.TestPlatformaAPI = api;
