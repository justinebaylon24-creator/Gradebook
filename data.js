/* Data, fake users, saved state, and helper functions */
const NOW='1st Sem 2026-2027',PER=['Prelim','Midterm','Pre-Final','Finals'];
const CRS={BSCS:'BS Computer Science',BSTM:'BS Tourism Management'};
/* id:[title,teacher,course,code shown,units] -- 1st year, 1st semester (units from the curriculum sheets) */
const SUB={
CS101:['Introduction to Computing','t1','BSCS','CS 101',3],
CS102:['Programming 1','t1','BSCS','CS 102',2],
GEE1C:['Living in the IT Era','t1','BSCS','GEE 1',2],
GE1C:['Mathematics in the Modern World','t1','BSCS','GE 1',3],
PF1C:['Movement Competency Training','t1','BSCS','PATHFIT 1',2],
CW1:['Civic Welfare Training Service 1','t1','BSCS','CWTS 1',3],
TH1:['Tourism & Hospitality 1','t2','BSTM','THC 1',3],
TH2:['Risk Management as Applied to Safety, Security and Sanitation','t2','BSTM','THC 2',3],
GE1T:['Mathematics in the Modern World','t2','BSTM','GE 1',3],
GEE1T:['IT in New Era','t2','BSTM','GEE 1',2],
PF1T:['Wellness','t2','BSTM','PATHFIT 1',2],
NS1:['National Service Training Program 1','t2','BSTM','NSTP 1',3]};
const U=[
{id:'2026-0101',name:'Ana Reyes',role:'student',pw:'student123',course:'BSCS'},
{id:'2026-0102',name:'Ben Cruz',role:'student',pw:'student123',course:'BSCS'},
{id:'2026-0103',name:'Carla Santos',role:'student',pw:'student123',course:'BSCS',sec:'B'},
{id:'2026-0104',name:'Dino Lim',role:'student',pw:'student123',course:'BSTM'},
{id:'2026-0105',name:'Ella Garcia',role:'student',pw:'student123',course:'BSTM'},
{id:'2026-0106',name:'Faye Mendoza',role:'student',pw:'student123',course:'BSTM',sec:'B'},
{id:'T-001',name:'Mr. Paolo Ramos',role:'teacher',pw:'teacher123',key:'t1'},
{id:'T-002',name:'Ms. Liza Villanueva',role:'teacher',pw:'teacher123',key:'t2'},
{id:'ADMIN',name:'Registrar Office',role:'admin',pw:'admin123'}];
let STU=U.filter(u=>u.role==='student');
const npend=()=>S.req.length+S.fp.length;
const secOf=s=>(S.sec&&S.sec[s.id])||s.sec||'A';
const secsOf=c=>[...new Set([...(S.secs[c]||[]),...STU.filter(s=>s.course===c).map(secOf)])].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
const secOpts=(c,sel)=>(secsOf(c).length?secsOf(c):['A']).map(x=>`<option value="${esc(x)}" ${x===sel?'selected':''}>Section ${esc(x)}</option>`).join('');
const FOLDER='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
const secTile=c=>`<div class="fld add"><b>New section folder</b><input id="nsn-${c}" placeholder="e.g. B or 1-B" maxlength="12" aria-label="New section name for ${c}" onkeydown="if(event.key==='Enter')addSec('${c}')"><button class="pb sm" onclick="addSec('${c}')">+ Add folder</button></div>`;
/* Daily-record grading: weight of each record type (edit these numbers to match your school) */
const WT={Quiz:30,Activity:20,Recitation:10,Exam:40};
const actKey=(c,p)=>c+'|'+NOW+'|'+p;
const calc=(sid,c,p)=>{const A=S.act[actKey(c,p)]||[];let w=0,t=0;Object.keys(WT).forEach(ty=>{let g=0,m=0;A.filter(a=>a.ty===ty).forEach(a=>{const v=S.sc[sid+'|'+a.id];if(v!=null){g+=v;m+=a.max}});if(m){t+=g/m*100*WT[ty];w+=WT[ty]}});return w?Math.round(t/w*10)/10:null};
const DEMO={student:['2026-0101','student123'],teacher:['T-001','teacher123'],admin:['ADMIN','admin123']};
const K=(s,c,m,p)=>[s,c,m,p].join('|');
const $=i=>document.getElementById(i);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nm=id=>U.find(u=>u.id===id).name;
const tn=k=>{const u=U.find(u=>u.key===k);return u?u.name:'Unassigned'};
const subsOf=c=>Object.keys(SUB).filter(k=>SUB[k][2]===c);
const stuOf=c=>STU.filter(s=>s.course===SUB[c][2]);
const rcs=c=>{const st=stuOf(c),secs=[...new Set(st.map(secOf))].sort();return secs.map(x=>{const L=st.filter(s=>secOf(s)===x);return `<details class="nfd" open><summary><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg> Section ${esc(x)} <small>(${L.length} students)</small></summary><label class="chk"><input type="checkbox" onchange="selSec(this)"> <b>Select whole section</b></label><div class="nfs">${L.map(s=>`<label class="chk" data-s="${esc((s.name+s.id).toLowerCase())}"><input type="checkbox" class="rc" value="${s.id}" onchange="cnt()"> ${esc(s.name)} <small>${s.id}</small></label>`).join('')}</div></details>`}).join('')};
/* Grading and Equivalent scale (percent -> decimal) */
const eq=v=>v==null?null:v>=96.5?1:v>=93.5?1.25:v>=90.5?1.5:v>=87.5?1.75:v>=84.5?2:v>=81.5?2.25:v>=78.5?2.5:v>=75.5?2.75:v>=74.5?3:5;
const fmt=x=>Number.isInteger(x)?x.toFixed(1):String(x);

