import React, { useEffect, useMemo, useRef, useState } from 'react';

type Student = { name:string; email?:string; gender?:string; pronouns?:string };

function parseCSV(text:string): Student[] {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (!lines.length) return [];
  const headers = lines[0].split(',').map(h=>h.trim().toLowerCase());
  const out: Student[] = [];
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
    const name = obj['name'] || obj['student'] || obj['full name'] || '';
    if (!name) continue;
    const email = obj['email'] || obj['parent email'] || obj['to'] || '';
    const pronouns = obj['pronouns'] || obj['gender'] || '';
    out.push({ name, email, pronouns });
  }
  return out;
}

async function fetchContacts(): Promise<Student[]> {
  try {
    const env = await fetch('/api/public-env').then(r=>r.json()).catch(()=>({}));
    const url = env.NEXT_PUBLIC_CONTACTS_CSV_URL || process.env.NEXT_PUBLIC_CONTACTS_CSV_URL;
    if (!url) return [];
    const text = await fetch(url).then(r=>r.text());
    return parseCSV(text);
  } catch { return []; }
}

type Props = {
  value: string;
  onChange: (v:string)=>void;
  onPronouns?: (p:string)=>void;
  required?: boolean;
};

export default function StudentPicker({ value, onChange, onPronouns, required }:Props){
  const [all, setAll] = useState<Student[]>([]);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(()=>{
    fetchContacts().then(setAll);
  }, []);

  useEffect(()=>{
    const onDoc = (e:MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const list = useMemo(()=>{
    const term = q.trim().toLowerCase();
    if (!term) return all;
    return all.filter(s =>
      s.name.toLowerCase().includes(term) ||
      (s.email||'').toLowerCase().includes(term)
    );
  }, [all, q]);

  return (
    <div className="relative min-w-0" ref={ref} style={{position:'relative'}}>
      <input
        value={value}
        placeholder="Search name or email..."
        onFocus={()=>{ setOpen(true); setQ(value); }}
        onChange={(e)=>{ onChange(e.target.value); setQ(e.target.value); setOpen(true); }}
        className="input"
        required={required}
      />
      {open && (
        <div className="overlay">
          {list.map((s, idx)=> (
            <div key={idx} className="item" onClick={()=>{
              onChange(s.name);
              if (onPronouns) onPronouns(s.pronouns||'');
              setOpen(false);
            }}>
              <div className="text-base">{s.name}</div>
              <div className="text-sm text-muted">{s.email || '—'}</div>
            </div>
          ))}
          {!list.length && <div className="item text-muted">No matches</div>}
        </div>
      )}
    </div>
  );
}
