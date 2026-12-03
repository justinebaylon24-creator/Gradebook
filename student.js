/* Student portal pages */
const SCALE=[['1.0','96.5 – 100'],['1.25','93.5 – 96.4'],['1.5','90.5 – 93.4'],['1.75','87.5 – 90.4'],['2.0','84.5 – 87.4'],['2.25','81.5 – 84.4'],['2.5','78.5 – 81.4'],['2.75','75.5 – 78.4'],['3.0','74.5 – 75.4'],['5.0','Below 74.5']];
const gwaSub=G=>G.g==null?'No grades posted yet':(G.fin?'Final':'So far')+' · '+G.done+' of '+G.total+' subjects';
V.student={
 dash(){const n=S.notes.filter(x=>x.to.includes(me.id)),subs=subsOf(me.course),
  av=subs.map(c=>avg(PER.map(p=>vis(me.id,c,NOW,p)))),G=gwa(me.id,me.course),ok=av.filter(x=>x!=null).length;
  return `<section class="hero"><div><small>${NOW}</small><h1>Hello, ${esc(me.name.split(' ')[0])}</h1><p>Here is where your grades stand this term.</p>
  <div class="chips"><span>ID ${me.id}</span><span>${esc(CRS[me.course])}</span><span>1st year, Section ${esc(secOf(me))}</span></div></div>
  <div class="gwa"><small>Semester Grade (GWA)</small><b>${G.g==null?'–':fmt(G.g)}</b><span>${gwaSub(G)}</span></div></section>
  <div class="stats"><div class="st"><b>${subs.length}</b><span>Subjects</span></div><div class="st"><b>${ok}</b><span>Graded</span></div><div class="st"><b>${subs.length-ok}</b><span>Waiting for grades</span></div><div class="st"><b>${n.length}</b><span>Notices</span></div></div>
  <h2>Your subjects</h2><div class="grid sg">${subs.map((c,k)=>{const a=av[k];return `<div class="sc ${a==null?'pend':eq(a)>3?'low':''}"><div class="sc-top">${gcell(a)}<div><b>${SUB[c][0]}</b><small>${SUB[c][3]} · ${UN(c)} unit${UN(c)>1?'s':''}, ${esc(tn(SUB[c][1]))}</small></div></div>
  <div class="bar"><i style="width:${a||0}%"></i></div><div class="sc-foot">${cbadge(me.id,c)}<span>${PER.map(p=>p+' '+(vis(me.id,c,NOW,p)!=null?vis(me.id,c,NOW,p)+'%':'–')).join(' · ')}</span></div></div>`}).join('')}</div>
  <h2 style="margin-top:26px">Notices from teachers</h2>
  ${n.length?n.slice(0,3).map(noteHtml).join('')+`<button class="link" onclick="go('msgs')">See all requirements</button>`:'<p class="sub">No notices. You are all caught up.</p>'}`},
 grades(){const subs=subsOf(me.course),G=gwa(me.id,me.course),tu=subs.reduce((a,c)=>a+UN(c),0);
  const rows=subs.map(c=>{const v=PER.map(p=>vis(me.id,c,NOW,p));return `<tr><td><span class="code">${SUB[c][3]}</span></td><td><b>${SUB[c][0]}</b><br><small>${esc(tn(SUB[c][1]))}</small></td><td class="un">${UN(c)}</td>${v.map(x=>`<td>${gcell(x)}</td>`).join('')}<td>${cbadge(me.id,c)}</td></tr>`}).join('');
  return `<div class="ph"><div><h1>My grades</h1><p class="sub">Grades appear here once your teacher posts them. Drafts are never shown.</p></div><button class="pb sec noprint" onclick="window.print()">Print / Save as PDF</button></div>
  <div class="card rep"><div><h2 style="margin:2px 0 4px">${esc(me.name)}</h2><span class="meta">${me.id} · ${esc(CRS[me.course])} · 1st year, Section ${esc(secOf(me))} · ${NOW}</span></div><div class="gwa2"><small>Semester Grade (GWA)</small><b>${G.g==null?'–':fmt(G.g)}</b><span>${gwaSub(G)}</span></div></div>
  <div class="card tw"><table><tr><th>Code</th><th>Subject</th><th>Units</th>${PER.map(p=>`<th>${p}</th>`).join('')}<th>Status</th></tr>${rows}<tr><td></td><td><b>Total units</b></td><td class="un"><b>${tu}</b></td><td colspan="${PER.length+1}"></td></tr></table></div>
  <p class="sub">Semester Grade (GWA) = each subject's grade × its units, divided by the total units. A subject is <b>Complete</b> when all four grading periods are posted and nothing is waiting for you to submit.</p>
  <details class="card noprint"><summary><b>Grading scale</b> (percent to decimal)</summary><table class="scl"><tr><th>Equivalent</th><th>Percent</th><th>Remarks</th></tr>${SCALE.map(x=>`<tr><td><span class="pill ${x[0]==='5.0'?'low':''}">${x[0]}</span></td><td>${x[1]}</td><td>${x[0]==='5.0'?'Failed':'Passed'}</td></tr>`).join('')}</table></details>`},
 msgs(){const n=S.notes.filter(x=>x.to.includes(me.id)),inc=subsOf(me.course).filter(c=>hasNote(me.id,c));
  return `<h1>Requirements and messages</h1><p class="sub">Incomplete activities your teachers have flagged for you.</p>
  ${inc.length?`<p>Subjects with incomplete requirements: <b>${inc.map(c=>SUB[c][0]).join(', ')}</b></p>`:''}
  ${n.length?n.map(noteHtml).join(''):'<div class="card">No requirements are waiting on you.</div>'}`}};