function seed(){const g={};let n=7;
 STU.forEach(s=>subsOf(s.course).slice(0,2).forEach(c=>{n=(n*37+11)%23;g[K(s.id,c,NOW,'Midterm')]={v:76+n,st:'posted'};g[K(s.id,c,NOW,'Prelim')]={v:75+(n*5)%24,st:'posted'}}));
 g[K('2026-0101','GEE1C',NOW,'Midterm')]={v:88,st:'draft'};
 return{g,off:{},del:[],acc:[],pw:{},must:{},pub:{Prelim:true,Midterm:true,'Pre-Final':false,Finals:false},log:[],
  notes:[{id:1,to:['2026-0102'],sub:'CS102',act:'Lab 3: Programming 1 exercise',due:'2026-11-05',ins:'Submit the file in the class folder.',by:'t1',at:'2026-10-24'}]}}
let S;try{S=JSON.parse(localStorage.getItem('ogs2'))}catch(e){}
if(!S)S=seed();
S.acc=S.acc||[];S.pw=S.pw||{};S.must=S.must||{};S.acc.forEach(u=>{const i=U.findIndex(x=>x.id.toLowerCase()===u.id.toLowerCase());if(i>=0)U.splice(i,1);U.push(u)});S.del=S.del||[];for(let i=U.length-1;i>=0;i--)if(S.del.includes(U[i].id))U.splice(i,1);STU=U.filter(u=>u.role==='student');
S.asg=S.asg||{};S.act=S.act||{};S.sc=S.sc||{};S.sec=S.sec||{};S.secs=S.secs||{};S.arc=S.arc||[];S.req=S.req||[];S.rd=S.rd||{};S.fp=S.fp||[];S.pub=S.pub||{};PER.forEach(p=>{if(!(p in S.pub))S.pub[p]=false});Object.keys(S.asg).forEach(c=>{if(SUB[c])SUB[c][1]=S.asg[c]});
function save(){try{localStorage.setItem('ogs2',JSON.stringify(S))}catch(e){}}
function toast(t){const e=$('toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2600)}

let me=null,view='dash',lr='student',sem=NOW,cc=null,gc=null,gp='Midterm';

const vis=(sid,c,m,p)=>{const r=S.g[K(sid,c,m,p)];return r&&r.st==='posted'&&(m!==NOW||S.pub[p])?r.v:null};
const avg=a=>{a=a.filter(x=>x!=null);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10:null};
const hasNote=(sid,c)=>S.notes.some(n=>n.to.includes(sid)&&n.sub===c);
const stat=(sid,c,m)=>PER.some(p=>vis(sid,c,m,p)!=null)?'Posted':hasNote(sid,c)?'Incomplete':'Pending';
const ring=v=>v==null?'<span class="ring none">–</span>':`<span class="ring ${eq(v)>3?'low':''}" title="${v}%">${fmt(eq(v))}</span>`;
const gcell=v=>`<span class="gc">${ring(v)}${v==null?'':`<small class="pc">${v}%</small>`}</span>`;
const badge=s=>`<span class="b ${s}">${s}</span>`;
const dash=v=>v==null?'–':fmt(eq(v))+' ('+v+'%)';
const noteHtml=n=>`<div class="note"><b>${esc(n.act)}</b><br>${SUB[n.sub][3]} ${SUB[n.sub][0]}, from ${tn(n.by)}<br>Deadline: ${esc(n.due||'none given')}<br>${esc(n.ins)}</div>`;
const mySubs=()=>Object.keys(SUB).filter(c=>SUB[c][1]===me.key);
const tabs=(list,cur,fn)=>`<div class="row">${list.map(c=>`<button class="tab ${c===cur?'on':''}" onclick="${fn}('${c}')">${SUB[c][3]} ${SUB[c][0]}</button>`).join('')}</div>`;

const ini=n=>n.replace(/^(Mr|Ms|Mrs|Dr)\.\s*/,'').split(' ').map(w=>w[0]).slice(0,2).join('');
const picker=(list,c,fn)=>{const st=stuOf(c),t=st.length*PER.length,d=st.reduce((a,s)=>a+PER.filter(p=>(S.g[K(s.id,c,NOW,p)]||{}).st==='posted').length,0),p=t?Math.round(d/t*100):0;
 return `<div class="card chead"><div><span class="code">${SUB[c][3]}</span><h2>${SUB[c][0]}</h2><span class="meta">${CRS[SUB[c][2]]} · Year 1 · ${secsOf(SUB[c][2]).length} section(s) · ${st.length} students</span></div>
 <div class="cp"><label for="cs">Switch class</label><select id="cs" onchange="${fn}(this.value)">${list.map(k=>`<option value="${k}" ${k===c?'selected':''}>${SUB[k][3]} ${SUB[k][0]}</option>`).join('')}</select><div class="bar"><i style="width:${p}%"></i></div><small>${d} of ${t} grades posted</small></div></div>`};

/* units, semester grade (GWA) and Complete/Incomplete status for the student portal */
const UN=c=>SUB[c][4]||0;
const gwa=(sid,course)=>{let n=0,u=0,done=0,fin=true;const subs=subsOf(course);subs.forEach(c=>{const v=PER.map(p=>vis(sid,c,NOW,p)),a=avg(v);if(v.some(x=>x==null))fin=false;if(a!=null){n+=eq(a)*UN(c);u+=UN(c);done++}});return{g:u?Math.round(n/u*100)/100:null,done,total:subs.length,u,fin:fin&&done===subs.length}};
const cbadge=(sid,c)=>{const n=PER.filter(p=>vis(sid,c,NOW,p)!=null).length,note=hasNote(sid,c),ok=n===PER.length&&!note;return `<span class="b ${ok?'Posted':'Incomplete'}">${ok?'Complete':'Incomplete'}</span>${ok?'':`<small class="why">${note?'Requirement to submit':n+' of '+PER.length+' graded'}</small>`}`};
const V={};