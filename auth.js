import React, { useEffect, useMemo, useState } from 'react';
import { PILLARS, groupChecklist, pillarScore, totalScore, dealLabel } from './lib/faint.js';

const api = import.meta.env.VITE_API_URL;

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${api}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await request(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(form) });
      localStorage.setItem('token', data.token);
      onAuth(data.user);
    } catch (e) { setError(e.message); }
  }
  return <div className="authWrap card"><h2>{mode === 'login' ? 'Login' : 'Create account'}</h2><p className="muted">Personal-first now, team-ready later.</p><form onSubmit={submit} className="grid">
    {mode === 'signup' && <input className="input" placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />}
    <input className="input" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} />
    <input className="input" type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} />
    {error && <div style={{color:'#b91c1c'}}>{error}</div>}
    <button className="btn primary">{mode === 'login' ? 'Login' : 'Sign up'}</button>
  </form><button className="btn" onClick={()=>setMode(mode==='login'?'signup':'login')} style={{marginTop:12}}>{mode === 'login' ? 'Need an account?' : 'Already have an account?'}</button></div>;
}

function App() {
  const [user, setUser] = useState(null);
  const [prospects, setProspects] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [pillar, setPillar] = useState('FUNDS');
  const [coach, setCoach] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { if (localStorage.getItem('token')) loadProspects(); }, []);

  async function loadProspects() {
    try {
      const items = await request('/prospects');
      setProspects(items);
      if (items[0]) loadDetail(items[0].id);
    } catch (e) { setError(e.message); }
  }

  async function loadDetail(id) {
    const data = await request(`/prospects/${id}`);
    setSelectedId(id);
    setDetail(data);
    setCoach(null);
  }

  async function createProspect() {
    const p = await request('/prospects', { method: 'POST', body: JSON.stringify({ business_name: 'New Prospect', contact_name: '' }) });
    await loadProspects();
    await loadDetail(p.id);
  }

  async function saveField(field, value) {
    const updated = await request(`/prospects/${selectedId}`, { method: 'PUT', body: JSON.stringify({ [field]: value }) });
    setDetail({ ...detail, ...updated });
    setProspects(prospects.map(p => p.id === updated.id ? { ...p, ...updated } : p));
  }

  async function updateItem(item, patch) {
    const updated = await request(`/checklist/${item.id}`, { method: 'PUT', body: JSON.stringify(patch) });
    const checklist = detail.checklist.map(i => i.id === item.id ? updated : i);
    setDetail({ ...detail, checklist });
  }

  async function getCoach() {
    try { setCoach(await request(`/ai/coach/${selectedId}`)); } catch (e) { setCoach({ error: e.message }); }
  }

  if (!localStorage.getItem('token') && !user) return <AuthScreen onAuth={(u)=>{ setUser(u); loadProspects(); }} />;
  const grouped = detail ? groupChecklist(detail.checklist) : null;
  const total = grouped ? totalScore(grouped) : 0;

  return <div className="container">
    <div className="topbar">
      <div>
        <h1 style={{margin:'0 0 6px'}}>FAINT Sales OS</h1>
        <div className="muted">Browser-based, saved online, ready for you first and a team later.</div>
      </div>
      <div className="row">
        <button className="btn primary" onClick={createProspect}>New Prospect</button>
        <button className="btn" onClick={()=>{ localStorage.removeItem('token'); location.reload(); }}>Log out</button>
      </div>
    </div>
    {error && <div className="card" style={{color:'#b91c1c', marginBottom:16}}>{error}</div>}
    <div className="row">
      <div className="card metric"><div className="muted small">Total Opportunities</div><div style={{fontSize:32,fontWeight:700}}>{prospects.length}</div></div>
      <div className="card metric"><div className="muted small">Hot Deals</div><div style={{fontSize:32,fontWeight:700}}>{prospects.filter(p=>p.total_score>=35).length}</div></div>
      <div className="card metric"><div className="muted small">Qualified</div><div style={{fontSize:32,fontWeight:700}}>{prospects.filter(p=>p.total_score>=28 && p.total_score<35).length}</div></div>
    </div>
    <div className="grid grid-2" style={{marginTop:16}}>
      <div className="card">
        <h3 style={{marginTop:0}}>Pipeline</h3>
        <div className="grid">
          {prospects.map(p => <button key={p.id} className="prospectBtn" onClick={()=>loadDetail(p.id)}>
            <div style={{display:'flex',justifyContent:'space-between',gap:12,alignItems:'center'}}>
              <div>
                <div style={{fontWeight:700}}>{p.business_name}</div>
                <div className="muted small">{p.contact_name || 'No contact'} · {p.stage}</div>
              </div>
              <div className="badge">{p.total_score || 0}/40</div>
            </div>
          </button>)}
        </div>
      </div>
      <div>
        {!detail ? <div className="card">Select a prospect.</div> : <>
          <div className="card">
            <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
              <div>
                <div className="badge">{dealLabel(total)}</div>
                <h2 style={{margin:'10px 0 6px'}}>{detail.business_name}</h2>
                <div className="muted">{detail.contact_name || 'No contact'} · {detail.industry || 'No industry'} · {detail.location || 'No location'}</div>
              </div>
              <div style={{minWidth:220}}>
                <div className="row" style={{justifyContent:'space-between'}}><span className="small muted">FAINT score</span><strong>{total}/40</strong></div>
                <div className="progress"><div style={{width:`${(total/40)*100}%`}} /></div>
              </div>
            </div>
            <div className="grid grid-3" style={{marginTop:12}}>
              <input className="input" value={detail.business_name || ''} onChange={e=>setDetail({...detail,business_name:e.target.value})} onBlur={e=>saveField('business_name', e.target.value)} placeholder="Business name" />
              <input className="input" value={detail.contact_name || ''} onChange={e=>setDetail({...detail,contact_name:e.target.value})} onBlur={e=>saveField('contact_name', e.target.value)} placeholder="Contact" />
              <input className="input" value={detail.industry || ''} onChange={e=>setDetail({...detail,industry:e.target.value})} onBlur={e=>saveField('industry', e.target.value)} placeholder="Industry" />
            </div>
            <textarea className="textarea" style={{marginTop:12}} value={detail.summary || ''} onChange={e=>setDetail({...detail,summary:e.target.value})} onBlur={e=>saveField('summary', e.target.value)} placeholder="Situation summary" />
          </div>
          <div className="card" style={{marginTop:16}}>
            <div className="pillTabs">{PILLARS.map(p=><button key={p} className={pillar===p?'active':''} onClick={()=>setPillar(p)}>{p}</button>)}</div>
            {grouped && grouped[pillar] && <>
              <div className="badge">{pillarScore(grouped[pillar])}/8</div>
              <h3>Primary</h3>
              {grouped[pillar].primary.map(item => <ChecklistItem key={item.id} item={item} onUpdate={updateItem} />)}
              <h3 style={{marginTop:16}}>Secondary</h3>
              {grouped[pillar].secondary.map(item => <ChecklistItem key={item.id} item={item} onUpdate={updateItem} />)}
            </>}
          </div>
          <div className="card" style={{marginTop:16}}>
            <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}><h3 style={{margin:0}}>AI Coach</h3><button className="btn primary" onClick={getCoach}>Run Personal Sales Expert</button></div>
            {!coach ? <p className="muted">Generate deal coaching based on the current FAINT profile.</p> : coach.error ? <div style={{color:'#b91c1c'}}>{coach.error}</div> : <div className="grid">
              <CoachBlock title="Situation Summary" text={coach.situationSummary} />
              <CoachBlock title="Key Blockers" text={coach.keyBlockers} />
              <CoachBlock title="Recommended Next Steps" text={coach.recommendedNextSteps} />
              <CoachBlock title="Sales Strategy Guidance" text={coach.salesStrategyGuidance} />
              <CoachBlock title="Close Pathway" text={coach.closePathway} />
              <CoachBlock title="Critical Information Missing" text={coach.criticalInformationMissing} />
            </div>}
          </div>
        </>}
      </div>
    </div>
  </div>;
}

function ChecklistItem({ item, onUpdate }) {
  return <div className="listItem">
    <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
      <label style={{display:'flex',gap:10,alignItems:'start',flex:1}}>
        <input type="checkbox" checked={item.checked} onChange={e=>onUpdate(item,{ checked:e.target.checked })} style={{marginTop:4}} />
        <span>{item.item_text}</span>
      </label>
      <button className={`btn ${item.red_flag ? 'danger' : ''}`} onClick={()=>onUpdate(item,{ red_flag: !item.red_flag })}>{item.red_flag ? 'Flagged' : 'Flag'}</button>
    </div>
    <textarea className="textarea" style={{marginTop:10}} value={item.note || ''} onChange={e=>onUpdate(item,{ note:e.target.value })} placeholder="Notes, gaps, objections, or what to ask next" />
  </div>;
}

function CoachBlock({ title, text }) {
  return <div className="card" style={{padding:14}}><div style={{fontWeight:700, marginBottom:6}}>{title}</div><div className="muted">{text}</div></div>;
}

export default App;
