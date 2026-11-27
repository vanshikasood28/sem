
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LayoutDashboard, CalendarDays, Clock3, ListTodo, BookOpen, FolderOpen, NotebookPen, ClipboardList, ChartNoAxesCombined, Timer, Wallet, Users, CalendarClock, Settings, Search, Bell, Plus, Sun, Moon, Menu, X, Check, Trash2, Upload, FileText, ChevronRight, GraduationCap, MoreHorizontal, Play, Pause, RotateCcw, Download, ExternalLink } from 'lucide-react';
import './style.css';

const SUBJECTS = [
  {code:'BACSE103',name:'Computation Structures',short:'Comp. Structures',color:'#83AFC7',credits:3},
  {code:'BACSE104',name:'Structured and Object-Oriented Programming',short:'OOP',color:'#D49AB5',credits:4},
  {code:'BACSE105',name:'Data Structures and Algorithms',short:'DSA',color:'#A6B89A',credits:4},
  {code:'BACSE106',name:'Operating Systems',short:'Operating Systems',color:'#A99ACB',credits:4},
  {code:'BAHUM101',name:'India Studies',short:'India Studies',color:'#D5B47D',credits:1},
  {code:'BAMAT101',name:'Multivariable Calculus and Differential Equations',short:'Maths',color:'#D59D87',credits:4},
  {code:'BAPHY105',name:'Engineering Physics',short:'Physics',color:'#85B9B4',credits:4}
];

const navGroups = [
  {label:'MAIN',items:[['Dashboard',LayoutDashboard],['Planner & Calendar',CalendarDays],['Timetable',Clock3],['To-do List',ListTodo]]},
  {label:'ACADEMICS',items:[['My Subjects',BookOpen],['PDF & File Vault',FolderOpen],['Notes',NotebookPen],['Quizzes & Exams',ClipboardList],['Marks & Analytics',ChartNoAxesCombined],['Academic Progress',GraduationCap]]},
  {label:'PRODUCTIVITY',items:[['Focus Zone',Timer],['Expense Tracker',Wallet]]},
  {label:'COLLEGE LIFE',items:[['My Clubs',Users],['Events & Deadlines',CalendarClock]]}
];

const sampleTasks = [
  {id:1,title:'Review lecture notes',subject:'BAPHY105',date:'',priority:'Medium',done:false},
  {id:2,title:'Finish programming practice',subject:'BACSE104',date:'',priority:'High',done:false},
  {id:3,title:'Organise module PDFs',subject:'',date:'',priority:'Low',done:true}
];

const timetable = {
  Monday:[['A2','BAMAT101','14:00'],['F2','BAPHY105','15:00'],['D2','BACSE104','16:00'],['TB2','BACSE106','17:00'],['L5–L6','BACSE106','12:00']],
  Tuesday:[['B2','BACSE106','14:00'],['E2','BACSE105','16:00'],['TB2','BACSE103','17:00'],['L11–L12','BACSE104','12:00']],
  Wednesday:[['C2','BACSE103','14:00'],['A2','BAMAT101','15:00'],['F2','BAPHY105','16:00'],['L13–L14','BAPHY105','08:00']],
  Thursday:[['D2','BACSE104','14:00'],['B2','BACSE106','15:00'],['TE2','BACSE105','17:00'],['L19–L20','BACSE105','08:00'],['L21–L22','BAMAT101','10:00']],
  Friday:[['E2','BACSE105','14:00'],['C2','BACSE103','15:00'],['TA2','BAMAT101','16:00'],['TB2','BAPHY105','17:00'],['L27–L28','BACSE104','10:00'],['L29–L30','BACSE103','11:00']],
  Saturday:[],Sunday:[]
};

const slots = ['08:00','09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00','18:00'];
const today = new Date().toISOString().slice(0,10);

