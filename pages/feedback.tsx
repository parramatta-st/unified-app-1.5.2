import React, { useEffect, useMemo, useRef, useState } from 'react';
import Header from '../components/Header';
import StudentPicker from '../components/StudentPicker';
import StickyBar from '../components/StickyBar';
import { applyTokens } from '../lib/tokens';

type CurriculumRow = { year:string; subject:string; strand?:string; lesson?:string; topic?:string; template?:string };

function parseCSV(text:string): CurriculumRow[] {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (!lines.length) return [];
  const headers = lines[0].split(',').map(h=>h.trim().toLowerCase());
  const out: CurriculumRow[] = [];
  for (let i=1;i<lines.length;i++){
    const row = [];
    let cur = '', inQ=false;
    const line = lines[i];
    for (let c of line){
      if (c === '"'){ inQ = !inQ; continue; }
      if (c === ',' && !inQ){ row.push(cur); cur=''; }
      else { cur += c; }
    }
    row.push(cur);
    const obj:any = {};
    headers.forEach((h,idx)=> obj[h] = (row[idx]||'').trim());
    out.push({
      year: obj['year'] || '',
      subject: obj['subject'] || '',
      strand: obj['strand'] || '',
      lesson: obj['lesson'] || '',
      topic: obj['topic'] || '',
      template: obj['template'] || ''
    });
  }
  return out;
}

async function fetchEnv(){
  try { return await fetch('/api/public-env').then(r=>r.json()); } catch { return {}; }
}

export default function FeedbackPage(){
  const topRef = useRef<HTMLDivElement>(null);
  const [student, setStudent] = useState('');
  const [pronouns, setPronouns] = useState('');
  const [year, setYear] = useState('');
  const [subject, setSubject] = useState('');
  const [strand, setStrand] = useState('');
  const [lesson, setLesson] = useState('');
  const [topic, setTopic] = useState('');
  const [template, setTemplate] = useState('');
  const [curr, setCurr] = useState<CurriculumRow[]>([]);
  const [env, setEnv] = useState<any>({});

  useEffect(()=>{ fetchEnv().then(setEnv); }, []);
  useEffect(()=>{
    if (!env?.NEXT_PUBLIC_CURRICULUM_CSV_URL) return;
    fetch(env.NEXT_PUBLIC_CURRICULUM_CSV_URL).then(r=>r.text()).then(t=>setCurr(parseCSV(t)));
  }, [env]);

  const years = useMemo(()=> Array.from(new Set(curr.map(r=>r.year))).filter(Boolean), [curr]);
  const subjects = useMemo(()=> Array.from(new Set(curr.filter(r=>r.year===year).map(r=>r.subject))).filter(Boolean), [curr, year]);
  const strands = useMemo(()=> Array.from(new Set(curr.filter(r=>r.year===year && r.subject===subject).map(r=>r.strand))).filter(Boolean), [curr, year, subject]);
  const lessons = useMemo(()=> Array.from(new Set(curr.filter(r=>r.year===year && r.subject===subject && r.strand===strand).map(r=>r.lesson))).filter(Boolean), [curr, year, subject, strand]);
  const current = useMemo(()=> curr.find(r=>r.year===year && r.subject===subject && r.strand===strand && r.lesson===lesson) , [curr, year, subject, strand, lesson]);

  useEffect(()=>{
    if (current){
      setTopic(current.topic || '');
      setTemplate(current.template || '');
    } else {
      setTopic('');
      setTemplate('');
    }
  }, [current?.topic, current?.template]);

  const campus = env?.NEXT_PUBLIC_CAMPUS_NAME || 'Success Tutoring';
  const phone = env?.NEXT_PUBLIC_CONTACT_PHONE || '';

  const subjectLine = useMemo(()=>{
    const parts = [student || 'Student', '—', subject || 'Subject', topic ? `• ${topic}` : ''];
    return parts.filter(Boolean).join(' ');
  }, [student, subject, topic]);

  const preview = useMemo(()=>{
    const base = template || 'Hi Parent,\n\n{name} {is_are} excelling in {topic}! {They} can ...\n\nKind regards,\n{campus}';
    return applyTokens(base, {
      name: student,
      topic,
      tutor: (typeof window !== 'undefined' ? localStorage.getItem('st_tutor') || '' : ''),
      year,
      subject,
      lesson,
      campus,
      phone,
      pronouns,
    });
  }, [template, student, topic, year, subject, lesson, campus, phone, pronouns]);

  function clearAll(){
    setStudent(''); setPronouns('');
    setYear(''); setSubject(''); setStrand(''); setLesson(''); setTopic(''); setTemplate('');
    topRef.current?.scrollIntoView({ behavior:'smooth' });
  }

  async function send(){
    // We send the rendered text & subject. Recipient email is taken from student CSV on your end;
    // here we just rely on staff to pick the correct address in the email client, or the backend
    // can look it up by name if you extend the API.
    const to = ''; // Intentionally left blank unless your UI provides an email field.
    const res = await fetch('/api/send-feedback', {
      method:'POST',
      headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify({ to, subject: subjectLine, text: preview })
    });
    if (!res.ok){
      alert('Failed to send.'); return;
    }
    alert('Sent!');
  }

  return (
    <div>
      <div ref={topRef} />
      <Header />
      <main className="container">
        <section className="panel">
          <h2 className="text-2xl font-semibold">Feedback Flow</h2>

          <div className="mt-3">
            <label className="text-sm text-muted">Student</label>
            <StudentPicker value={student} onChange={setStudent} onPronouns={setPronouns} required />
          </div>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-sm text-muted">Year</label>
              <select className="input" value={year} onChange={e=>setYear(e.target.value)}>
                <option value="">Select year...</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-muted">Subject</label>
              <select className="input" value={subject} onChange={e=>setSubject(e.target.value)}>
                <option value="">Select subject...</option>
                {subjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-muted">Strand</label>
              <select className="input" value={strand} onChange={e=>setStrand(e.target.value)}>
                <option value="">Select strand...</option>
                {strands.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-sm text-muted">Lesson</label>
              <select className="input" value={lesson} onChange={e=>setLesson(e.target.value)}>
                <option value="">Select lesson...</option>
                {lessons.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-muted">Topic</label>
              <input className="input" value={topic} readOnly placeholder="Will load from curriculum" />
            </div>
          </div>

          <div className="mt-3">
            <label className="text-sm text-muted">Template</label>
            <textarea className="input" style={{minHeight:'10rem'}} value={template} onChange={e=>setTemplate(e.target.value)} placeholder="Template will load..." />
          </div>
        </section>

        <section className="panel mt-4">
          <h3 className="text-lg font-semibold">Email Preview</h3>
          <div className="mt-2">
            <div className="text-sm text-muted">Subject</div>
            <div className="input" style={{background:'#0d0d0d'}}>{subjectLine}</div>
          </div>
          <div className="mt-2">
            <div className="text-sm text-muted">Body</div>
            <pre className="input" style={{whiteSpace:'pre-wrap', background:'#0d0d0d'}}>{preview}</pre>
          </div>
        </section>

        <StickyBar
          onSend={send}
          sendDisabled={!student || !subjectLine || !preview}
          onClear={clearAll}
          onTop={() => topRef.current?.scrollIntoView({ behavior:'smooth' })}
        />

        <footer className="footer mt-6">© Success Tutoring Parramatta · Theme: dark/orange</footer>
      </main>
    </div>
  );
}
