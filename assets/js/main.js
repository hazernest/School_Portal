// Client logic: form submission, demo auth state, and simple interactivity.
document.addEventListener('DOMContentLoaded', () => {
            const form = document.querySelector('form[data-netlify]');
            const status = document.getElementById('form-status');
            const authPill = document.getElementById('auth-pill');
            const signinBtn = document.getElementById('signin-btn');
            const signoutBtn = document.getElementById('signout-btn');
            const ticketsBtn = document.getElementById('view-tickets') || document.getElementById('refresh-tickets');
            const ticketsOut = document.getElementById('tickets-out');
            const checkAccessBtn = document.getElementById('check-access');

            const ticketsList = document.getElementById('tickets-list');

            const page = (() => {
                const path = (window.location.pathname || '').toLowerCase();
                if (path.endsWith('/student.html') || path.endsWith('student.html')) return 'student';
                if (path.endsWith('/teacher.html') || path.endsWith('teacher.html')) return 'teacher';
                if (path.endsWith('/admin.html') || path.endsWith('admin.html')) return 'admin';
                if (path.endsWith('/school-head.html') || path.endsWith('school-head.html')) return 'school-head';
                if (path.endsWith('/calendar.html') || path.endsWith('calendar.html')) return 'calendar';
                return 'index';
            })();

            const storageKeys = {
                signedIn: 'signedIn',
                role: 'role',
                token: 'gsiToken'
            };

            const isSignedIn = () => localStorage.getItem(storageKeys.signedIn) === '1';
            const getRole = () => localStorage.getItem(storageKeys.role) || '';
            const setRole = (role) => {
                if (!role) localStorage.removeItem(storageKeys.role);
                else localStorage.setItem(storageKeys.role, role);
            };
            const setSignedIn = (signed) => {
                if (signed) localStorage.setItem(storageKeys.signedIn, '1');
                else localStorage.removeItem(storageKeys.signedIn);
            };

            const normalizeRole = (role) => {
                const r = String(role || '').toLowerCase().trim();
                if (r === 'schoolhead') return 'school-head';
                return r;
            };

            const setRoleForPage = () => {
                const desired =
                    page === 'student' ? 'student' :
                    page === 'teacher' ? 'teacher' :
                    page === 'admin' ? 'admin' :
                    page === 'school-head' ? 'school-head' :
                    '';

                if (!desired) return;
                if (normalizeRole(getRole()) !== desired) setRole(desired);
            };

            const demoStore = (() => {
                const KEY = 'schoolPortalDemo.v2';

                const safeParse = (raw, fallback) => {
                    try {
                        return JSON.parse(raw);
                    } catch {
                        return fallback;
                    }
                };

                const uid = (prefix) => {
                    const n = Math.floor(Math.random() * 90000 + 10000);
                    return `${prefix}-${n}`;
                };

                const todayISO = () => {
                    const d = new Date();
                    const yyyy = d.getFullYear();
                    const mm = String(d.getMonth() + 1).padStart(2, '0');
                    const dd = String(d.getDate()).padStart(2, '0');
                    return `${yyyy}-${mm}-${dd}`;
                };

                const isoFromDate = (d) => {
                    const yyyy = d.getFullYear();
                    const mm = String(d.getMonth() + 1).padStart(2, '0');
                    const dd = String(d.getDate()).padStart(2, '0');
                    return `${yyyy}-${mm}-${dd}`;
                };

                const parseISO = (iso) => {
                    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
                    if (!m) return null;
                    const y = Number(m[1]);
                    const mo = Number(m[2]) - 1;
                    const d = Number(m[3]);
                    const dt = new Date(y, mo, d);
                    if (Number.isNaN(dt.getTime())) return null;
                    return dt;
                };

                const load = () => safeParse(localStorage.getItem(KEY), null);
                const save = (data) => localStorage.setItem(KEY, JSON.stringify(data));

                const ensureSeeded = () => {
                    const existing = load();
                    if (existing && existing.version === 2) return;

                    const students = [
                        { id: 'stu-1', name: 'Juan Dela Cruz', section: 'Grade 10 - A' },
                        { id: 'stu-2', name: 'Maria Santos', section: 'Grade 10 - A' },
                        { id: 'stu-3', name: 'Paolo Reyes', section: 'Grade 10 - B' },
                        { id: 'stu-4', name: 'Aira Lim', section: 'Grade 10 - B' }
                    ];

                    const subjects = [
                        { id: 'subj-math', name: 'Math' },
                        { id: 'subj-sci', name: 'Science' },
                        { id: 'subj-eng', name: 'English' }
                    ];

                    // Detailed graded items (Quiz 1-4, Activities 1-4, etc.)
                    const assignments = [];
                    const addItem = ({ id, section, subjectId, type, title, dueDate }) => {
                        assignments.push({ id, section, subjectId, type, title, dueDate, createdAt: todayISO() });
                    };

                    // Create items around current date so UI is populated.
                    const now = new Date();
                    const mkDue = (deltaDays) => {
                        const d = new Date(now);
                        d.setDate(d.getDate() + deltaDays);
                        return isoFromDate(d);
                    };

                    // Grade 10-A core items
                    for (let i = 1; i <= 4; i++) addItem({ id: `q10a-${i}`, section: 'Grade 10 - A', subjectId: 'subj-math', type: 'quiz', title: `Quiz ${i} (Math)`, dueDate: mkDue(i * 3 - 12) });
                    for (let i = 1; i <= 4; i++) addItem({ id: `a10a-${i}`, section: 'Grade 10 - A', subjectId: 'subj-sci', type: 'activity', title: `Activity ${i} (Science)`, dueDate: mkDue(i * 2 - 8) });
                    for (let i = 1; i <= 3; i++) addItem({ id: `as10a-${i}`, section: 'Grade 10 - A', subjectId: 'subj-eng', type: 'assignment', title: `Assignment ${i} (English)`, dueDate: mkDue(i * 4 - 6) });
                    for (let i = 1; i <= 2; i++) addItem({ id: `pt10a-${i}`, section: 'Grade 10 - A', subjectId: 'subj-eng', type: 'performance', title: `Performance Task ${i} (English)`, dueDate: mkDue(i * 7 - 3) });

                    // Grade 10-B a few items for charts/teacher view
                    for (let i = 1; i <= 2; i++) addItem({ id: `q10b-${i}`, section: 'Grade 10 - B', subjectId: 'subj-math', type: 'quiz', title: `Quiz ${i} (Math)`, dueDate: mkDue(i * 5 - 2) });
                    for (let i = 1; i <= 2; i++) addItem({ id: `a10b-${i}`, section: 'Grade 10 - B', subjectId: 'subj-sci', type: 'activity', title: `Activity ${i} (Science)`, dueDate: mkDue(i * 6 - 1) });

                    const submissions = [];
                    const seedSubmission = (assignmentId, studentId, scoreOrNull) => {
                        if (typeof scoreOrNull === 'number') submissions.push({ assignmentId, studentId, status: 'graded', score: scoreOrNull });
                        else submissions.push({ assignmentId, studentId, status: 'assigned', score: null });
                    };

                    // Seed scores for student 1 (visual breakdown)
                    seedSubmission('q10a-1', 'stu-1', 92);
                    seedSubmission('q10a-2', 'stu-1', 88);
                    seedSubmission('q10a-3', 'stu-1', 95);
                    seedSubmission('q10a-4', 'stu-1', 90);

                    seedSubmission('a10a-1', 'stu-1', 86);
                    seedSubmission('a10a-2', 'stu-1', 90);
                    seedSubmission('a10a-3', 'stu-1', 84);
                    seedSubmission('a10a-4', 'stu-1', 88);

                    seedSubmission('as10a-1', 'stu-1', 91);
                    seedSubmission('as10a-2', 'stu-1', 89);
                    seedSubmission('as10a-3', 'stu-1', null);

                    seedSubmission('pt10a-1', 'stu-1', 85);
                    seedSubmission('pt10a-2', 'stu-1', null);

                    // Some scores for other students so teacher gradebook looks real
                    seedSubmission('q10a-1', 'stu-2', 84);
                    seedSubmission('q10a-2', 'stu-2', 86);
                    seedSubmission('a10a-1', 'stu-2', 88);
                    seedSubmission('as10a-1', 'stu-2', 87);

                    seedSubmission('q10b-1', 'stu-3', 82);
                    seedSubmission('a10b-1', 'stu-3', 85);
                    seedSubmission('q10b-1', 'stu-4', 90);
                    seedSubmission('a10b-1', 'stu-4', 92);

                    // Attendance: generate daily records for the last 90 days (mostly present)
                    const attendance = [];
                    for (let i = 0; i < 90; i++) {
                        const d = new Date();
                        d.setDate(d.getDate() - i);
                        const date = isoFromDate(d);
                        // Skip weekends in attendance counts to feel more realistic
                        const dow = d.getDay();
                        const isWeekend = dow === 0 || dow === 6;
                        if (isWeekend) continue;
                        attendance.push({ date, studentId: 'stu-1', present: i % 13 !== 0 });
                        attendance.push({ date, studentId: 'stu-2', present: i % 9 !== 0 });
                        attendance.push({ date, studentId: 'stu-3', present: i % 8 !== 0 });
                        attendance.push({ date, studentId: 'stu-4', present: i % 11 !== 0 });
                    }

                    // Calendar events (school-wide + section deadlines)
                    const events = [];
                    const addEvent = ({ date, title, scope, section, kind }) => {
                        events.push({ id: uid('evt'), date, title, scope, section: section || null, kind: kind || 'event' });
                    };

                    // School-wide
                    addEvent({ date: mkDue(-2), title: 'PTA Meeting (School-wide)', scope: 'school', kind: 'meeting' });
                    addEvent({ date: mkDue(3), title: 'Quarterly Exams (Week 1)', scope: 'school', kind: 'exam' });
                    addEvent({ date: mkDue(10), title: 'Foundation Day Program', scope: 'school', kind: 'activity' });

                    // Deadline events derived from assignments
                    for (const a of assignments) {
                        addEvent({ date: a.dueDate, title: `${a.title} — Due`, scope: 'section', section: a.section, kind: 'deadline' });
                    }

                    const tickets = [{
                            ticketId: 'TKT-20001',
                            name: 'Alice',
                            email: 'alice@example.com',
                            role: 'student',
                            status: 'pending',
                            createdAt: todayISO()
                        },
                        {
                            ticketId: 'TKT-20002',
                            name: 'Mr. Reyes',
                            email: 'reyes@example.com',
                            role: 'teacher',
                            status: 'approved',
                            createdAt: todayISO()
                        }
                    ];

                    save({
                        version: 2,
                        currentStudentId: 'stu-1',
                        students,
                        subjects,
                        assignments,
                        submissions,
                        attendance,
                        events,
                        tickets
                    });
                };

                const get = () => {
                    ensureSeeded();
                    return load();
                };

                const set = (data) => save(data);

                const listTickets = () => get().tickets.slice().sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

                const createTicket = ({ name, email, role }) => {
                    const data = get();
                    const ticketId = 'TKT-' + Math.floor(Math.random() * 90000 + 10000);
                    const t = {
                        ticketId,
                        name: String(name || '').trim() || 'Unknown',
                        email: String(email || '').trim() || 'unknown@example.com',
                        role: normalizeRole(role) || 'student',
                        status: 'pending',
                        createdAt: todayISO()
                    };
                    data.tickets.unshift(t);
                    set(data);
                    return t;
                };

                const updateTicketStatus = (ticketId, status) => {
                    const data = get();
                    const t = data.tickets.find((x) => x.ticketId === ticketId);
                    if (!t) return null;
                    t.status = status;
                    set(data);
                    return t;
                };

                const listStudentsBySection = (section) => {
                    const data = get();
                    return data.students.filter((s) => s.section === section);
                };

                const listAssignmentsBySection = (section) => {
                    const data = get();
                    return data.assignments
                        .filter((a) => a.section === section)
                        .slice()
                        .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
                };

                const listEvents = ({ year, month, role, section }) => {
                    const data = get();
                    const start = new Date(year, month, 1);
                    const end = new Date(year, month + 1, 0);
                    const startISO = isoFromDate(start);
                    const endISO = isoFromDate(end);
                    const r = normalizeRole(role);
                    const privileged = r === 'admin' || r === 'school-head';

                    return data.events
                        .filter((e) => {
                            if (!e.date || e.date < startISO || e.date > endISO) return false;
                            if (e.scope === 'school') return true;
                            if (e.scope === 'section') {
                                if (privileged) return true;
                                if (!section) return false;
                                return e.section === section;
                            }
                            // fallback
                            return r ? true : true;
                        })
                        .slice()
                        .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
                };

                const listEventsOnDate = ({ dateISO, role, section }) => {
                    const data = get();
                    const r = normalizeRole(role);
                    const privileged = r === 'admin' || r === 'school-head';
                    return data.events
                        .filter((e) => e.date === dateISO)
                        .filter((e) => {
                            if (e.scope === 'school') return true;
                            if (e.scope === 'section') {
                                if (privileged) return true;
                                return section && e.section === section;
                            }
                            return r ? true : true;
                        })
                        .slice();
                };

                const listUpcomingEvents = ({ fromISO, limit, role, section }) => {
                    const data = get();
                    const from = fromISO || todayISO();
                    const r = normalizeRole(role);
                    const privileged = r === 'admin' || r === 'school-head';
                    return data.events
                        .filter((e) => (e.date || '') >= from)
                        .filter((e) => {
                            if (e.scope === 'school') return true;
                            if (e.scope === 'section') {
                                if (privileged) return true;
                                return section && e.section === section;
                            }
                            return r ? true : true;
                        })
                        .slice()
                        .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
                        .slice(0, limit || 8);
                };

                const computeMonthlyAttendance = ({ studentId, year, month }) => {
                    const data = get();
                    const start = new Date(year, month, 1);
                    const end = new Date(year, month + 1, 0);
                    const startISO = isoFromDate(start);
                    const endISO = isoFromDate(end);

                    const rows = data.attendance
                        .filter((a) => a.studentId === studentId)
                        .filter((a) => a.date >= startISO && a.date <= endISO)
                        .slice()
                        .sort((a, b) => (a.date || '').localeCompare(b.date || ''));

                    const present = rows.filter((r) => r.present).length;
                    const total = rows.length;
                    const pct = total ? Math.round((present / total) * 100) : 0;
                    return { present, absent: total - present, total, pct, rows };
                };

                const computeCategoryDetails = ({ studentId, section }) => {
                    const data = get();
                    const weights = {
                        quiz: 0.30,
                        activity: 0.20,
                        assignment: 0.20,
                        performance: 0.30
                    };

                    const items = data.assignments
                        .filter((a) => a.section === section)
                        .map((a) => {
                            const sub = data.submissions.find((s) => s.assignmentId === a.id && s.studentId === studentId);
                            return {
                                ...a,
                                status: sub ? sub.status : 'assigned',
                                score: sub ? sub.score : null
                            };
                        })
                        .slice()
                        .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));

                    const categories = ['quiz', 'activity', 'assignment', 'performance'];
                    const perCategory = {};
                    for (const c of categories) {
                        const list = items.filter((i) => i.type === c);
                        const graded = list.filter((i) => typeof i.score === 'number');
                        const avg = graded.length ? Math.round(graded.reduce((sum, i) => sum + i.score, 0) / graded.length) : null;
                        perCategory[c] = {
                            weight: weights[c],
                            avg,
                            items: list
                        };
                    }

                    // Weighted overall using available category averages
                    let denom = 0;
                    let numer = 0;
                    for (const c of categories) {
                        const avg = perCategory[c].avg;
                        if (avg == null) continue;
                        denom += perCategory[c].weight;
                        numer += avg * perCategory[c].weight;
                    }
                    const overall = denom ? Math.round(numer / denom) : null;
                    return { perCategory, overall };
                };

                const createAssignment = ({ section, title }) => {
                    const data = get();
                    const id = uid('asn');
                    const subjectId = 'subj-math';
                    const due = new Date();
                    due.setDate(due.getDate() + 7);
                    const yyyy = due.getFullYear();
                    const mm = String(due.getMonth() + 1).padStart(2, '0');
                    const dd = String(due.getDate()).padStart(2, '0');
                    const dueDate = `${yyyy}-${mm}-${dd}`;
                    const a = {
                        id,
                        section,
                        subjectId,
                        type: 'activity',
                        title: String(title || '').trim() || 'Untitled activity',
                        dueDate,
                        createdAt: todayISO()
                    };
                    data.assignments.push(a);

                    const roster = data.students.filter((s) => s.section === section);
                    for (const s of roster) {
                        data.submissions.push({ assignmentId: id, studentId: s.id, status: 'assigned', score: null });
                    }

                    set(data);
                    return a;
                };

                const saveGrade = ({ assignmentId, studentId, score }) => {
                    const data = get();
                    const sub = data.submissions.find((x) => x.assignmentId === assignmentId && x.studentId === studentId);
                    if (!sub) return null;
                    const n = Number(score);
                    if (!Number.isFinite(n) || n < 0 || n > 100) return null;
                    sub.score = Math.round(n);
                    sub.status = 'graded';
                    set(data);
                    return sub;
                };

                const computeStudentSummary = (studentId) => {
                    const data = get();
                    const student = data.students.find((s) => s.id === studentId);
                    if (!student) return null;

                    const attendanceRecs = data.attendance.filter((a) => a.studentId === studentId);
                    const attendancePresent = attendanceRecs.filter((a) => a.present).length;
                    const attendancePct = attendanceRecs.length ? Math.round((attendancePresent / attendanceRecs.length) * 100) : 0;

                    const rosterAssignments = data.assignments.filter((a) => a.section === student.section);
                    const subs = data.submissions.filter((s) => s.studentId === studentId);

                    const gradeDetails = computeCategoryDetails({ studentId, section: student.section });
                    const breakdown = {
                        quiz: gradeDetails.perCategory.quiz.avg,
                        activity: gradeDetails.perCategory.activity.avg,
                        assignment: gradeDetails.perCategory.assignment.avg,
                        performance: gradeDetails.perCategory.performance.avg
                    };
                    const overall = gradeDetails.overall;

                    const upcoming = rosterAssignments
                        .slice()
                        .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
                        .slice(0, 5);

                    return { student, attendancePct, overall, breakdown, upcoming };
                };

                const computeSchoolKPIs = () => {
                    const data = get();
                    const attendanceByStudent = new Map();
                    for (const a of data.attendance) {
                        const entry = attendanceByStudent.get(a.studentId) || { total: 0, present: 0 };
                        entry.total += 1;
                        entry.present += a.present ? 1 : 0;
                        attendanceByStudent.set(a.studentId, entry);
                    }

                    const attendancePcts = [];
                    for (const v of attendanceByStudent.values()) {
                        if (!v.total) continue;
                        attendancePcts.push((v.present / v.total) * 100);
                    }
                    const attendanceAvg = attendancePcts.length ? Math.round(attendancePcts.reduce((a, b) => a + b, 0) / attendancePcts.length) : 0;

                    const graded = data.submissions.filter((s) => s.status === 'graded' && typeof s.score === 'number');
                    const perfAvg = graded.length ? Math.round(graded.reduce((a, b) => a + b.score, 0) / graded.length) : 0;

                    const pending = data.tickets.filter((t) => t.status === 'pending').length;
                    const approved = data.tickets.filter((t) => t.status === 'approved').length;

                    return { attendanceAvg, perfAvg, pending, approved };
                };

                return {
                    ensureSeeded,
                    get,
                    listTickets,
                    createTicket,
                    updateTicketStatus,
                    listStudentsBySection,
                    listAssignmentsBySection,
                    listEvents,
                    listEventsOnDate,
                    listUpcomingEvents,
                    createAssignment,
                    saveGrade,
                    computeStudentSummary,
                    computeMonthlyAttendance,
                    computeCategoryDetails,
                    computeSchoolKPIs
                };
            })();

            const updateAuthUI = () => {
                if (authPill) {
                    const role = getRole();
                    authPill.textContent = isSignedIn() ? `Signed in${role ? ' · ' + role : ''}` : 'Signed out';
                }
                if (signinBtn) signinBtn.textContent = isSignedIn() ? 'Signed in' : 'Sign in';
            };

            // Block portal links unless signed in.
            for (const a of document.querySelectorAll('[data-requires-auth]')) {
                a.addEventListener('click', (e) => {
                    if (!isSignedIn()) {
                        e.preventDefault();
                        alert('Please sign in first.');
                    }
                });
            }

            if (form) {
                form.addEventListener('submit', async(e) => {
                    e.preventDefault();
                    status.textContent = 'Sending...';
                    const data = new FormData(form);
                    // Respect Netlify form attributes but use our function endpoint for demo
                    const payload = {};
                    for (const [k, v] of data.entries()) payload[k] = v;

                    // Always store locally so it works without Netlify Functions.
                    const localTicket = demoStore.createTicket({
                        name: payload.name,
                        email: payload.email,
                        role: payload.role
                    });

                    try {
                        const res = await fetch('/.netlify/functions/create-request', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(payload)
                        });
                        const json = await res.json();
                        if (res.ok) {
                            status.textContent = 'Request sent — ticket ' + (json.ticketId || localTicket.ticketId || 'n/a');
                            form.reset();
                        } else {
                            status.textContent = (json && json.error) ? json.error : `Saved locally — ticket ${localTicket.ticketId}`;
                        }
                    } catch (err) {
                        status.textContent = `Saved locally — ticket ${localTicket.ticketId}`;
                    }
                });
            }

            // Simple sign-in placeholder. (GSI wiring can be added once client_id is available.)
            if (signinBtn) {
                signinBtn.addEventListener('click', async() => {
                    if (!isSignedIn()) {
                        setSignedIn(true);
                        updateAuthUI();
                    }
                });
            }

            if (signoutBtn) {
                signoutBtn.addEventListener('click', () => {
                    setSignedIn(false);
                    localStorage.removeItem(storageKeys.token);
                    updateAuthUI();
                    window.location.href = 'index.html';
                });
            }

            // Tickets viewer
            const renderTicketsList = (tickets) => {
                    if (!ticketsList) return;
                    if (!tickets || !tickets.length) {
                        ticketsList.innerHTML = '<p class="muted">No tickets yet.</p>';
                        return;
                    }

                    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

                    ticketsList.innerHTML = `<ul class="list">${tickets.map((t) => {
      const status = String(t.status || '').toLowerCase();
      const canAct = page === 'admin' || page === 'school-head';
      const showButtons = canAct && status === 'pending';
      return `
        <li>
          <span class="pill">${esc((t.role || '').toString())}</span>
          ${esc(t.name || 'Unknown')} — <b>${esc(status || 'pending')}</b>
          ${showButtons ? `
            <div class="cta-row" style="margin-top:.5rem">
              <button class="btn primary" data-ticket-action="approve" data-ticket-id="${esc(t.ticketId)}" type="button">Approve</button>
              <button class="btn ghost" data-ticket-action="reject" data-ticket-id="${esc(t.ticketId)}" type="button">Reject</button>
            </div>
          ` : ''}
        </li>`;
    }).join('')}</ul>`;
    };

    const loadTickets = async() => {
        const local = demoStore.listTickets();
        if (ticketsOut) ticketsOut.textContent = JSON.stringify(local, null, 2);
        renderTicketsList(local);

        try {
            const res = await fetch('/.netlify/functions/get-tickets');
            const json = await res.json();
            if (res.ok && ticketsOut) ticketsOut.textContent = JSON.stringify(json, null, 2);
        } catch {
            // Ignore; local demo already displayed.
        }
    };

    ticketsBtn?.addEventListener('click', loadTickets);

    checkAccessBtn?.addEventListener('click', async() => {
        if (!ticketsOut) return;
        ticketsOut.textContent = 'Checking access...';
        try {
            const res = await fetch('/.netlify/functions/check-access', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: getRole(), signedIn: isSignedIn() })
            });
            const json = await res.json();
            ticketsOut.textContent = JSON.stringify(json, null, 2);
        } catch (err) {
            ticketsOut.textContent = 'Access check failed.';
        }
    });

    const wireTicketActions = () => {
        if (!ticketsList) return;
        ticketsList.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-ticket-action]');
            if (!btn) return;
            const action = btn.getAttribute('data-ticket-action');
            const ticketId = btn.getAttribute('data-ticket-id');
            if (!ticketId) return;

            if (action === 'approve') demoStore.updateTicketStatus(ticketId, 'approved');
            if (action === 'reject') demoStore.updateTicketStatus(ticketId, 'rejected');
            renderTicketsList(demoStore.listTickets());
            if (ticketsOut) ticketsOut.textContent = JSON.stringify(demoStore.listTickets(), null, 2);
        });
    };

    const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const monthLabel = (year, month) => {
        const d = new Date(year, month, 1);
        return d.toLocaleString(undefined, { month: 'long', year: 'numeric' });
    };

    const parseQuery = () => {
        try {
            return new URLSearchParams(window.location.search || '');
        } catch {
            return new URLSearchParams('');
        }
    };

    const getCurrentStudent = () => {
        const data = demoStore.get();
        return data.students.find((s) => s.id === data.currentStudentId) || null;
    };

    const getCalendarScope = (role) => {
        const r = normalizeRole(role);
        if (r === 'student') {
            const s = getCurrentStudent();
            return { role: r, section: s ? s.section : null };
        }
        if (r === 'teacher') {
            return { role: r, section: 'Grade 10 - A' };
        }
        if (r === 'admin' || r === 'school-head') return { role: r, section: null };
        return { role: '', section: null };
    };

    const renderEventList = (ulEl, events) => {
        if (!ulEl) return;
        if (!events || !events.length) {
            ulEl.innerHTML = '<li class="muted">No upcoming events.</li>';
            return;
        }
        ulEl.innerHTML = events.map((e) => {
            const kind = esc(e.kind || 'event');
            return `<li><span class="pill">${kind}</span> ${esc(e.date)} — ${esc(e.title)}</li>`;
        }).join('');
    };

    const computeSectionAttendancePct = ({ section, year, month }) => {
        const data = demoStore.get();
        const students = data.students.filter((s) => s.section === section);
        if (!students.length) return 0;
        const pcts = [];
        for (const s of students) {
            const m = demoStore.computeMonthlyAttendance({ studentId: s.id, year, month });
            if (m.total) pcts.push(m.pct);
        }
        if (!pcts.length) return 0;
        return Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
    };

    const computeSectionPerformanceAvg = ({ section }) => {
        const data = demoStore.get();
        const students = data.students.filter((s) => s.section === section).map((s) => s.id);
        const scores = data.submissions
            .filter((s) => students.includes(s.studentId))
            .filter((s) => typeof s.score === 'number')
            .map((s) => s.score);
        if (!scores.length) return 0;
        return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    };

    const renderSectionChart = (container, rows) => {
        if (!container) return;
        if (!rows || !rows.length) {
            container.innerHTML = '<p class="muted">No data.</p>';
            return;
        }
        container.innerHTML = rows.map((r) => {
            const p = Math.max(0, Math.min(100, Number(r.pct) || 0));
            return `<div class="chart-bar" style="--p:${p}%"><span>${esc(r.label)}</span><b>${p}%</b></div>`;
        }).join('');
    };

    const buildMonthGrid = ({ year, month, role, section, onSelect }) => {
        const first = new Date(year, month, 1);
        const startDow = first.getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const prevDays = new Date(year, month, 0).getDate();
        const today = new Date();
        const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

        const events = demoStore.listEvents({ year, month, role, section });
        const eventsByDate = new Map();
        for (const e of events) {
            const k = e.date;
            eventsByDate.set(k, (eventsByDate.get(k) || 0) + 1);
        }

        const cells = [];
        for (let i = 0; i < 42; i++) {
            const dayNum = i - startDow + 1;
            let inMonth = true;
            let d = null;
            if (dayNum < 1) {
                inMonth = false;
                d = new Date(year, month - 1, prevDays + dayNum);
            } else if (dayNum > daysInMonth) {
                inMonth = false;
                d = new Date(year, month + 1, dayNum - daysInMonth);
            } else {
                d = new Date(year, month, dayNum);
            }
            const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            const count = eventsByDate.get(iso) || 0;
            const isToday = iso === todayISO;
            cells.push({ iso, label: String(d.getDate()), inMonth, count, isToday });
        }

        return {
            cells,
            renderInto: (gridEl, { mini, linkToCalendar }) => {
                if (!gridEl) return;
                gridEl.innerHTML = cells.map((c) => {
                    const disabled = c.inMonth ? 'false' : 'true';
                    const classes = ['calendar-day', c.isToday ? 'is-today' : ''].filter(Boolean).join(' ');
                    const badge = c.count ? `<span class="calendar-badge">${c.count}</span>` : '';
                    const data = linkToCalendar ? `data-cal-link="1"` : '';
                    return `
                      <div class="${classes}" role="gridcell" aria-disabled="${disabled}" data-date="${c.iso}" ${data}>
                        <div class="calendar-date"><span>${esc(c.label)}</span>${badge}</div>
                      </div>`;
                }).join('');

                gridEl.onclick = (e) => {
                    const cell = e.target.closest('.calendar-day[data-date]');
                    if (!cell) return;
                    if (cell.getAttribute('aria-disabled') === 'true') return;
                    const iso = cell.getAttribute('data-date');
                    if (!iso) return;
                    if (linkToCalendar) {
                        window.location.href = `calendar.html?date=${encodeURIComponent(iso)}`;
                        return;
                    }
                    if (typeof onSelect === 'function') onSelect(iso);
                };
            }
        };
    };

    const renderStudent = () => {
        const attendanceEl = document.getElementById('student-attendance');
        const overallEl = document.getElementById('student-overall-grade');
        const quizEl = document.getElementById('student-score-quiz');
        const activityEl = document.getElementById('student-score-activity');
        const assignmentEl = document.getElementById('student-score-assignment');
        const perfEl = document.getElementById('student-score-performance');
        const upcomingEl = document.getElementById('student-upcoming');
        const subjectsEl = document.getElementById('student-subjects');

                const monthLabelEl = document.getElementById('student-calendar-month');
                const miniGrid = document.getElementById('student-calendar-mini');

                const monthSummaryEl = document.getElementById('student-attendance-month');
                const monthPctEl = document.getElementById('student-attendance-month-pct');
                const monthNoteEl = document.getElementById('student-attendance-month-note');
                const monthTableEl = document.getElementById('student-attendance-table');

                const gradeDetailsEl = document.getElementById('student-grade-details');

        const data = demoStore.get();
        const summary = demoStore.computeStudentSummary(data.currentStudentId);
        if (!summary) return;

                const now = new Date();
                const year = now.getFullYear();
                const month = now.getMonth();

                // Dashboard attendance: last 5 school days
                if (attendanceEl) {
                        const recs = data.attendance
                                .filter((a) => a.studentId === summary.student.id)
                                .slice()
                                .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
                                .slice(0, 5);
                        const present = recs.filter((r) => r.present).length;
                        const pct = recs.length ? Math.round((present / recs.length) * 100) : 0;
                        attendanceEl.textContent = `${pct}%`;
                }

                if (overallEl) overallEl.textContent = summary.overall == null ? '—' : String(summary.overall);
        if (quizEl) quizEl.textContent = summary.breakdown.quiz == null ? '—' : String(summary.breakdown.quiz);
        if (activityEl) activityEl.textContent = summary.breakdown.activity == null ? '—' : String(summary.breakdown.activity);
        if (assignmentEl) assignmentEl.textContent = summary.breakdown.assignment == null ? '—' : String(summary.breakdown.assignment);
        if (perfEl) perfEl.textContent = summary.breakdown.performance == null ? '—' : String(summary.breakdown.performance);

                // Monthly attendance summary
                const m = demoStore.computeMonthlyAttendance({ studentId: summary.student.id, year, month });
                if (monthSummaryEl) monthSummaryEl.textContent = `${m.present} / ${m.total}`;
                if (monthPctEl) monthPctEl.textContent = `${m.pct}%`;
                if (monthNoteEl) monthNoteEl.textContent = m.total ? `Absent: ${m.absent} day(s)` : '';
                if (monthTableEl) {
                        const rows = m.rows.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 15);
                        if (!rows.length) {
                                monthTableEl.innerHTML = '<p class="muted">No attendance records for this month.</p>';
                        } else {
                                monthTableEl.innerHTML = `
                                    <div class="table-wrap">
                                        <table class="table" aria-label="Monthly attendance">
                                            <thead><tr><th>Date</th><th>Status</th></tr></thead>
                                            <tbody>
                                                ${rows.map((r) => `<tr><td>${esc(r.date)}</td><td>${r.present ? '<span class="pill">Present</span>' : '<span class="pill">Absent</span>'}</td></tr>`).join('')}
                                            </tbody>
                                        </table>
                                    </div>`;
                        }
                }

                // Grade computation breakdown
                if (gradeDetailsEl) {
                        const details = demoStore.computeCategoryDetails({ studentId: summary.student.id, section: summary.student.section });
                        const categories = [
                                { key: 'quiz', label: 'Quizzes' },
                                { key: 'activity', label: 'Activities' },
                                { key: 'assignment', label: 'Assignments' },
                                { key: 'performance', label: 'Performance Tasks' }
                        ];

                        const card = (c) => {
                                const cat = details.perCategory[c.key];
                                const avg = cat.avg == null ? '—' : String(cat.avg);
                                const w = Math.round(cat.weight * 100);
                                const contribution = cat.avg == null ? '—' : String(Math.round(cat.avg * cat.weight));
                                const items = cat.items;
                                const rows = items.map((i) => {
                                        const subj = data.subjects.find((s) => s.id === i.subjectId);
                                        const score = typeof i.score === 'number' ? String(i.score) : '—';
                                        const status = typeof i.score === 'number' ? 'Graded' : (i.status || 'Assigned');
                                        return `<tr>
                                            <td>${esc(i.title)}</td>
                                            <td>${esc(subj ? subj.name : '')}</td>
                                            <td>${esc(i.dueDate || '')}</td>
                                            <td>${esc(status)}</td>
                                            <td>${esc(score)}</td>
                                        </tr>`;
                                }).join('');

                                return `
                                    <div class="card">
                                        <div class="kpi">
                                            <div>
                                                <div class="muted compact">${esc(c.label)} (${w}% weight)</div>
                                                <div class="kpi-value">${avg}</div>
                                            </div>
                                            <span class="pill">+ ${contribution}</span>
                                        </div>
                                        <div class="divider"></div>
                                        <div class="table-wrap">
                                            <table class="table" aria-label="${esc(c.label)} breakdown">
                                                <thead><tr><th>Item</th><th>Subject</th><th>Due</th><th>Status</th><th>Score</th></tr></thead>
                                                <tbody>${rows || `<tr><td colspan="5" class="muted">No items.</td></tr>`}</tbody>
                                            </table>
                                        </div>
                                    </div>`;
                        };

                        gradeDetailsEl.innerHTML = `
                            <div class="grid two">
                                ${categories.map(card).join('')}
                            </div>
                            <div class="divider"></div>
                            <div class="card">
                                <div class="kpi">
                                    <div>
                                        <div class="muted compact">Overall (weighted)</div>
                                        <div class="kpi-value">${details.overall == null ? '—' : esc(details.overall)}</div>
                                    </div>
                                    <span class="pill">Quiz 30% · Act 20% · Asn 20% · PT 30%</span>
                                </div>
                            </div>`;
                }

                // Upcoming: events + deadlines
                if (upcomingEl) {
                        const events = demoStore.listUpcomingEvents({ role: 'student', section: summary.student.section, limit: 7 });
                        renderEventList(upcomingEl, events);
                }

                // Mini calendar preview (click opens calendar page)
                if (monthLabelEl) monthLabelEl.textContent = monthLabel(year, month);
                if (miniGrid) {
                        const scope = getCalendarScope('student');
                        const grid = buildMonthGrid({ year, month, role: scope.role, section: scope.section, onSelect: () => {} });
                        grid.renderInto(miniGrid, { mini: true, linkToCalendar: true });
                }

        if (subjectsEl) {
            const section = summary.student.section;
            const assignments = demoStore.listAssignmentsBySection(section);
            subjectsEl.innerHTML = data.subjects.map((subj) => {
                const next = assignments.filter((a) => a.subjectId === subj.id)[0];
                return `
          <div class="card">
            <h3>${subj.name}</h3>
            <p class="muted">${next ? `Next: ${next.title} (due ${next.dueDate})` : 'No upcoming activities.'}</p>
          </div>`;
            }).join('');
        }
    };

    const renderTeacher = () => {
        const sectionSel = document.getElementById('teacher-section');
        const titleInput = document.getElementById('teacher-activity-title');
        const assignBtn = document.getElementById('teacher-assign');
        const assignmentsOut = document.getElementById('teacher-assignments');

        const gradeActivitySel = document.getElementById('teacher-grade-activity');
        const gradeStudentSel = document.getElementById('teacher-grade-student');
        const gradeScoreInput = document.getElementById('teacher-grade-score');
        const saveGradeBtn = document.getElementById('teacher-save-grade');

        const upcomingEventsEl = document.getElementById('teacher-upcoming-events');
        const gradebookEl = document.getElementById('teacher-gradebook');

        const section = sectionSel ? sectionSel.value : 'Grade 10 - A';
        const data = demoStore.get();
        const roster = demoStore.listStudentsBySection(section);
        const assignments = demoStore.listAssignmentsBySection(section);

                // Upcoming events
                if (upcomingEventsEl) {
                        const events = demoStore.listUpcomingEvents({ role: 'teacher', section, limit: 8 });
                        renderEventList(upcomingEventsEl, events);
                }

                // Gradebook preview
                if (gradebookEl) {
                        const cols = ['Quiz', 'Activities', 'Assignments', 'Performance', 'Overall'];
                        const rows = roster.map((stu) => {
                                const d = demoStore.computeCategoryDetails({ studentId: stu.id, section });
                                const q = d.perCategory.quiz.avg;
                                const a = d.perCategory.activity.avg;
                                const asn = d.perCategory.assignment.avg;
                                const p = d.perCategory.performance.avg;
                                const o = d.overall;
                                const f = (n) => (n == null ? '—' : String(n));
                                return `<tr>
                                    <td>${esc(stu.name)}</td>
                                    <td>${f(q)}</td>
                                    <td>${f(a)}</td>
                                    <td>${f(asn)}</td>
                                    <td>${f(p)}</td>
                                    <td><b>${f(o)}</b></td>
                                </tr>`;
                        }).join('');

                        gradebookEl.innerHTML = `
                            <div class="table-wrap">
                                <table class="table" aria-label="Gradebook preview">
                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            ${cols.map((c) => `<th>${esc(c)}</th>`).join('')}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${rows || `<tr><td colspan="6" class="muted">No students.</td></tr>`}
                                    </tbody>
                                </table>
                            </div>`;
                }

        if (assignmentsOut) {
            if (!assignments.length) {
                assignmentsOut.innerHTML = '<p class="muted">No activities assigned yet.</p>';
            } else {
                assignmentsOut.innerHTML = `<ul class="list">${assignments.map((a) => {
          const subj = data.subjects.find((s) => s.id === a.subjectId);
          const subs = data.submissions.filter((s) => s.assignmentId === a.id);
          const graded = subs.filter((s) => s.status === 'graded').length;
          return `<li><span class="pill">${subj ? subj.name : 'Subject'}</span> ${a.title} — due ${a.dueDate} <span class="muted">(${graded}/${subs.length} graded)</span></li>`;
        }).join('')}</ul>`;
            }
        }

        if (gradeActivitySel) {
            gradeActivitySel.innerHTML = assignments.map((a) => `<option value="${a.id}">${a.title} (${a.dueDate})</option>`).join('');
        }
        if (gradeStudentSel) {
            gradeStudentSel.innerHTML = roster.map((s) => `<option value="${s.id}">${s.name}</option>`).join('');
        }

        if (assignBtn && !assignBtn.dataset.wired) {
            assignBtn.dataset.wired = '1';
            assignBtn.addEventListener('click', () => {
                const title = titleInput ? titleInput.value : '';
                demoStore.createAssignment({ section: sectionSel ? sectionSel.value : section, title });
                if (titleInput) titleInput.value = '';
                renderTeacher();
            });
        }

        if (sectionSel && !sectionSel.dataset.wired) {
            sectionSel.dataset.wired = '1';
            sectionSel.addEventListener('change', () => {
                renderTeacher();
            });
        }

        if (saveGradeBtn && !saveGradeBtn.dataset.wired) {
            saveGradeBtn.dataset.wired = '1';
            saveGradeBtn.addEventListener('click', () => {
                const assignmentId = gradeActivitySel ? gradeActivitySel.value : '';
                const studentId = gradeStudentSel ? gradeStudentSel.value : '';
                const score = gradeScoreInput ? gradeScoreInput.value : '';
                const saved = demoStore.saveGrade({ assignmentId, studentId, score });
                if (!saved) {
                    alert('Please enter a valid score (0-100).');
                    return;
                }
                if (gradeScoreInput) gradeScoreInput.value = '';
                renderTeacher();
            });
        }
    };

    const renderAdmin = () => {
        const upcomingEl = document.getElementById('admin-upcoming-events');
        const bySectionEl = document.getElementById('admin-attendance-by-section');

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();

        if (upcomingEl) {
            const events = demoStore.listUpcomingEvents({ role: 'admin', section: null, limit: 10 });
            renderEventList(upcomingEl, events);
        }

        if (bySectionEl) {
            const data = demoStore.get();
            const sections = Array.from(new Set(data.students.map((s) => s.section))).sort();
            const rows = sections.map((sec) => ({
                label: sec,
                pct: computeSectionAttendancePct({ section: sec, year, month })
            }));
            renderSectionChart(bySectionEl, rows);
        }
    };

    const renderSchoolHead = () => {
        const attendanceEl = document.getElementById('head-attendance');
        const perfEl = document.getElementById('head-performance');
        const pendingEl = document.getElementById('head-pending');
        const approvedEl = document.getElementById('head-approved');
        const approvalsList = document.getElementById('approvals-list');
        const approveBtn = document.getElementById('head-approve-selected');
        const changesBtn = document.getElementById('head-request-changes');

        const attBySectionEl = document.getElementById('head-attendance-by-section');
        const perfBySectionEl = document.getElementById('head-performance-by-section');
        const upcomingEl = document.getElementById('head-upcoming-events');

        const kpis = demoStore.computeSchoolKPIs();
        if (attendanceEl) attendanceEl.textContent = `${kpis.attendanceAvg}%`;
        if (perfEl) perfEl.textContent = String(kpis.perfAvg);
        if (pendingEl) pendingEl.textContent = String(kpis.pending);
        if (approvedEl) approvedEl.textContent = String(kpis.approved);

        const tickets = demoStore.listTickets().filter((t) => String(t.status).toLowerCase() === 'pending');
        if (approvalsList) {
            if (!tickets.length) {
                approvalsList.innerHTML = '<p class="muted">No pending approvals.</p>';
            } else {
                approvalsList.innerHTML = `<ul class="list">${tickets.map((t) => {
          const role = String(t.role || '');
          return `<li>
            <label style="display:flex;align-items:center;gap:.6rem">
              <input type="checkbox" data-approval-id="${t.ticketId}" />
              <span class="pill">${role}</span>
              ${t.name} <span class="muted">(${t.email})</span>
            </label>
          </li>`;
        }).join('')}</ul>`;
            }
        }

        const getSelected = () => {
            if (!approvalsList) return [];
            return Array.from(approvalsList.querySelectorAll('input[type="checkbox"][data-approval-id]:checked'))
                .map((cb) => cb.getAttribute('data-approval-id'))
                .filter(Boolean);
        };

        if (approveBtn && !approveBtn.dataset.wired) {
            approveBtn.dataset.wired = '1';
            approveBtn.addEventListener('click', () => {
                for (const id of getSelected()) demoStore.updateTicketStatus(id, 'approved');
                renderSchoolHead();
            });
        }

        if (changesBtn && !changesBtn.dataset.wired) {
            changesBtn.dataset.wired = '1';
            changesBtn.addEventListener('click', () => {
                for (const id of getSelected()) demoStore.updateTicketStatus(id, 'rejected');
                renderSchoolHead();
            });
        }

        // Section charts
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const data = demoStore.get();
        const sections = Array.from(new Set(data.students.map((s) => s.section))).sort();
        if (attBySectionEl) {
            renderSectionChart(attBySectionEl, sections.map((sec) => ({ label: sec, pct: computeSectionAttendancePct({ section: sec, year, month }) })));
        }
        if (perfBySectionEl) {
            renderSectionChart(perfBySectionEl, sections.map((sec) => ({ label: sec, pct: computeSectionPerformanceAvg({ section: sec }) })));
        }

        if (upcomingEl) {
            const events = demoStore.listUpcomingEvents({ role: 'school-head', section: null, limit: 10 });
            renderEventList(upcomingEl, events);
        }
    };

    const renderCalendar = () => {
        const prevBtn = document.getElementById('cal-prev');
        const nextBtn = document.getElementById('cal-next');
        const monthEl = document.getElementById('cal-month');
        const gridEl = document.getElementById('calendar-grid');
        const dayTitleEl = document.getElementById('cal-selected-title');
        const daySubEl = document.getElementById('cal-selected-subtitle');
        const dayEventsEl = document.getElementById('cal-day-events');

        const q = parseQuery();
        const dateQ = q.get('date');
        const dateObj = dateQ ? (demoStore.get().events && demoStore.get().events.length ? null : null) : null;

        const parseIso = (iso) => {
            const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
            if (!m) return null;
            const y = Number(m[1]);
            const mo = Number(m[2]) - 1;
            const d = Number(m[3]);
            const dt = new Date(y, mo, d);
            return Number.isNaN(dt.getTime()) ? null : dt;
        };

        const initial = parseIso(dateQ) || new Date();
        let year = initial.getFullYear();
        let month = initial.getMonth();
        let selectedISO = `${initial.getFullYear()}-${String(initial.getMonth() + 1).padStart(2, '0')}-${String(initial.getDate()).padStart(2, '0')}`;

        const scope = getCalendarScope(getRole());

        const renderSelected = () => {
            if (dayTitleEl) dayTitleEl.textContent = selectedISO;
            if (daySubEl) daySubEl.textContent = scope.role ? `Role: ${scope.role}${scope.section ? ` · ${scope.section}` : ''}` : 'Role: public';
            if (!dayEventsEl) return;
            const events = demoStore.listEventsOnDate({ dateISO: selectedISO, role: scope.role, section: scope.section });
            if (!events.length) {
                dayEventsEl.innerHTML = '<p class="muted">No events for this day.</p>';
                return;
            }
            dayEventsEl.innerHTML = `<ul class="list">${events.map((e) => {
        return `<li><span class="pill">${esc(e.kind || 'event')}</span> ${esc(e.title)}</li>`;
      }).join('')}</ul>`;
        };

        const renderMonth = () => {
            if (monthEl) monthEl.textContent = monthLabel(year, month);
            const g = buildMonthGrid({ year, month, role: scope.role, section: scope.section, onSelect: (iso) => {
                selectedISO = iso;
                renderSelected();
            } });
            g.renderInto(gridEl, { mini: false, linkToCalendar: false });
            renderSelected();
        };

        if (prevBtn && !prevBtn.dataset.wired) {
            prevBtn.dataset.wired = '1';
            prevBtn.addEventListener('click', () => {
                month -= 1;
                if (month < 0) { month = 11; year -= 1; }
                selectedISO = `${year}-${String(month + 1).padStart(2, '0')}-01`;
                renderMonth();
            });
        }

        if (nextBtn && !nextBtn.dataset.wired) {
            nextBtn.dataset.wired = '1';
            nextBtn.addEventListener('click', () => {
                month += 1;
                if (month > 11) { month = 0; year += 1; }
                selectedISO = `${year}-${String(month + 1).padStart(2, '0')}-01`;
                renderMonth();
            });
        }

        renderMonth();
    };

    demoStore.ensureSeeded();
    setRoleForPage();
    wireTicketActions();

    if (page === 'student') renderStudent();
    if (page === 'teacher') renderTeacher();
    if (page === 'admin') {
        loadTickets();
        renderAdmin();
    }
    if (page === 'school-head') renderSchoolHead();
    if (page === 'calendar') renderCalendar();

    updateAuthUI();
});