function getSaved(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [page,setPage] = useState('Dashboard');
  const [dark,setDark] = useState(getSaved('ss-theme',false));
  const [collapsed,setCollapsed] = useState(false);
  const [tasks,setTasks] = useState(getSaved('ss-tasks',sampleTasks));
  const [events,setEvents] = useState(getSaved('ss-events',[]));
  const [quizzes,setQuizzes] = useState(getSaved('ss-quizzes',[]));
  const [marks,setMarks] = useState(getSaved('ss-marks',[]));
  const [notes,setNotes] = useState(getSaved('ss-notes',[]));
  const [files,setFiles] = useState(getSaved('ss-files',[]));
  const [clubs,setClubs] = useState(getSaved('ss-clubs',[]));
  const [expenses,setExpenses] = useState(getSaved('ss-expenses',[]));
  const [query,setQuery] = useState('');
  const [modal,setModal] = useState('');
  const [form,setForm] = useState({});
  const [focus,setFocus] = useState(25*60);
  const [running,setRunning] = useState(false);
  const [focusMode,setFocusMode] = useState(25);
  const [activeSubject,setActiveSubject] = useState('All');

  useEffect(()=>{localStorage.setItem('ss-theme',JSON.stringify(dark))},[dark]);
  useEffect(()=>{localStorage.setItem('ss-tasks',JSON.stringify(tasks))},[tasks]);
  useEffect(()=>{localStorage.setItem('ss-events',JSON.stringify(events))},[events]);
  useEffect(()=>{localStorage.setItem('ss-quizzes',JSON.stringify(quizzes))},[quizzes]);
  useEffect(()=>{localStorage.setItem('ss-marks',JSON.stringify(marks))},[marks]);
  useEffect(()=>{localStorage.setItem('ss-notes',JSON.stringify(notes))},[notes]);
  useEffect(()=>{localStorage.setItem('ss-files',JSON.stringify(files))},[files]);
  useEffect(()=>{localStorage.setItem('ss-clubs',JSON.stringify(clubs))},[clubs]);
  useEffect(()=>{localStorage.setItem('ss-expenses',JSON.stringify(expenses))},[expenses]);

  useEffect(()=>{
    if(!running) return;
    const id=setInterval(()=>setFocus(s=>s>0?s-1:0),1000);
    return ()=>clearInterval(id);
  },[running]);

  const done = tasks.filter(t=>t.done).length;
  const subject = (code)=>SUBJECTS.find(s=>s.code===code);
  const dateLabel = new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
  const openModal = (kind,extra={})=>{setForm(extra);setModal(kind)};

  const saveTask = ()=>{
    if(!form.title?.trim()) return;
    setTasks(v=>[{id:Date.now(),title:form.title,subject:form.subject||'',date:form.date||'',priority:form.priority||'Medium',done:false},...v]);
    setModal('');
  };

  const saveGeneric = (type)=>{
    const map={event:[events,setEvents],quiz:[quizzes,setQuizzes],note:[notes,setNotes],club:[clubs,setClubs],mark:[marks,setMarks],expense:[expenses,setExpenses]};
    const [arr,setter]=map[type];
    const title=form.title||form.name||form.subject||'Untitled';
    setter([{id:Date.now(),...form,title},...arr]);
    setModal('');
  };

  const addFiles = async e=>{
    const incoming=Array.from(e.target.files||[]);
    const records=await Promise.all(incoming.map(async f=>({
      id:Date.now()+Math.random(),
      name:f.name,
      size:f.size,
      type:f.type,
      subject:form.subject||'',
      module:form.module||'',
      added:new Date().toISOString(),
      data:await new Promise(resolve=>{
        const r=new FileReader();
        r.onload=()=>resolve(r.result);
        r.readAsDataURL(f);
      })
    })));
    setFiles(v=>[...records,...v]);
    setModal('');
    e.target.value='';
  };

  const remove = (setter,id)=>setter(v=>v.filter(x=>x.id!==id));
  const filteredTasks=tasks.filter(t=>(activeSubject==='All'||t.subject===activeSubject)&&t.title.toLowerCase().includes(query.toLowerCase()));
  const pageTitle=page;

  return <div className={dark?'app dark':'app'}>
    <aside className={`sidebar ${collapsed?'collapsed':''}`}>
      <div className="brand">
        <div className="brand-mark"><GraduationCap size={20}/></div>
        {!collapsed&&<div><b>semester space</b><small>your college, organised</small></div>}
        <button className="icon-btn collapse" onClick={()=>setCollapsed(!collapsed)}><Menu size={18}/></button>
      </div>

      <div className="nav-scroll">
        {navGroups.map(group=><div className="nav-group" key={group.label}>
          {!collapsed&&<div className="nav-label">{group.label}</div>}
          {group.items.map(([label,Icon])=><button key={label} title={collapsed?label:''} className={`nav-item ${page===label?'active':''}`} onClick={()=>setPage(label)}>
            <Icon size={18}/>{!collapsed&&<span>{label}</span>}
          </button>)}
        </div>)}
      </div>

      <div className="sidebar-bottom">
        <button className="nav-item" onClick={()=>setPage('Settings')}><Settings size={18}/>{!collapsed&&<span>Settings</span>}</button>
        <div className="profile">
          <div className="avatar">S</div>
          {!collapsed&&<div><b>My Semester 2</b><small>VIT · 2026–27</small></div>}
        </div>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <div className="breadcrumb">Semester 2 <ChevronRight size={14}/><b>{pageTitle}</b></div>
        <div className="top-actions">
          <div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tasks, files, notes..."/></div>
          <button className="icon-btn" title="Notifications"><Bell size={18}/></button>
          <button className="icon-btn theme-toggle" onClick={()=>setDark(!dark)} title="Toggle theme">{dark?<Sun size={18}/>:<Moon size={18}/>}</button>
        </div>
      </header>

      <div className="content">
        {page==='Dashboard'&&<>
          <div className="welcome">
            <div>
              <div className="eyebrow">{dateLabel}</div>
              <h1>Hello! <span>Ready for a good semester?</span></h1>
              <p>Your personal space to plan, study and stay on top of college.</p>
            </div>
            <div className="welcome-art">✦</div>
          </div>

          <div className="stat-grid">
            <Stat label="Tasks completed" value={`${done}/${tasks.length}`} icon={<ListTodo/>} detail="Keep your momentum"/>
            <Stat label="Upcoming quizzes" value={quizzes.length} icon={<ClipboardList/>} detail="Your assessment list"/>
            <Stat label="Saved resources" value={files.length} icon={<FolderOpen/>} detail="Files in your vault"/>
            <Stat label="Clubs & events" value={clubs.length+events.length} icon={<Users/>} detail="Your campus life"/>
          </div>

          <div className="dashboard-grid">
            <section className="panel">
              <PanelHead title="Today's tasks" action="View all" onClick={()=>setPage('To-do List')}/>
              {tasks.filter(t=>!t.done).slice(0,5).map(t=><TaskRow key={t.id} task={t} subject={subject} onToggle={()=>setTasks(v=>v.map(x=>x.id===t.id?{...x,done:!x.done}:x))}/>)}
              {!tasks.length&&<Empty text="Your task list is clear. Add your first task!"/>}
              <button className="text-action" onClick={()=>openModal('task')}><Plus size={15}/> Add a task</button>
            </section>

            <section className="panel">
              <PanelHead title="Your subjects" action="View all" onClick={()=>setPage('My Subjects')}/>
              <div className="subject-mini-grid">
                {SUBJECTS.map(s=><button className="subject-chip" key={s.code} onClick={()=>{setActiveSubject(s.code);setPage('My Subjects')}}><i style={{background:s.color}}/><span>{s.short}</span></button>)}
              </div>
            </section>

            <section className="panel">
              <PanelHead title="Upcoming assessments" action="See schedule" onClick={()=>setPage('Quizzes & Exams')}/>
              {quizzes.slice(0,4).map(q=><div className="list-line" key={q.id}>
                <div className="date-pill">{q.date?new Date(q.date+'T00:00').getDate():'—'}<small>{q.date?new Date(q.date+'T00:00').toLocaleDateString('en',{month:'short'}):'DATE'}</small></div>
                <div className="line-info"><b>{q.title}</b><small>{subject(q.subject)?.short||'General'} · {q.type||'Quiz'}</small></div>
              </div>)}
              {!quizzes.length&&<Empty text="No quizzes added yet."/>}
            </section>

            <section className="panel">
              <PanelHead title="Quick focus" action="Open focus zone" onClick={()=>setPage('Focus Zone')}/>
              <div className="focus-preview">
                <div className="timer-circle"><b>{String(Math.floor(focus/60)).padStart(2,'0')}:{String(focus%60).padStart(2,'0')}</b></div>
                <div>
                  <b>{focusMode}-minute focus</b>
                  <small>Take one task at a time.</small>
                  <button className="primary small" onClick={()=>setRunning(!running)}>{running?<Pause size={14}/>:<Play size={14}/>} {running?'Pause':'Start'}</button>
                </div>
              </div>
            </section>
          </div>
        </>}

        {page==='To-do List'&&<>
          <PageHead title="To-do list" sub="One list for everything. Add a date or subject only when it helps." button="Add task" onAdd={()=>openModal('task')}/>
          <div className="toolbar">
            <select value={activeSubject} onChange={e=>setActiveSubject(e.target.value)}>
              <option>All</option>{SUBJECTS.map(s=><option value={s.code} key={s.code}>{s.short}</option>)}
            </select>
            <span className="muted">{filteredTasks.filter(t=>!t.done).length} remaining · {done} completed</span>
          </div>
          <section className="panel task-panel">
            {filteredTasks.map(t=><TaskRow key={t.id} task={t} subject={subject} onToggle={()=>setTasks(v=>v.map(x=>x.id===t.id?{...x,done:!x.done}:x))} onDelete={()=>remove(setTasks,t.id)}/>)}
            {!filteredTasks.length&&<Empty text="Nothing here yet. Add a task whenever it comes to mind."/>}
          </section>
        </>}

        {page==='Timetable'&&<>
          <PageHead title="Weekly timetable" sub="Your VIT class slots. Free periods are left empty."/>
          <div className="notice">Timetable pre-filled from the VTOP screenshots you shared. Please verify slot timings and room details before relying on reminders.</div>
          <div className="table-wrap">
            <table className="timetable">
              <thead><tr><th>Day</th>{slots.map(s=><th key={s}>{s}</th>)}</tr></thead>
              <tbody>
                {Object.entries(timetable).map(([day,items])=><tr key={day}>
                  <th>{day}</th>
                  {slots.map(slot=>{
                    const match=items.find(x=>x[2]===slot);
                    const sub=match&&subject(match[1]);
                    return <td key={slot}>{match&&<div className="class-cell" style={{'--subject':sub.color}}><b>{match[0]}</b><small>{sub.short}</small></div>}</td>;
                  })}
                </tr>)}
              </tbody>
            </table>
          </div>
          <p className="muted tiny">Only class entries are shown. No lunch-break row or label is included.</p>
        </>}

        {page==='My Subjects'&&<>
          <PageHead title="My subjects" sub="Your seven registered Semester 2 courses."/>
          <div className="subject-grid">
            {SUBJECTS.map(s=><article className="subject-card" key={s.code} style={{'--subject':s.color}}>
              <div className="subject-top"><span className="subject-dot"/><span>{s.code}</span></div>
              <h3>{s.name}</h3>
              <div className="subject-meta"><span>{s.credits} credits*</span><span>Theory / lab details</span></div>
              <button className="text-action" onClick={()=>{setActiveSubject(s.code);setPage('PDF & File Vault')}}>Open subject files <ChevronRight size={14}/></button>
            </article>)}
          </div>
          <p className="muted tiny">*Credits shown are placeholders based on the registration screenshot and should be verified against VTOP.</p>
        </>}

        {page==='PDF & File Vault'&&<>
          <PageHead title="PDF & file vault" sub="Keep lecture slides, syllabi, handouts and resources together." button="Upload files" onAdd={()=>openModal('upload')}/>
          <div className="notice">Files are currently saved in this browser on this device. For reliable cross-device cloud storage, connect a storage backend such as Supabase before using this as your only copy.</div>
          <div className="toolbar">
            <select value={activeSubject} onChange={e=>setActiveSubject(e.target.value)}>
              <option>All</option>{SUBJECTS.map(s=><option value={s.code} key={s.code}>{s.short}</option>)}
            </select>
            <span className="muted">{files.filter(f=>activeSubject==='All'||f.subject===activeSubject).length} files</span>
          </div>
          <div className="file-grid">
            {files.filter(f=>activeSubject==='All'||f.subject===activeSubject).map(f=><article className="file-card" key={f.id}>
              <div className="file-icon"><FileText/></div>
              <div className="file-info"><b>{f.name}</b><small>{subject(f.subject)?.short||'General'} {f.module?`· ${f.module}`:''}</small><small>{(f.size/1024/1024).toFixed(2)} MB</small></div>
              <div className="file-actions">
                <a href={f.data} download={f.name} title="Download"><Download size={16}/></a>
                <button className="icon-btn" onClick={()=>remove(setFiles,f.id)} title="Delete"><Trash2 size={15}/></button>
              </div>
            </article>)}
          </div>
          {!files.length&&<Empty text="Your file vault is empty. Upload your first syllabus or lecture PDF."/>}
        </>}

        {page==='Notes'&&<>
          <PageHead title="Notes" sub="Type quick notes or upload notes exported from your iPad." button="New note" onAdd={()=>openModal('note')}/>
          <div className="note-grid">
            {notes.map(n=><article className="note-card" key={n.id}>
              <div className="eyebrow">{subject(n.subject)?.short||'GENERAL'}</div>
              <h3>{n.title}</h3><p>{n.body}</p><small>{n.date||'No date'}</small>
              <button className="icon-btn delete-note" onClick={()=>remove(setNotes,n.id)}><Trash2 size={15}/></button>
            </article>)}
          </div>
          <div className="panel upload-strip">
            <NotebookPen/>
            <div><b>Have handwritten notes?</b><small>Upload PDFs or images from Goodnotes, Notability or your iPad Files app.</small></div>
            <button className="secondary" onClick={()=>openModal('upload')}>Upload notes</button>
          </div>
        </>}

        {page==='Planner & Calendar'&&<>
          <PageHead title="Planner & calendar" sub="Your events, deadlines, study blocks and quizzes in one place." button="Add event" onAdd={()=>openModal('event')}/>
          <div className="panel">
            <h3 className="section-title">Upcoming events</h3>
            {events.map(ev=><div className="list-line" key={ev.id}>
              <div className="date-pill">{ev.date?new Date(ev.date+'T00:00').getDate():'—'}<small>{ev.date?new Date(ev.date+'T00:00').toLocaleDateString('en',{month:'short'}):'DATE'}</small></div>
              <div className="line-info"><b>{ev.title}</b><small>{ev.time||'Time not set'} · {subject(ev.subject)?.short||'General'}</small></div>
              <button className="icon-btn" onClick={()=>remove(setEvents,ev.id)}><Trash2 size={15}/></button>
            </div>)}
            {!events.length&&<Empty text="Add deadlines, study sessions, meetings and personal events."/>}
          </div>
        </>}

        {page==='Quizzes & Exams'&&<>
          <PageHead title="Quizzes & exams" sub="Track quizzes, CATs, FATs and other assessments." button="Add assessment" onAdd={()=>openModal('quiz')}/>
          <div className="panel">
            {quizzes.map(q=><div className="list-line" key={q.id}>
              <div className="date-pill">{q.date?new Date(q.date+'T00:00').getDate():'—'}<small>{q.date?new Date(q.date+'T00:00').toLocaleDateString('en',{month:'short'}):'DATE'}</small></div>
              <div className="line-info"><b>{q.title}</b><small>{subject(q.subject)?.short||'General'} · {q.type||'Quiz'} · {q.module||'Syllabus not added'}</small></div>
              <button className="icon-btn" onClick={()=>remove(setQuizzes,q.id)}><Trash2 size={15}/></button>
            </div>)}
            {!quizzes.length&&<Empty text="No assessments yet. Add your first quiz or exam."/>}
          </div>
        </>}

        {page==='Marks & Analytics'&&<>
          <PageHead title="Marks & analytics" sub="Record scores and see your academic performance." button="Add marks" onAdd={()=>openModal('mark')}/>
          <div className="panel">
            {marks.map(m=><div className="list-line" key={m.id}>
              <div className="line-info"><b>{subject(m.subject)?.short||'Subject'} · {m.title}</b><small>{m.type||'Assessment'} · {m.date||'No date'}</small></div>
              <strong className="score">{m.score}/{m.outOf}</strong>
              <button className="icon-btn" onClick={()=>remove(setMarks,m.id)}><Trash2 size={15}/></button>
            </div>)}
            {!marks.length&&<Empty text="Add your CAT, FAT, quiz, lab or assignment marks."/>}
          </div>
        </>}

        {page==='Academic Progress'&&<>
          <PageHead title="Academic progress" sub="Track module and syllabus completion for each subject."/>
          <div className="subject-grid">
            {SUBJECTS.map(s=><article className="subject-card" key={s.code} style={{'--subject':s.color}}>
              <div className="subject-top"><span className="subject-dot"/>{s.code}</div>
              <h3>{s.name}</h3>
              <p className="muted">Module progress can be added as your syllabi arrive.</p>
              <div className="progress-track"><i style={{width:'0%',background:s.color}}/></div>
              <small>0 modules marked complete</small>
            </article>)}
          </div>
        </>}

        {page==='Focus Zone'&&<>
          <PageHead title="Focus zone" sub="A quiet space for focused study sessions."/>
          <div className="focus-layout">
            <section className="panel timer-panel">
              <div className="eyebrow">POMODORO TIMER</div>
              <div className="big-timer">{String(Math.floor(focus/60)).padStart(2,'0')}:{String(focus%60).padStart(2,'0')}</div>
              <div className="timer-presets">
                {[25,50].map(n=><button className={focusMode===n?'selected':''} onClick={()=>{setFocusMode(n);setFocus(n*60);setRunning(false)}} key={n}>{n} min</button>)}
              </div>
              <div className="timer-buttons">
                <button className="primary" onClick={()=>setRunning(!running)}>{running?<Pause/>:<Play/>}{running?'Pause':'Start focus'}</button>
                <button className="secondary" onClick={()=>{setRunning(false);setFocus(focusMode*60)}}><RotateCcw size={16}/> Reset</button>
              </div>
            </section>
            <section className="panel">
              <h3>How to use focus time</h3>
              <p className="muted">Choose a session length, start the timer and work on one task. This first version keeps the timer running while the page is open.</p>
              <div className="notice">Browser alarms and notifications when the site is closed need additional permission and service-worker setup.</div>
            </section>
          </div>
        </>}

        {page==='My Clubs'&&<>
          <PageHead title="My clubs" sub="Keep club roles, responsibilities, meetings and projects organised." button="Add club" onAdd={()=>openModal('club')}/>
          <div className="club-grid">
            {clubs.map(c=><article className="panel" key={c.id}>
              <div className="eyebrow">CLUB</div><h3>{c.title}</h3>
              <p className="muted">{c.role||'Role not specified'}</p><p>{c.notes}</p>
              <button className="icon-btn" onClick={()=>remove(setClubs,c.id)}><Trash2 size={15}/></button>
            </article>)}
          </div>
          {!clubs.length&&<Empty text="Add your clubs and track each one's work here."/>}
        </>}

        {page==='Events & Deadlines'&&<>
          <PageHead title="Events & deadlines" sub="Club events, campus activities and important dates." button="Add event" onAdd={()=>openModal('event')}/>
          <div className="panel">
            {events.map(ev=><div className="list-line" key={ev.id}>
              <div className="date-pill">{ev.date?new Date(ev.date+'T00:00').getDate():'—'}<small>{ev.date?new Date(ev.date+'T00:00').toLocaleDateString('en',{month:'short'}):'DATE'}</small></div>
              <div className="line-info"><b>{ev.title}</b><small>{ev.type||'Event'} · {ev.date||'Date not set'}</small></div>
              <button className="icon-btn" onClick={()=>remove(setEvents,ev.id)}><Trash2 size={15}/></button>
            </div>)}
            {!events.length&&<Empty text="No events or deadlines added."/>}
          </div>
        </>}

        {page==='Expense Tracker'&&<>
          <PageHead title="Expense tracker" sub="Keep an eye on everyday college spending." button="Add expense" onAdd={()=>openModal('expense')}/>
          <div className="panel">
            <div className="expense-total"><span>Total recorded</span><b>₹{expenses.reduce((a,e)=>a+Number(e.amount||0),0).toLocaleString('en-IN')}</b></div>
            {expenses.map(e=><div className="list-line" key={e.id}>
              <div className="line-info"><b>{e.title}</b><small>{e.category||'Other'} · {e.date||'No date'}</small></div>
              <strong className="score">₹{e.amount}</strong>
              <button className="icon-btn" onClick={()=>remove(setExpenses,e.id)}><Trash2 size={15}/></button>
            </div>)}
            {!expenses.length&&<Empty text="Add expenses to start tracking your spending."/>}
          </div>
        </>}

        {page==='Settings'&&<>
          <PageHead title="Settings" sub="Personalise your Semester Space."/>
          <section className="panel settings-row">
            <div><b>Appearance</b><small>Switch between warm light mode and blue-toned dark mode.</small></div>
            <button className="secondary" onClick={()=>setDark(!dark)}>{dark?<Sun size={16}/>:<Moon size={16}/>} {dark?'Light mode':'Dark mode'}</button>
          </section>
          <section className="panel settings-row">
            <div><b>Export your data</b><small>Download tasks, notes, marks and other records as JSON.</small></div>
            <button className="secondary" onClick={()=>{
              const data={tasks,events,quizzes,marks,notes,files:files.map(({data,...f})=>f),clubs,expenses};
              const a=document.createElement('a');
              a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
              a.download='semester-space-backup.json';
              a.click();
              URL.revokeObjectURL(a.href);
            }}><Download size={16}/> Export backup</button>
          </section>
          <div className="notice">This starter version stores data locally in your browser. Export backups regularly. Cloud sync and cross-device file storage require a backend connection.</div>
        </>}
      </div>
    </main>

    {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal('')}}>
      <div className="modal">
        <div className="modal-head">
          <h2>{({task:'Add a task',upload:'Upload files',note:'Create a note',event:'Add an event',quiz:'Add an assessment',mark:'Add marks',club:'Add a club',expense:'Add an expense'})[modal]}</h2>
          <button className="icon-btn" onClick={()=>setModal('')}><X/></button>
        </div>

        {modal==='task'&&<>
          <Field label="Task name" value={form.title||''} onChange={v=>setForm({...form,title:v})} placeholder="What needs to get done?"/>
          <Field label="Date (optional)" type="date" value={form.date||''} onChange={v=>setForm({...form,date:v})}/>
          <SelectField label="Subject (optional)" value={form.subject||''} onChange={v=>setForm({...form,subject:v})}/>
          <SelectPlain label="Priority" value={form.priority||'Medium'} onChange={v=>setForm({...form,priority:v})} options={['Low','Medium','High']}/>
          <button className="primary full" onClick={saveTask}>Save task</button>
        </>}

        {modal==='upload'&&<>
          <SelectField label="Subject / folder" value={form.subject||''} onChange={v=>setForm({...form,subject:v})}/>
          <Field label="Module or section (optional)" value={form.module||''} onChange={v=>setForm({...form,module:v})} placeholder="e.g. Module 1 · Lecture 02"/>
          <label className="upload-drop">
            <Upload size={24}/><b>Choose files to upload</b><small>PDF, PPT, DOC, images and more</small>
            <input type="file" multiple onChange={addFiles}/>
          </label>
        </>}

        {modal==='note'&&<>
          <Field label="Title" value={form.title||''} onChange={v=>setForm({...form,title:v})}/>
          <SelectField label="Subject" value={form.subject||''} onChange={v=>setForm({...form,subject:v})}/>
          <label className="field">
            <span>Note</span>
            <textarea rows="5" value={form.body||''} onChange={e=>setForm({...form,body:e.target.value})} placeholder="Write something down..."/>
          </label>
          <button className="primary full" onClick={()=>saveGeneric('note')}>Save note</button>
        </>}

        {modal==='event'&&<>
          <Field label="Event / deadline" value={form.title||''} onChange={v=>setForm({...form,title:v})}/>
          <Field label="Date" type="date" value={form.date||''} onChange={v=>setForm({...form,date:v})}/>
          <Field label="Time (optional)" type="time" value={form.time||''} onChange={v=>setForm({...form,time:v})}/>
          <SelectField label="Related subject (optional)" value={form.subject||''} onChange={v=>setForm({...form,subject:v})}/>
          <button className="primary full" onClick={()=>saveGeneric('event')}>Save event</button>
        </>}

        {modal==='quiz'&&<>
          <Field label="Assessment name" value={form.title||''} onChange={v=>setForm({...form,title:v})}/>
          <SelectField label="Subject" value={form.subject||''} onChange={v=>setForm({...form,subject:v})}/>
          <Field label="Date" type="date" value={form.date||''} onChange={v=>setForm({...form,date:v})}/>
          <SelectPlain label="Type" value={form.type||'Quiz'} onChange={v=>setForm({...form,type:v})} options={['Quiz','CAT 1','CAT 2','FAT','Lab evaluation','Assignment','Other']}/>
          <Field label="Module / syllabus (optional)" value={form.module||''} onChange={v=>setForm({...form,module:v})}/>
          <button className="primary full" onClick={()=>saveGeneric('quiz')}>Save assessment</button>
        </>}

        {modal==='mark'&&<>
          <Field label="Assessment" value={form.title||''} onChange={v=>setForm({...form,title:v})}/>
          <SelectField label="Subject" value={form.subject||''} onChange={v=>setForm({...form,subject:v})}/>
          <Field label="Score" type="number" value={form.score||''} onChange={v=>setForm({...form,score:v})}/>
          <Field label="Out of" type="number" value={form.outOf||''} onChange={v=>setForm({...form,outOf:v})}/>
          <Field label="Date" type="date" value={form.date||''} onChange={v=>setForm({...form,date:v})}/>
          <button className="primary full" onClick={()=>saveGeneric('mark')}>Save marks</button>
        </>}

        {modal==='club'&&<>
          <Field label="Club name" value={form.title||''} onChange={v=>setForm({...form,title:v})}/>
          <Field label="Your role" value={form.role||''} onChange={v=>setForm({...form,role:v})}/>
          <label className="field">
            <span>Notes / responsibilities</span>
            <textarea rows="4" value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/>
          </label>
          <button className="primary full" onClick={()=>saveGeneric('club')}>Save club</button>
        </>}

        {modal==='expense'&&<>
          <Field label="Expense" value={form.title||''} onChange={v=>setForm({...form,title:v})}/>
          <Field label="Amount (₹)" type="number" value={form.amount||''} onChange={v=>setForm({...form,amount:v})}/>
          <SelectPlain label="Category" value={form.category||'Food'} onChange={v=>setForm({...form,category:v})} options={['Food','Transport','College','Shopping','Other']}/>
          <Field label="Date" type="date" value={form.date||today} onChange={v=>setForm({...form,date:v})}/>
          <button className="primary full" onClick={()=>saveGeneric('expense')}>Save expense</button>
        </>}
      </div>
    </div>}
  </div>;
}

