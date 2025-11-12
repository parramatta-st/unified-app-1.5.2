import React, { useEffect, useMemo, useRef, useState } from 'react';
import Header from '../../components/Header';
import StudentPicker from '../../components/StudentPicker';

type Item = {
  id:number; subject:string; topic:string; year:string;
  type?:string; name?:string; item_type?:string;
  path?:string; page_count?:number; file_bytes?:number; active?:number;
};
type Group = { year:string; subject:string; topic:string; items: Item[] };

function groupCatalog(catalog:Item[]): Group[] {
  const map = new Map<string, Group>();
  for (const it of catalog){
    const year = it.year;
    const subject = it.subject;
    const topic = it.topic;
    const k = `${year}|${subject}|${topic}`;
    if (!map.has(k)) map.set(k, { year, subject, topic, items: [] });
    map.get(k)!.items.push(it);
  }
  return Array.from(map.values());
}

type Stage = 'year'|'subject'|'topic'|'items';

export default function PrintPage(){
  const [status, setStatus] = useState('Checking…');
  const [qty, setQty] = useState(1);
  const [student, setStudent] = useState('');
  const [catalog, setCatalog] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const [stage, setStage] = useState<Stage>('year');
  const [selYear, setSelYear] = useState('');
  const [selSubject, setSelSubject] = useState('');
  const [selTopic, setSelTopic] = useState('');

  const topRef = useRef<HTMLDivElement>(null);
  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth' });

  async function refresh(){
    setMsg('');
    try{
      const h = await fetch('/api/print-proxy?action=health').then(r=>r.json());
      if(!h?.ok) throw new Error('Not connected');
      setStatus(`Connected · ${h.printer || 'Printer'}`);
      const c = await fetch('/api/print-proxy?action=catalog').then(r=>r.json());
      setCatalog(c?.items||[]);
    }catch(e:any){
      setStatus('Not Connected');
    }
  }
  useEffect(()=>{ refresh(); }, []);

  const groups = useMemo(()=>groupCatalog(catalog), [catalog]);
  const years = useMemo(()=>Array.from(new Set(groups.map(g=>g.year))), [groups]);
  const subjects = useMemo(()=>Array.from(new Set(groups.filter(g=>g.year===selYear).map(g=>g.subject))), [groups, selYear]);
  const topics = useMemo(
    ()=>Array.from(new Set(groups.filter(g=>g.year===selYear && g.subject===selSubject).map(g=>g.topic))),
    [groups, selYear, selSubject]
  );

  const currentItems = useMemo(()=>{
    const g = groups.find(x=>x.year===selYear && x.subject===selSubject && x.topic===selTopic);
    return g?.items || [];
  }, [groups, selYear, selSubject, selTopic]);

  function clearAll(){
    setSelYear('');
    setSelSubject('');
    setSelTopic('');
    setStage('year');
    setQty(1);
    setMsg('');
    scrollTop();
  }

  function handleYearSelect(year:string){
    setSelYear(year);
    setSelSubject('');
    setSelTopic('');
    setStage('subject');
  }

  function handleSubjectSelect(subject:string){
    setSelSubject(subject);
    setSelTopic('');
    setStage('topic');
  }

  function handleTopicSelect(topic:string){
    setSelTopic(topic);
    setStage('items');
  }

  async function printItem(id:number){
    if(!student){ setMsg('Enter student first.'); return; }
    setBusy(true); setMsg('');
    try{
      const body = { material_id: id, qty, meta: { student } };
      const r = await fetch('/api/print-proxy?action=print', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
      const j = await r.json();
      if(!j?.ok) throw new Error(j?.error || 'Print failed');
      setMsg('Sent to printer.');
    }catch(e:any){
      setMsg(e?.message || 'Print failed');
    }finally{ setBusy(false); }
  }

  async function printTopic(){
    if(!student){ setMsg('Enter student first.'); return; }
    setBusy(true); setMsg('');
    try{
      const body = { year: selYear, subject: selSubject, topic: selTopic, qty, meta: { student } };
      const r = await fetch('/api/print-proxy?action=print-topic', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
      if(r.status===404){
        const items = currentItems.filter(i=>['Lesson','Revision','Homework'].includes(i.type||i.item_type||''));
        for(const it of items){ await printItem(it.id); }
        setBusy(false);
        return;
      }
      const j = await r.json();
      if(!j?.ok) throw new Error(j?.error || 'Print failed');
      setMsg('Topic sent to printer.');
    }catch(e:any){
      setMsg(e?.message || 'Print failed');
    }finally{ setBusy(false); }
  }

  return (
    <div>
      <div ref={topRef} />
      <Header showConnectionPill connectionText={status} />
      <main className="container">
        <section className="panel">
          <div className="flex flex-wrap items-end gap-3">
            <div className="pill">{status}</div>
            <div>
              <div className="text-sm text-muted">Quantity</div>
              <input type="number" min={1} max={50} value={qty} onChange={e=>setQty(parseInt(e.target.value||'1',10))} className="input" style={{width:'5.5rem'}} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm text-muted">Student (required)</div>
              <StudentPicker value={student} onChange={setStudent} required />
            </div>
            <button onClick={refresh} className="btn">Refresh</button>
            <button onClick={clearAll} className="btn">Clear</button>
            <button onClick={scrollTop} className="btn">Return to top</button>
            {msg && <div className="text-sm text-muted">{msg}</div>}
          </div>
        </section>

        {stage === 'year' && (
          <section className="mt-4">
            <h2 className="text-2xl font-semibold mb-3">Select a Year</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {years.map(y => (
                <button
                  key={y}
                  className={`tile ${selYear===y?'selected':''}`}
                  onClick={()=>handleYearSelect(y)}
                >
                  <div className="text-xl font-semibold">{y}</div>
                </button>
              ))}
            </div>
          </section>
        )}
        {stage === 'subject' && (
          <section className="mt-4">
            <h2 className="text-2xl font-semibold mb-3">Select a Subject</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subjects.map(s => (
                <button
                  key={s}
                  className={`tile ${selSubject===s?'selected':''}`}
                  onClick={()=>handleSubjectSelect(s)}
                >
                  <div className="text-xl font-semibold">{s}</div>
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <button className="btn" onClick={()=>setStage('year')}>Back</button>
              <button className="btn" onClick={clearAll}>Clear</button>
            </div>
          </section>
        )}
        {stage === 'topic' && (
          <section className="mt-4">
            <h2 className="text-2xl font-semibold mb-3">Select a Topic</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {topics.map(t => (
                <button
                  key={t}
                  className={`tile ${selTopic===t?'selected':''}`}
                  onClick={()=>handleTopicSelect(t)}
                >
                  <div className="text-xl font-semibold">{t}</div>
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <button className="btn" onClick={()=>setStage('subject')}>Back</button>
              <button className="btn" onClick={clearAll}>Clear</button>
            </div>
          </section>
        )}
        {stage === 'items' && (
          <section className="panel mt-4">
            <div className="flex items-center justify-between border-b p-3" style={{borderColor:'var(--border)'}}>
              <h2 className="font-semibold">{selSubject} • {selTopic} • {selYear}</h2>
              <button disabled={busy || !student} onClick={printTopic} className="btn-primary">Print Topic (L+R+H)</button>
            </div>
            <div className="table-head">
              <div>Type</div>
              <div>Name</div>
              <div className="text-right">Action</div>
            </div>
            {(currentItems||[]).map(it => (
              <div key={it.id} className="row">
                <div>{it.type || it.item_type || 'Lesson'}</div>
                <div>{it.name || (it.type||'')}</div>
                <div className="text-right">
                  <button disabled={busy || !student} onClick={()=>printItem(it.id)} className="btn-primary">Print</button>
                </div>
              </div>
            ))}
            <div className="p-3 flex gap-2 border-t" style={{borderColor:'var(--border)'}}>
              <button className="btn" onClick={()=>setStage('topic')}>Back</button>
              <button className="btn" onClick={clearAll}>Clear</button>
            </div>
          </section>
        )}

        <footer className="footer mt-6">© Success Tutoring Parramatta · Theme: dark/orange</footer>
      </main>
    </div>
  );
}
