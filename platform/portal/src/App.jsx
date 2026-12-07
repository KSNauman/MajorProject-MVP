import { useState, useEffect } from 'react';
import './App.css';
import { apiFetch, logger } from './logger';

const API_URL = 'http://localhost:4000/api';

/* ---------- EduVision system UI pieces (styles in ../shared-ui) ---------- */
// Alien label roll: the second copy is drawn by CSS from data-t, so text is read once
const Roll = ({ children }) => <span className="ev-roll" data-t={children}><span>{children}</span></span>;
// Alien headline pill with words sliding through it
const Pill = ({ words, tone = 'purple', w = '3.4em' }) => (
  <span className={`ev-pill ${tone}`} style={{ '--w': w }} aria-hidden="true">
    <span className="ev-pill-track">{[...words, ...words].map((x, i) => <span key={i}>{x}</span>)}</span>
  </span>
);
// Alien section marker + big title
const PageHead = ({ label, children }) => (
  <div className="ev-hero center" style={{ padding: '28px 0 32px' }}>
    <p className="section-title">{label}</p>
    <h2 className="page-title">{children}</h2>
  </div>
);
// Nawsome skeleton loader
const Skeleton = ({ label }) => (
  <div role="status" style={{ marginTop: 40 }}>
    <div className="ev-skel" aria-hidden="true"><div className="ev-skel-wrap"><div className="ev-skel-circle" /><div className="ev-skel-line-1" /><div className="ev-skel-line-2" /><div className="ev-skel-line-3" /><div className="ev-skel-line-4" /></div></div>
    <div className="ev-kid-loader only-kids" aria-hidden="true">
      <span className="ev-art ev-art-5"></span>
      <div className="ev-load"><span className="ev-load-text">loading</span><span className="ev-load-bar"></span></div>
    </div>
    <p className="text-center" style={{ color: 'var(--text-muted)' }}>{label}</p>
  </div>
);
// e-coders wipe button for going back
const BackButton = ({ onClick, children }) => (
  <button type="button" onClick={onClick} className="ev-wipe"><span className="text">← {children}</span><span>Go back</span></button>
);
// wilsondesouza social icon with fill + tooltip
const GitHubIcon = () => (
  <ul className="ev-social">
    <li className="ev-social-item">
      <a href="https://github.com/KSNauman/MajorProject-MVP" aria-label="GitHub" data-social="github" target="_blank" rel="noreferrer">
        <div className="ev-social-fill"></div>
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"></path></svg>
      </a>
      <div className="ev-social-tip">GitHub</div>
    </li>
  </ul>
);

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [view, setView] = useState('LANDING'); // LANDING, TEACHER_LOGIN, STUDENT_CLASS, STUDENT_SELECT
  const [loginError, setLoginError] = useState('');

  // child-facing screens use the playful kids layer; adult screens stay formal
  const kidView = (token && user?.role === 'STUDENT') || view === 'STUDENT_CLASS' || view === 'STUDENT_SELECT';
  useEffect(() => {
    document.documentElement.classList.toggle('ev-kids', !!kidView);
  }, [kidView]);

  const login = async (username, password) => {
    logger.newCorrelationId();
    setLoginError('');
    try {
      const res = await apiFetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    } catch (err) {
      setLoginError(`${err.message} ${err.requestId ? `(ReqID: ${err.requestId})` : ''}`);
    }
  };

  const studentLogin = async (studentId, classId) => {
    logger.newCorrelationId();
    try {
      const res = await apiFetch(`${API_URL}/auth/student-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, classId })
      });
      const data = await res.json();
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    } catch (err) {
      alert(`${err.message} ${err.requestId ? `(ReqID: ${err.requestId})` : ''}`);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setView('LANDING');
    setLoginError('');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  if (token && user) {
    return (
      <div className="dashboard-container">
        <header className="portal-header ev-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <h1>EduVision</h1>
            {user.role === 'STUDENT' && (
              <a
                id="headerPlayForFunBtn"
                href={`http://localhost:5000/index.html?mode=fun&returnUrl=${encodeURIComponent(window.location.href)}`}
                className="btn-fun"
              >
                {/* neerajbaniwal shine */}
                <span className="ev-shine">Play for Fun!</span>
              </a>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {/* the shared sun/moon + snow buttons are placed here by ev-system.js */}
            <span id="ev-header-slot" style={{ display: 'contents' }} />
            <div className="user-badge">
              {user.avatar && <img src={user.avatar} alt="avatar" />}
              <span>Hi, <strong>{user.displayName || user.username}</strong></span>
              <button onClick={logout} className="btn btn-danger btn-sm"><Roll>Exit</Roll></button>
            </div>
          </div>
        </header>
        {user.role === 'ADMIN' ? <AdminDashboard token={token} /> :
         user.role === 'TEACHER' ? <TeacherDashboard token={token} /> : 
         user.role === 'PARENT' ? <ParentDashboard token={token} /> : 
         <StudentDashboard token={token} user={user} />}
      </div>
    );
  }

  return (
    <div className="container ev-page ev-portal">
      {view === 'LANDING' && (
        <div>
          {/* Alien-style headline */}
          <section className="ev-hero center">
            <p className="section-title">Early learning &amp; creative story studio</p>
            <h1 className="title-main" aria-label="Every drawing deserves to move.">
              Every drawing deserves to <Pill tone="lime" w="3.3em" words={['move', 'wave', 'dance', 'jump']} />
            </h1>
            <p className="subtitle-main">EduVision turns a child's paper drawing into a moving character for stories and learning games.</p>
          </section>

          {/* Prince4fff corner cards */}
          <div className="entry-card-grid ev-entry-grid">
            <button type="button" className="entry-card ev-cc1 ev-entry ev-entry-main" onClick={() => setView('STUDENT_CLASS')}>
              {/* Danishrehman786 aurora */}
              <div className="ev-act-media"><div className="ev-aurora"><span className="ev-aurora-stars"></span><span className="ev-aurora-layer"></span></div><span className="ev-entry-emoji"><svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.6"/><path d="M12 8v7M6 10.5l6-2 6 2M12 15l-3.5 6M12 15l3.5 6"/></svg></span></div>
              <span className="activity-card-category">For children</span>
              <h3 className="activity-card-title">Student Playground</h3>
              <p className="activity-card-desc">Pick your class, tap your face and start playing.</p>
              <span className="btn btn-primary btn-lg"><Roll>Enter as student</Roll> <span className="ev-arrow" aria-hidden="true">↗</span></span>
              <div className="ev-cc-corner" aria-hidden="true"><div className="ev-cc-arrow">→</div></div>
            </button>

            <button type="button" className="entry-card ev-cc1 ev-entry" onClick={() => { setView('TEACHER_LOGIN'); setLoginError(''); }}>
              <div className="ev-act-media ev-entry-plain"><span className="ev-entry-emoji"><svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V10l7-5 7 5v11"/><path d="M9.5 21v-5h5v5M12 2.5v2.5"/></svg></span></div>
              <span className="activity-card-category">For adults</span>
              <h3 className="activity-card-title">Staff &amp; Family</h3>
              <p className="activity-card-desc">Teachers, parents and admins sign in here.</p>
              <span className="btn btn-secondary btn-lg"><Roll>Sign in</Roll> <span className="ev-arrow" aria-hidden="true">↗</span></span>
              <div className="ev-cc-corner" aria-hidden="true"><div className="ev-cc-arrow">→</div></div>
            </button>
          </div>

          <div className="ev-foot-row">
            <span>Open source</span>
            <GitHubIcon />
          </div>
        </div>
      )}

      {view === 'TEACHER_LOGIN' && (
        <div style={{ maxWidth: '420px', margin: '0 auto', textAlign: 'left' }}>
          <PageHead label="Staff & family">Sign in</PageHead>

          {loginError && (
            <div className="alert-banner alert-danger">
                            <span>{loginError}</span>
            </div>
          )}

          <Login onLogin={login} />

          <div className="text-center" style={{ marginTop: '24px' }}>
            <BackButton onClick={() => { setView('LANDING'); setLoginError(''); }}>Back to home</BackButton>
          </div>
        </div>
      )}

      {view === 'STUDENT_CLASS' && <StudentClassSelect onClassSelect={(c) => { setView('STUDENT_SELECT'); localStorage.setItem('selectedClass', JSON.stringify(c)); }} onBack={() => setView('LANDING')} />}
      
      {view === 'STUDENT_SELECT' && <StudentAvatarSelect classInfo={JSON.parse(localStorage.getItem('selectedClass') || '{}')} onStudentSelect={studentLogin} onBack={() => setView('STUDENT_CLASS')} />}
    </div>
  );
}

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // bociKond form, adamgiebl underline inputs, andrew-manzyk checkbox
  return (
    <form className="ev-form" onSubmit={e => { e.preventDefault(); onLogin(username, password); }}>
      <span className="ev-form-field">
        <label htmlFor="ev-username" className="ev-form-label">Username or display name</label>
        <span className="ev-input-wrap">
          <input
            id="ev-username"
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="e.g. teacher1, Robert Davis, admin"
            autoComplete="username"
          />
          <span className="ev-input-border ev-input-border-alt"></span>
        </span>
      </span>
      <span className="ev-form-field">
        <label htmlFor="ev-password" className="ev-form-label">Password</label>
        <span className="ev-input-wrap">
          <input
            id="ev-password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
          />
          <span className="ev-input-border ev-input-border-alt"></span>
        </span>
      </span>
      <label className="ev-check">
        <input type="checkbox" checked={showPassword} onChange={e => setShowPassword(e.target.checked)} />
        <div className="ev-check-mark">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
            <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1.5" y="1.5" width="21" height="21" rx="5" ry="5" strokeWidth="3"></rect>
              <polyline points="7 10 12 16 22 2" strokeWidth="4"></polyline>
            </g>
          </svg>
          <span>Show password</span>
        </div>
      </label>
      <button type="submit" className="ev-form-submit"><Roll>Log in</Roll></button>
    </form>
  );
}