function Stat({label,value,icon,detail}) {
  return <div className="stat-card"><div className="stat-icon">{icon}</div><div><small>{label}</small><strong>{value}</strong><span>{detail}</span></div></div>;
}

function PanelHead({title,action,onClick}) {
  return <div className="panel-head"><h3>{title}</h3>{action&&<button className="text-action" onClick={onClick}>{action}<ChevronRight size={14}/></button>}</div>;
}

function PageHead({title,sub,button,onAdd}) {
  return <div className="page-head"><div><div className="eyebrow">SEMESTER 2 · 2026/27</div><h1>{title}</h1><p>{sub}</p></div>{button&&<button className="primary" onClick={onAdd}><Plus size={16}/>{button}</button>}</div>;
}

function TaskRow({task,subject,onToggle,onDelete}) {
  const s=subject(task.subject);
  return <div className={`task-row ${task.done?'is-done':''}`}>
    <button className="check" onClick={onToggle}>{task.done&&<Check size={14}/>}</button>
    <div className="task-copy"><b>{task.title}</b><small>{s?.short||'General'}{task.date?` · ${task.date}`:''}</small></div>
    <span className={`priority ${task.priority?.toLowerCase()}`}>{task.priority}</span>
    {onDelete&&<button className="icon-btn" onClick={onDelete}><Trash2 size={15}/></button>}
  </div>;
}

function Empty({text}) {
  return <div className="empty"><div>✦</div><p>{text}</p></div>;
}

function Field({label,value,onChange,type='text',placeholder}) {
  return <label className="field"><span>{label}</span><input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>;
}

function SelectField({label,value,onChange}) {
  return <label className="field"><span>{label}</span><select value={value} onChange={e=>onChange(e.target.value)}><option value="">General / none</option>{SUBJECTS.map(s=><option value={s.code} key={s.code}>{s.short} — {s.code}</option>)}</select></label>;
}

function SelectPlain({label,value,onChange,options}) {
  return <label className="field"><span>{label}</span><select value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o}>{o}</option>)}</select></label>;
}

createRoot(document.getElementById('root')).render(<App/>);