function StudentClassSelect({ onClassSelect, onBack }) {
  const [classes, setClasses] = useState([]);
  
  useEffect(() => {
    apiFetch(`${API_URL}/portal/public/classes`).then(r => r.json()).then(setClasses).catch(e => console.error("Failed to fetch classes", e));
  }, []);

  return (
    <div>
      <div style={{ textAlign: 'left', marginBottom: '8px' }}>
        <BackButton onClick={onBack}>Back to home</BackButton>
      </div>
      <PageHead label="Step 1 of 2">Which class are you in?</PageHead>
      <div className="class-grid" style={{ marginTop: '24px' }}>
        {classes.map((c, i) => (
          <button key={c.id} onClick={() => onClassSelect(c)} className="class-button">
            <span className="ev-scene-box" data-ev-scene={`class-${i % 3}`} aria-hidden="true"></span>
            <span className="ev-class-name">{c.name}<br /><span className="ev-class-go">Let's go</span></span>
          </button>
        ))}
      </div>
    </div>
  );
}

function StudentAvatarSelect({ classInfo, onStudentSelect, onBack }) {
  const [students, setStudents] = useState([]);
  
  useEffect(() => {
    if (classInfo?.id) {
      apiFetch(`${API_URL}/portal/public/classes/${classInfo.id}/students`).then(r => r.json()).then(setStudents).catch(e => console.error("Failed to fetch students", e));
    }
  }, [classInfo]);

  return (
    <div>
      <div style={{ textAlign: 'left', marginBottom: '8px' }}>
        <BackButton onClick={onBack}>Back to classes</BackButton>
      </div>
      <PageHead label="Step 2 of 2">Who is learning today?</PageHead>
      {students.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', marginTop: '24px' }}>No students enrolled in this class yet. Ask your teacher to add your avatar!</p>
      ) : (
        <div className="avatar-grid" style={{ marginTop: '24px' }}>
          {students.map(s => (
            <div key={s.id} onClick={() => onStudentSelect(s.id, classInfo.id)} className="avatar-card">
              {s.avatar ? (
                <img src={s.avatar} alt="avatar" className="avatar-img" />
              ) : (
                <div className="avatar-img" style={{ background: 'var(--color-sky-blue)' }}></div>
              )}
              <div className="avatar-name">{s.displayName || s.username}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TeacherDashboard({ token }) {
  const [apps, setApps] = useState([]);
  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newClassName, setNewClassName] = useState('');
  const [newAssignment, setNewAssignment] = useState({ title: '', classId: '', appId: '' });

  const fetchHeaders = { 'Authorization': `Bearer ${token}` };

  const loadData = async () => {
    setLoading(true);
    try {
      const [appsRes, classesRes, assignsRes] = await Promise.all([
        apiFetch(`${API_URL}/apps`, { headers: fetchHeaders }),
        apiFetch(`${API_URL}/portal/classes`, { headers: fetchHeaders }),
        apiFetch(`${API_URL}/portal/teacher/assignments`, { headers: fetchHeaders })
      ]);
      setApps((await appsRes.json()).apps || []);
      setClasses(await classesRes.json() || []);
      setAssignments(await assignsRes.json() || []);
    } catch(e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const createClass = async () => {
    if (!newClassName.trim()) return;
    await apiFetch(`${API_URL}/portal/classes`, { 
      method: 'POST', 
      headers: { ...fetchHeaders, 'Content-Type': 'application/json'}, 
      body: JSON.stringify({ name: newClassName.trim() }) 
    }).catch(e => alert(e.message));
    setNewClassName('');
    loadData();
  };

  const deleteClass = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete class "${name}"? All assignments inside it will also be deleted.`)) return;
    try {
      await apiFetch(`${API_URL}/portal/classes/${id}`, { method: 'DELETE', headers: fetchHeaders });
      loadData();
    } catch(e) { alert(e.message); }
  };
  
  const createAssignment = async () => {
    if (!newAssignment.title || !newAssignment.classId || !newAssignment.appId) return;
    await apiFetch(`${API_URL}/portal/assignments`, { 
      method: 'POST', 
      headers: { ...fetchHeaders, 'Content-Type': 'application/json'}, 
      body: JSON.stringify(newAssignment) 
    }).catch(e => alert(e.message));
    setNewAssignment({ title: '', classId: '', appId: '' });
    loadData();
  };

  const deleteAssignment = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete assignment "${title}"?`)) return;
    try {
      await apiFetch(`${API_URL}/portal/assignments/${id}`, { method: 'DELETE', headers: fetchHeaders });
      loadData();
    } catch(e) { alert(e.message); }
  };

  if (loading) return <Skeleton label="Loading dashboard..." />;

  return (
    <div>
      <PageHead label="Teacher">Teacher Dashboard</PageHead>
      
      <div className="grid-2">
        <section className="panel">
          <h3 className="section-title">My Classes</h3>
          <div className="flex-row">
            <input className="input-field" placeholder="New Class Name (e.g. Grade 1A)" value={newClassName} onChange={e => setNewClassName(e.target.value)} />
            <button onClick={createClass} className="btn btn-primary"><Roll>Create</Roll></button>
          </div>
          <ul className="list-group" style={{ marginTop: '16px' }}>
            {classes.length === 0 ? <li className="list-item" style={{color: 'var(--text-muted)'}}>No classes created yet.</li> : classes.map(c => (
              <li key={c.id} className="list-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600 }}>{c.name}</span>
                <button 
                  onClick={() => deleteClass(c.id, c.name)} 
                  className="btn-ghost-danger" 
                  title="Delete Class"
                >
                  <Roll>Delete</Roll>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <TeacherRosterPanel classes={classes} token={token} />
      </div>

      <div className="grid-2" style={{ marginTop: '24px' }}>
        <section className="panel">
          <h3 className="section-title">Assign Activity</h3>
          <div className="form-group">
            <input className="input-field" placeholder="Assignment Title (e.g. Chapter 1 Story)" value={newAssignment.title} onChange={e => setNewAssignment({...newAssignment, title: e.target.value})} />
            <select className="input-field" value={newAssignment.classId} onChange={e => setNewAssignment({...newAssignment, classId: e.target.value})}>
              <option value="">-- Select Class --</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select className="input-field" value={newAssignment.appId} onChange={e => setNewAssignment({...newAssignment, appId: e.target.value})}>
              <option value="">-- Select Learning Activity --</option>
              {apps.filter(a => a.id !== 'activity-center').map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
            <button onClick={createAssignment} className="btn btn-success" style={{ marginTop: '6px' }}><Roll>Create Assignment</Roll></button>
          </div>
        </section>

        <section className="panel">
          <h3 className="section-title">Overview</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginTop: '8px' }}>
            <div style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px 12px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-primary)' }}>{classes.length}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700, marginTop: '2px' }}>Active Classes</div>
            </div>
            <div style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px 12px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-primary)' }}>{assignments.length}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 700, marginTop: '2px' }}>Assignments</div>
            </div>
          </div>
        </section>
      </div>

      <section className="panel" style={{ marginTop: '24px' }}>
        <h3 className="section-title">Results & Submissions</h3>
        {assignments.length === 0 ? <p style={{color: 'var(--text-muted)'}}>No assignments created.</p> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {assignments.map(a => {
              // Count students, not attempts: Play Again adds another result
              const completedCount = new Set(a.results.filter(r => r.status === 'COMPLETED').map(r => r.userId)).size;
              return (
                <div key={a.id} style={{ border: '1px solid var(--border)', borderRadius: '14px', padding: '16px', background: 'var(--surface)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>{a.title}</strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{a.application.name}</span>
                        <span className="badge badge-blue">{a.class.name}</span>
                        <span className="badge badge-gray">{completedCount} submission{completedCount !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => deleteAssignment(a.id, a.title)} 
                      className="btn-ghost-danger" 
                      title="Delete Assignment"
                    >
                      <Roll>Delete</Roll>
                    </button>
                  </div>
                  
                  {a.results.length === 0 ? (
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-light)', background: 'var(--surface-subtle)', padding: '10px 14px', borderRadius: '8px' }}>
                      Awaiting student submissions for this class.
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px', marginTop: '8px' }}>
                      {a.results.map(r => (
                        <div key={r.id} style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)', borderRadius: '10px', padding: '10px 12px', fontSize: '0.88rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong>{r.user.displayName || r.user.username}</strong>
                            <span className="badge badge-green" style={{ fontSize: '0.75rem' }}>{r.status}</span>
                          </div>
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '4px' }}>
                            Score: <strong>{r.score}</strong>
                            {r.details && r.details.storyTitle && <span> • "<em>{r.details.storyTitle}</em>"</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function TeacherRosterPanel({ classes, token }) {
  const [selectedClass, setSelectedClass] = useState(() => {
    return sessionStorage.getItem('eduvision_teacher_class_id') || '';
  });
  const [roster, setRoster] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [studentToEnroll, setStudentToEnroll] = useState('');

  const fetchHeaders = { 'Authorization': `Bearer ${token}` };

  const loadAllStudents = async () => {
    try {
      const res = await apiFetch(`${API_URL}/portal/students`, { headers: fetchHeaders });
      setAllStudents(await res.json());
    } catch(e) { console.error(e); }
  };

  const loadRoster = async (classId) => {
    if (!classId) { setRoster([]); return; }
    try {
      const res = await apiFetch(`${API_URL}/portal/classes/${classId}/roster`, { headers: fetchHeaders });
      setRoster(await res.json());
    } catch(e) { console.error(e); }
  };

  useEffect(() => {
    loadAllStudents();
  }, []);

  useEffect(() => { 
    if (selectedClass) {
      loadRoster(selectedClass);
      loadAllStudents();
      sessionStorage.setItem('eduvision_teacher_class_id', selectedClass);
    } else {
      setRoster([]);
      sessionStorage.removeItem('eduvision_teacher_class_id');
    }
  }, [selectedClass]);

  useEffect(() => {
    if (classes.length > 0 && selectedClass) {
      const exists = classes.some(c => c.id === selectedClass);
      if (!exists) {
        setSelectedClass('');
        sessionStorage.removeItem('eduvision_teacher_class_id');
      }
    }
  }, [classes]);

  const enrollStudent = async () => {
    if (!selectedClass || !studentToEnroll) return;
    try {
      await apiFetch(`${API_URL}/portal/classes/${selectedClass}/members`, {
        method: 'POST',
        headers: { ...fetchHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: studentToEnroll })
      });
      setStudentToEnroll('');
      loadRoster(selectedClass);
      loadAllStudents();
    } catch (e) { alert(e.message); }
  };

  const removeStudent = async (studentId) => {
    try {
      await apiFetch(`${API_URL}/portal/classes/${selectedClass}/members/${studentId}`, {
        method: 'DELETE',
        headers: fetchHeaders
      });
      loadRoster(selectedClass);
      loadAllStudents();
    } catch (e) { alert(e.message); }
  };

  // Only filter out students who are ALREADY in this specific class
  const availableStudents = allStudents.filter(s => !roster.some(r => r.id === s.id));

  return (
    <section className="panel">
      <h3 className="section-title">Class Roster</h3>
      <select className="input-field" value={selectedClass} onChange={e => setSelectedClass(e.target.value)} style={{ marginBottom: '14px' }}>
        <option value="">-- Select Class --</option>
        {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>

      {selectedClass && (
        <div>
          <div style={{ marginBottom: '14px' }}>
            <div className="flex-row" style={{ gap: '8px' }}>
              <select className="input-field" value={studentToEnroll} onChange={e => setStudentToEnroll(e.target.value)}>
                <option value="">
                  {availableStudents.length === 0 ? '-- All Students Enrolled --' : `-- Add Student (${availableStudents.length} available) --`}
                </option>
                {availableStudents.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.displayName ? `${s.displayName} (${s.username})` : s.username}
                  </option>
                ))}
              </select>
              <button onClick={enrollStudent} className="btn btn-success" disabled={!studentToEnroll}>
                <Roll>Add</Roll>
              </button>
            </div>
          </div>

          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '14px 0 8px 0', color: 'var(--text-main)' }}>
            Enrolled Students ({roster.length}):
          </h4>

          <ul className="list-group">
            {roster.length === 0 ? (
              <p style={{color: 'var(--text-muted)'}}>No students enrolled in this class yet.</p>
            ) : roster.map(s => (
              <li key={s.id} className="list-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {s.avatar ? (
                    <img src={s.avatar} alt="avatar" style={{ width: '34px', height: '34px', borderRadius: '50%' }} />
                  ) : (
                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#cbd5e1' }} />
                  )}
                  <div>
                    <div><strong>{s.displayName || s.username}</strong> <span style={{ color: 'var(--text-muted)', fontSize: '0.85em' }}>({s.username})</span></div>
                    {s.parents && s.parents.length > 0 ? (
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-purple)', marginTop: '2px' }}>
                        Parent: <strong>{s.parents[0].displayName || s.parents[0].username}</strong>
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '2px' }}>
                        No parent linked
                      </div>
                    )}
                  </div>
                </div>
                <button onClick={() => removeStudent(s.id)} className="btn-ghost-danger" title="Remove from class">
                  <Roll>Remove</Roll>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function AdminDashboard({ token }) {
  const [tab, setTab] = useState('BULK'); // 'BULK', 'STUDENTS', 'PARENTS', 'CLASSES'
  const [stats, setStats] = useState({ studentCount: 0, parentCount: 0, teacherCount: 0, classCount: 0 });
  const [students, setStudents] = useState([]);
  const [parents, setParents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  // New class state
  const [newClassName, setNewClassName] = useState('');
  const [newClassTeacherId, setNewClassTeacherId] = useState('');
  const [creatingClass, setCreatingClass] = useState(false);

  // Bulk state
  const [bulkText, setBulkText] = useState('Maya Sharma, Sunita Sharma\nAarav Patel, Rajesh Patel\nLiam Davis, Robert Davis');
  const [bulkClassId, setBulkClassId] = useState('');
  const [bulkResults, setBulkResults] = useState(null);
  const [bulkSubmitting, setBulkSubmitting] = useState(false);

  // Search filters
  const [studentSearch, setStudentSearch] = useState('');
  const [parentSearch, setParentSearch] = useState('');

  const fetchHeaders = { 'Authorization': `Bearer ${token}` };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [overviewRes, studentsRes, parentsRes, classesRes] = await Promise.all([
        apiFetch(`${API_URL}/admin/overview`, { headers: fetchHeaders }),
        apiFetch(`${API_URL}/admin/students`, { headers: fetchHeaders }),
        apiFetch(`${API_URL}/admin/parents`, { headers: fetchHeaders }),
        apiFetch(`${API_URL}/admin/classes`, { headers: fetchHeaders })
      ]);
      // loaded on its own so an older API without this route can't break the console
      apiFetch(`${API_URL}/admin/teachers`, { headers: fetchHeaders })
        .then(r => r.json()).then(list => setTeachers(Array.isArray(list) ? list : []))
        .catch(() => setTeachers([]));
      setStats(await overviewRes.json());
      setStudents(await studentsRes.json() || []);
      setParents(await parentsRes.json() || []);
      setClasses(await classesRes.json() || []);
    } catch(e) { console.error('Admin load error', e); }
    setLoading(false);
  };

  useEffect(() => { loadAll(); }, []);

  const handleBulkEnroll = async () => {
    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) {
      alert('Please enter at least one student name');
      return;
    }

    const rows = lines.map(line => {
      const parts = line.split(',').map(p => p.trim());
      return {
        studentName: parts[0],
        parentName: parts[1] || '',
        classId: bulkClassId || undefined
      };
    });

    setBulkSubmitting(true);
    try {
      const res = await apiFetch(`${API_URL}/admin/bulk-enroll`, {
        method: 'POST',
        headers: { ...fetchHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows })
      });
      const data = await res.json();
      setBulkResults(data.records);
      loadAll();
      alert(`Successfully enrolled ${data.enrolledCount} students with parents linked!`);
    } catch(e) {
      alert(e.message);
    } finally {
      setBulkSubmitting(false);
    }
  };

  const deleteStudent = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete student "${name}"? This removes their account, stories, and class memberships.`)) return;
    try {
      await apiFetch(`${API_URL}/admin/students/${id}`, { method: 'DELETE', headers: fetchHeaders });
      loadAll();
    } catch(e) { alert(e.message); }
  };

  const deleteParent = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete parent "${name}"?`)) return;
    try {
      await apiFetch(`${API_URL}/admin/parents/${id}`, { method: 'DELETE', headers: fetchHeaders });
      loadAll();
    } catch(e) { alert(e.message); }
  };

  const deleteClass = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete class "${name}" across the school?`)) return;
    try {
      await apiFetch(`${API_URL}/admin/classes/${id}`, { method: 'DELETE', headers: fetchHeaders });
      loadAll();
    } catch(e) { alert(e.message); }
  };

  const createClass = async () => {
    const name = newClassName.trim();
    if (!name) return;
    setCreatingClass(true);
    try {
      await apiFetch(`${API_URL}/admin/classes`, {
        method: 'POST',
        headers: { ...fetchHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, teacherId: newClassTeacherId || undefined })
      });
      setNewClassName('');
      setNewClassTeacherId('');
      loadAll();
    } catch(e) {
      alert(e.message);
    } finally {
      setCreatingClass(false);
    }
  };

  const unlinkParent = async (parentId, childId) => {
    try {
      await apiFetch(`${API_URL}/admin/unlink-parent-child/${parentId}/${childId}`, { method: 'DELETE', headers: fetchHeaders });
      loadAll();
    } catch(e) { alert(e.message); }
  };

  if (loading) return <Skeleton label="Loading the admin console..." />;

  const filteredStudents = students.filter(s => 
    (s.displayName || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
    (s.username || '').toLowerCase().includes(studentSearch.toLowerCase())
  );

  const filteredParents = parents.filter(p => 
    (p.displayName || '').toLowerCase().includes(parentSearch.toLowerCase()) ||
    (p.username || '').toLowerCase().includes(parentSearch.toLowerCase())
  );

  return (
    <div>
      <PageHead label="School admin">Admin Console</PageHead>

      {/* Modern Overview Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-value">{stats.studentCount}</div>
            <div className="stat-label">Total Students</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{stats.parentCount}</div>
            <div className="stat-label">Total Parents</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{stats.classCount}</div>
            <div className="stat-label">Active Classes</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-value">{stats.teacherCount}</div>
            <div className="stat-label">Teachers</div>
          </div>
        </div>
      </div>

      {/* Segmented Tab Navigation */}
      <div className="tabs-wrapper ev-list" role="tablist">
        <button 
          onClick={() => setTab('BULK')} 
          className={`tab-button ev-list-item ${tab === 'BULK' ? 'active' : ''}`}
        >
          Bulk Onboard
        </button>
        <button 
          onClick={() => setTab('STUDENTS')} 
          className={`tab-button ev-list-item ${tab === 'STUDENTS' ? 'active' : ''}`}
        >
          Students ({students.length})
        </button>
        <button 
          onClick={() => setTab('PARENTS')} 
          className={`tab-button ev-list-item ${tab === 'PARENTS' ? 'active' : ''}`}
        >
          Parents ({parents.length})
        </button>
        <button 
          onClick={() => setTab('CLASSES')} 
          className={`tab-button ev-list-item ${tab === 'CLASSES' ? 'active' : ''}`}
        >
          Classes ({classes.length})
        </button>
      </div>

      {/* TAB 1: BULK ONBOARDING */}
      {tab === 'BULK' && (
        <section className="panel">
          <h3 className="section-title">Bulk Onboard</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '14px', fontSize: '0.88rem' }}>
            Enter pairs: <code>Student Name, Parent Name</code> (one per line)
          </p>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)', display: 'block', marginBottom: '6px' }}>Student & Parent List:</label>
            <textarea
              className="input-field"
              rows={6}
              value={bulkText}
              onChange={e => setBulkText(e.target.value)}
              placeholder="Maya Sharma, Sunita Sharma&#10;Aarav Patel, Rajesh Patel&#10;Liam Davis, Robert Davis"
              style={{ fontFamily: 'monospace', fontSize: '0.92rem', width: '100%', padding: '12px' }}
            />
          </div>

          <div className="flex-row" style={{ gap: '14px', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '220px' }}>
              <label style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)', display: 'block', marginBottom: '4px' }}>Initial Class (Optional):</label>
              <select className="input-field" value={bulkClassId} onChange={e => setBulkClassId(e.target.value)}>
                <option value="">-- No Class (Assign Later) --</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div style={{ paddingTop: '20px' }}>
              <button 
                onClick={handleBulkEnroll} 
                className="btn btn-success" 
                disabled={bulkSubmitting}
              >
                {bulkSubmitting ? 'Enrolling...' : 'Enroll Students'}
              </button>
            </div>
          </div>

          {bulkResults && (
            <div style={{ marginTop: '24px', background: 'var(--surface-subtle)', border: '1px solid var(--color-success-border)', borderRadius: '14px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                <h4 style={{ margin: 0, color: 'var(--ev-green)', fontSize: '1.05rem', fontWeight: 700 }}>
                  Enrolled {bulkResults.length} Students & Generated Logins:
                </h4>
                <button 
                  onClick={() => {
                    const text = bulkResults.map(r => `Student: ${r.studentName} (User: ${r.studentUsername}) | Parent: ${r.parentName} (User: ${r.parentUsername}, Pass: ${r.parentPassword})`).join('\n');
                    navigator.clipboard.writeText(text);
                    alert('Copied all credentials to clipboard!');
                  }}
                  className="btn btn-secondary btn-sm"
                >
                  <Roll>Copy All Credentials</Roll>
                </button>
              </div>

              {/* Scrollable container for onboarding results */}
              <div className="table-wrapper" style={{ maxHeight: '320px', overflowY: 'auto' }}>
                <table className="data-table">
                  <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
                    <tr>
                      <th>Student</th>
                      <th>Student Username</th>
                      <th>Parent</th>
                      <th>Parent Username</th>
                      <th>Default Password</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulkResults.map((r, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 600 }}>{r.studentName}</td>
                        <td><code>{r.studentUsername}</code></td>
                        <td>{r.parentName}</td>
                        <td><code>{r.parentUsername}</code></td>
                        <td><code>{r.parentPassword}</code></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: STUDENTS DIRECTORY */}
      {tab === 'STUDENTS' && (
        <section className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <h3 className="section-title" style={{ margin: 0 }}>Students</h3>
            <div className="search-input-wrapper">
              <span className="search-icon"></span>
              <input 
                className="input-field" 
                placeholder="Search students..." 
                value={studentSearch} 
                onChange={e => setStudentSearch(e.target.value)}
              />
              {studentSearch && (
                <button onClick={() => setStudentSearch('')} className="clear-btn" title="Clear search">✕</button>
              )}
            </div>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Avatar</th>
                  <th>Student Name</th>
                  <th>Username</th>
                  <th>Linked Parent(s)</th>
                  <th>Enrolled Classes</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr><td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>No students found.</td></tr>
                ) : filteredStudents.map(s => (
                  <tr key={s.id}>
                    <td>
                      {s.avatar ? (
                        <img src={s.avatar} alt="avatar" style={{ width: '34px', height: '34px', borderRadius: '50%' }} />
                      ) : (
                        <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#cbd5e1' }} />
                      )}
                    </td>
                    <td style={{ fontWeight: 600 }}>{s.displayName || 'Unnamed'}</td>
                    <td><code>{s.username}</code></td>
                    <td>
                      {s.parents && s.parents.length > 0 ? (
                        s.parents.map(p => (
                          <div key={p.id} style={{ fontSize: '0.85rem', color: 'var(--color-purple)' }}>
                            {p.displayName || p.username} <span style={{ opacity: 0.8 }}>(<code>{p.username}</code>)</span>
                          </div>
                        ))
                      ) : (
                        <span style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>No parent linked</span>
                      )}
                    </td>
                    <td>
                      {s.classes && s.classes.length > 0 ? (
                        s.classes.map(c => (
                          <span key={c.id} className="badge badge-blue" style={{ marginRight: '4px' }}>
                            {c.name}
                          </span>
                        ))
                      ) : (
                        <span style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>Not in any class</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        onClick={() => deleteStudent(s.id, s.displayName || s.username)} 
                        className="btn-ghost-danger" 
                        title="Delete Student"
                      >
                        <Roll>Delete</Roll>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: PARENTS DIRECTORY */}
      {tab === 'PARENTS' && (
        <section className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <h3 className="section-title" style={{ margin: 0 }}>Parents</h3>
            <div className="search-input-wrapper">
              <span className="search-icon"></span>
              <input 
                className="input-field" 
                placeholder="Search parents..." 
                value={parentSearch} 
                onChange={e => setParentSearch(e.target.value)}
              />
              {parentSearch && (
                <button onClick={() => setParentSearch('')} className="clear-btn" title="Clear search">✕</button>
              )}
            </div>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Parent Name</th>
                  <th>Username</th>
                  <th>Linked Children</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredParents.length === 0 ? (
                  <tr><td colSpan={4} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>No parents found.</td></tr>
                ) : filteredParents.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.displayName || 'Unnamed'}</td>
                    <td><code>{p.username}</code></td>
                    <td>
                      {p.children && p.children.length > 0 ? (
                        p.children.map(c => (
                          <div key={c.id} className="badge badge-purple" style={{ marginRight: '6px' }}>
                            <span>{c.displayName || c.username}</span>
                            <button 
                              onClick={() => unlinkParent(p.id, c.id)} 
                              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0 0 0 4px', fontWeight: 700 }}
                              title="Unlink child"
                            >
                              ✕
                            </button>
                          </div>
                        ))
                      ) : (
                        <span style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>No children linked</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        onClick={() => deleteParent(p.id, p.displayName || p.username)} 
                        className="btn-ghost-danger" 
                        title="Delete Parent"
                      >
                        <Roll>Delete</Roll>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: CLASSES DIRECTORY */}
      {tab === 'CLASSES' && (
        <section className="panel">
          <h3 className="section-title">Classes</h3>
          <div className="flex-row" style={{ gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: '20px' }}>
            <div style={{ flex: 2, minWidth: '220px' }}>
              <label htmlFor="admin-new-class" style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)', display: 'block', marginBottom: '4px' }}>New class name</label>
              <input id="admin-new-class" className="input-field" placeholder="e.g. Grade 1 Starlight" value={newClassName}
                onChange={e => setNewClassName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') createClass(); }} />
            </div>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <label htmlFor="admin-new-class-teacher" style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)', display: 'block', marginBottom: '4px' }}>Teacher (optional)</label>
              <select id="admin-new-class-teacher" className="input-field" value={newClassTeacherId} onChange={e => setNewClassTeacherId(e.target.value)}>
                <option value="">-- No teacher yet --</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.displayName || t.username}</option>)}
              </select>
            </div>
            <button onClick={createClass} className="btn btn-primary" disabled={creatingClass || !newClassName.trim()}>
              {creatingClass ? 'Creating...' : 'Create class'}
            </button>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Class Name</th>
                  <th>Assigned Teachers</th>
                  <th>Enrolled Students</th>
                  <th>Active Assignments</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {classes.length === 0 ? (
                  <tr><td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>No classes in the school yet.</td></tr>
                ) : classes.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td>
                      {c.teachers && c.teachers.length > 0 ? (
                        c.teachers.map(t => <span key={t.id} className="badge badge-purple" style={{ marginRight: '4px' }}>{t.displayName || t.username}</span>)
                      ) : <span style={{ color: 'var(--text-light)' }}>None</span>}
                    </td>
                    <td><span className="badge badge-blue">{c.studentCount} students</span></td>
                    <td><span className="badge badge-gray">{c.assignmentCount} assignments</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        onClick={() => deleteClass(c.id, c.name)} 
                        className="btn-ghost-danger" 
                        title="Delete Class"
                      >
                        <Roll>Delete Class</Roll>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

function StudentDashboard({ token, user }) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`${API_URL}/portal/assignments`, { headers: { 'Authorization': `Bearer ${token}` }});
      setAssignments(await res.json() || []);
    } catch(e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const launchApp = async (appId, assignmentId) => {
    try {
      const returnUrl = window.location.href;
      const res = await apiFetch(`${API_URL}/integrations/launch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ appId, assignmentId, returnUrl })
      });
      const data = await res.json();
      if (data.launchUrl) {
        logger.info(`Launching app ${appId} for assignment ${assignmentId}`);
        if (assignmentId) localStorage.setItem('eduvision_active_assignment', assignmentId);
        window.location.href = data.launchUrl;
      }
    } catch(e) {
      alert(`${e.message} ${e.requestId ? `(ReqID: ${e.requestId})` : ''}`);
    }
  };

  if (loading) return <Skeleton label="Loading your activities..." />;

  return (
    <div>
      {/* Warm, Engaging Welcome Section */}
      <div className="welcome-hero">
        {user?.avatar ? (
          <img src={user.avatar} alt="avatar" className="welcome-hero-avatar" />
        ) : (
          <div className="welcome-hero-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 600 }}>{(user?.displayName || user?.username || '?').charAt(0)}</div>
        )}
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
            Welcome back, {user?.displayName || user?.username}!
          </h2>
        </div>
        <span className="ev-art ev-art-0" aria-hidden="true"></span>
      </div>
      
      <section className="panel">
        <h3 className="section-title text-center" style={{ justifyContent: 'center', marginBottom: '20px' }}>
          Today's activities
        </h3>
        {assignments.length === 0 ? (
          <p className="text-center" style={{color: 'var(--text-muted)', fontSize: '1rem', padding: '24px'}}>
            No assigned activities today. You're all caught up!
          </p>
        ) : (
          <div className="activity-grid">
            {assignments.map(a => {
              const isCompleted = a.results && a.results.some(r => r.status === 'COMPLETED');
              return (
                <div key={a.id} className={`activity-card ${isCompleted ? 'completed' : ''}`}>
                  <span className="ev-scene-box" data-ev-scene={a.appId} aria-hidden="true"></span>
                  <div style={{ width: '100%', marginBottom: '14px' }}>
                    <div className="activity-card-title">{a.title}</div>
                    <div className="activity-card-subtitle">{a.application.name} · {a.class.name}</div>
                  </div>
                  
                  <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {isCompleted ? (
                      <>
                        <span className="badge badge-green" style={{ fontSize: '0.88rem', padding: '5px 12px', width: '100%', justifyContent: 'center' }}>
                          Completed
                        </span>
                        <button className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: '2px' }} onClick={() => launchApp(a.appId, a.id)}>
                          <Roll>Play Again</Roll>
                        </button>
                      </>
                    ) : a.application.isReady === false ? (
                      <button className="btn btn-secondary btn-sm" style={{ width: '100%', cursor: 'not-allowed' }} disabled>
                        <Roll>Coming Soon</Roll>
                      </button>
                    ) : (
                      <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => launchApp(a.appId, a.id)}>
                        <Roll>Start Activity</Roll>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function ParentDashboard({ token }) {
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState(() => {
    return sessionStorage.getItem('eduvision_parent_child_id') || null;
  });
  const [childData, setChildData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHeaders = { 'Authorization': `Bearer ${token}` };

  const handleSelectChild = (id) => {
    setSelectedChildId(id);
    if (id) {
      sessionStorage.setItem('eduvision_parent_child_id', id);
    } else {
      sessionStorage.removeItem('eduvision_parent_child_id');
    }
  };

  useEffect(() => {
    apiFetch(`${API_URL}/portal/parent/children`, { headers: fetchHeaders })
      .then(r => r.json())
      .then(data => {
        setChildren(data || []);
        if (data && data.length > 0) {
          const stored = sessionStorage.getItem('eduvision_parent_child_id');
          const match = data.find(c => c.id === stored);
          const chosenId = match ? match.id : data[0].id;
          setSelectedChildId(chosenId);
          sessionStorage.setItem('eduvision_parent_child_id', chosenId);
        }
        setLoading(false);
      })
      .catch(e => { console.error(e); setLoading(false); });
  }, []);

  useEffect(() => {
    if (selectedChildId) {
      apiFetch(`${API_URL}/portal/parent/children/${selectedChildId}/dashboard`, { headers: fetchHeaders })
        .then(r => r.json())
        .then(setChildData)
        .catch(e => console.error(e));
    }
  }, [selectedChildId]);

  if (loading) return <Skeleton label="Loading your family..." />;

  const currentChild = children.find(c => c.id === selectedChildId);

  return (
    <div>
      <PageHead label="Family">Family Dashboard</PageHead>

      <div style={{ marginBottom: '24px' }}>
        {children.length === 0 ? (
          <p className="text-center" style={{color: 'var(--text-muted)'}}>No linked children found.</p>
        ) : (
          <div className="avatar-grid">
            {children.map(c => (
              <div 
                key={c.id} 
                className={`avatar-card ${selectedChildId === c.id ? 'selected' : ''}`}
                onClick={() => handleSelectChild(c.id)}
              >
                {c.avatar ? <img src={c.avatar} alt="avatar" className="avatar-img" /> : <div className="avatar-img"></div>}
                <div className="avatar-name">{c.displayName || c.username}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {childData && (
        <div>
          {/* Child Context Banner: Integrating Enrolled Classes seamlessly */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px', padding: '14px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <strong style={{ fontSize: '1.05rem', color: 'var(--text-main)' }}>
                {currentChild?.displayName || currentChild?.username}'s Progress
              </strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Enrolled Classes:</span>
              {childData.classes && childData.classes.length > 0 ? (
                childData.classes.map(c => (
                  <span key={c.id} className="badge badge-blue">{c.name}</span>
                ))
              ) : (
                <span className="badge badge-gray">None</span>
              )}
            </div>
          </div>

          <div className="grid-2">
            <section className="panel">
              <h3 className="section-title">Activities</h3>
              {childData.assignments.length === 0 ? <p style={{color: 'var(--text-muted)'}}>No activities assigned.</p> : (
                <ul className="list-group">
                  {childData.assignments.map(a => {
                    const isCompleted = a.results.some(r => r.status === 'COMPLETED');
                    return (
                      <li key={a.id} className="list-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <strong>{a.title}</strong>
                          <div style={{color: 'var(--text-muted)', fontSize: '0.88em'}}>{a.application.name} · {a.class.name}</div>
                        </div>
                        <span className={`badge ${isCompleted ? 'badge-green' : 'badge-amber'}`}>
                          {isCompleted ? 'Completed' : 'Pending'}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>

            <section className="panel">
              <h3 className="section-title">Saved Stories</h3>
              {childData.stories.length === 0 ? (
                <p style={{color: 'var(--text-muted)'}}>No stories saved yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {childData.stories.map(s => (
                    <SavedStoryCard key={s.id} story={s} token={token} />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

function SavedStoryCard({ story, token }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const getVideoSrc = (url) => {
    if (!url) return '';
    let fullUrl = url.startsWith('http://') || url.startsWith('https://') 
      ? url 
      : `http://localhost:4000${url.startsWith('/') ? '' : '/'}${url}`;
    if (token) {
      const sep = fullUrl.includes('?') ? '&' : '?';
      fullUrl = `${fullUrl}${sep}token=${encodeURIComponent(token)}`;
    }
    return fullUrl;
  };

  const isMissing = story.fileExists === false;

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '14px', background: 'var(--surface)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <strong style={{ fontSize: '0.98rem', color: 'var(--text-main)' }}>{story.title || "Untitled Story"}</strong>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '2px' }}>
            {new Date(story.createdAt).toLocaleDateString()}
          </div>
        </div>
        <span className={`badge ${isMissing ? 'badge-red' : loadError ? 'badge-amber' : isPlaying ? (isLoaded ? 'badge-green' : 'badge-amber') : 'badge-blue'}`}>
          {isMissing ? 'Missing' : loadError ? 'Error' : isPlaying ? (isLoaded ? 'Playing' : 'Buffering...') : 'Ready'}
        </span>
      </div>

      {isMissing ? (
        <div className="alert-banner alert-danger" style={{ margin: 0, padding: '10px 12px', fontSize: '0.82rem' }}>
          Video file is unavailable on server.
        </div>
      ) : loadError ? (
        <div className="alert-banner alert-danger" style={{ margin: 0, padding: '10px 12px', fontSize: '0.82rem', justifyContent: 'space-between' }}>
          <span>Failed to stream video.</span>
          <button onClick={() => setLoadError(false)} className="btn btn-secondary btn-sm"><Roll>Retry</Roll></button>
        </div>
      ) : isPlaying ? (
        <div style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border)', background: '#000' }}>
          <video 
            src={getVideoSrc(story.videoUrl)} 
            controls 
            autoPlay
            playsInline
            onLoadedMetadata={() => setIsLoaded(true)}
            onError={(e) => {
              console.error("Video load error for story:", story.id, e);
              setLoadError(true);
            }}
            style={{ width: '100%', maxHeight: '300px', display: 'block' }}
          ></video>
          <div style={{ padding: '6px', background: '#09080f', textAlign: 'right' }}>
            <button 
              onClick={() => setIsPlaying(false)} 
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.78rem', height: '28px', padding: '0 10px' }}
            >
              <Roll>Close player</Roll>
            </button>
          </div>
        </div>
      ) : story.videoUrl ? (
        <button type="button" onClick={() => setIsPlaying(true)} className="ev-cube-btn" aria-label="Watch story video">
          {/* aguerquin cube button */}
          <span className="ev-cube-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"></path></svg></span>
          <span className="ev-cube"><span className="ev-cube-side ev-cube-front">Watch story</span><span className="ev-cube-side ev-cube-top">Play</span></span>
        </button>
      ) : (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No video URL recorded.</p>
      )}
    </div>
  );
}

export default App;
