/* Login, page shell, and button actions */
/* ---------- password field with Show / Hide ---------- */
const EYE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 EYEOFF='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19C5.6 19 2 12 2 12a18.5 18.5 0 0 1 4.1-5.1M9.9 5.2A10 10 0 0 1 12 5c6.4 0 10 7 10 7a18.6 18.6 0 0 1-2.2 3.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M2 2l20 20"/></svg>';
const pwf=(id,lab,auto,chk)=>`<div><label for="${id}">${lab}</label><div class="pwb"><input id="${id}" type="password" required autocomplete="${auto}" style="width:100%"${chk?' oninput="pwMatch()"':''}><button type="button" class="pwt" aria-label="Show password" aria-pressed="false" onclick="pwShow(this)">${EYE}</button></div></div>`;
function pwShow(b){const i=b.previousElementSibling,s=i.type==='password';i.type=s?'text':'password';b.innerHTML=s?EYEOFF:EYE;b.setAttribute('aria-pressed',s);b.setAttribute('aria-label',s?'Hide password':'Show password')}
function pwMatch(){const a=$('p1').value,b=$('p2').value,m=$('pm');if(!m)return;m.textContent=!b?'':a===b?'The passwords match.':'The passwords do not match yet.';m.className='pm '+(!b?'':a===b?'ok':'no')}
/* ---------- login ---------- */
function lgl(){return `<section class="lgl"><div class="lgt"><div class="lgo" role="img" aria-label="TechTonic logo"></div><h1 class="brand">Gradebook</h1><p>Check your grades online. No trip to the registrar and no signatures needed for routine questions.</p></div><div class="lgb" role="img" aria-hidden="true"></div></section>`}
function login(){
 $('app').innerHTML=`<div class="lg">${lgl()}
 <form class="lgr" onsubmit="return doLogin(event)"><div class="wl"><small>WELCOME BACK</small><h2>Sign in to Gradebook</h2><p>Use the ID and password from your school.</p></div>
 <div class="row seg">${['student','teacher','admin'].map(r=>`<button type="button" class="tab ${r===lr?'on':''}" onclick="lr='${r}';login()">${r[0].toUpperCase()+r.slice(1)}</button>`).join('')}</div>
 <div><label for="li">${lr==='student'?'Student ID':lr==='teacher'?'Teacher ID':'Admin ID'}</label><input id="li" required autocomplete="username" style="width:100%"></div>
 ${pwf('lp','Password','current-password')}
 <p class="err" id="err" role="alert"></p>
 <button class="pb go">Sign in &rarr;</button>
 <div class="duo"><button type="button" class="pb sec" onclick="$('li').value=DEMO[lr][0];$('lp').value=DEMO[lr][1]">Fill demo ${lr} login</button>
 <button type="button" class="pb sec" onclick="act()">First time? Create your password</button></div>
 <div class="row"><button type="button" class="link" onclick="forgot()">Forgot password?</button>
 <button type="button" class="link" onclick="reqAcc()">Request an account</button>
 <button type="button" class="link" onclick="reqStatus()">Check request status</button></div>
 <small style="color:var(--mute)">Prototype with fictional students and sample grades only.</small></form></div>`}
function doLogin(e){e.preventDefault();
 const id=$('li').value.trim().toLowerCase();
 if(U.some(x=>x.id.toLowerCase()===id&&x.role===lr&&S.must[x.id]&&!S.pw[x.id])){$('err').textContent='This account has no password yet. Click "First time? Create your password".';return false}
 const u=U.find(x=>x.id.toLowerCase()===$('li').value.trim().toLowerCase()&&(S.pw[x.id]||x.pw)===$('lp').value&&x.role===lr);
 if(!u){$('err').textContent='ID, password, or role does not match. Check them and try again.';return false}
 if(S.off[u.id]){$('err').textContent='This account is deactivated. Contact the administrator.';return false}
 if(S.must[u.id]){pend=u;tmpIn=$('lp').value;setPw();return false}
 me=u;view='dash';cc=gc=null;render();if(u.role==='admin'&&npend())toast(npend()+' request(s) waiting: new accounts or password resets.');return false}
function act(msg,keep){$('app').innerHTML=`<div class="lg">${lgl()}<form class="lgr" onsubmit="return doAct(event)"><h2>Create your password</h2><p class="sub" style="margin:0">Type the ID your school gave you, then choose your own password.</p>
 <div><label for="ai2">ID</label><input id="ai2" required autocomplete="username" style="width:100%" value="${esc(keep||'')}"></div>
 ${pwf('p1','New password (at least 8 characters; symbols like ! @ # $ are allowed)','new-password',1)}
 ${pwf('p2','Confirm new password','new-password',1)}<p class="pm" id="pm" aria-live="polite"></p>
 <p class="err" id="err" role="alert">${msg||''}</p><button class="pb">Save password and sign in</button><button type="button" class="link" onclick="login()">Back to sign in</button></form></div>`}
function doAct(e){e.preventDefault();const id=$('ai2').value.trim().toLowerCase(),a=$('p1').value,b=$('p2').value,u=U.find(x=>x.id.toLowerCase()===id);
 if(!u||!S.must[u.id]||S.pw[u.id])return act(reqStat($('ai2').value.trim()),$('ai2').value.trim()),false;
 if(a.length<8)return act('Use at least 8 characters.',$('ai2').value.trim()),false;
 if(a!==b)return act('The two passwords do not match.',$('ai2').value.trim()),false;
 S.pw[u.id]=a;delete S.must[u.id];save();me=u;view='dash';cc=gc=null;render();toast('Password saved. Welcome!');return false}
function setPw(msg){$('app').innerHTML=`<div class="lg">${lgl()}<form class="lgr" onsubmit="return doSetPw(event)"><h2>Create your password</h2><p class="sub" style="margin:0">Hi ${esc(pend.name.split(' ')[0])}, the password you were given is temporary. Choose your own to continue.</p>
 ${pwf('p1','New password (at least 8 characters; symbols like ! @ # $ are allowed)','new-password',1)}
 ${pwf('p2','Confirm new password','new-password',1)}<p class="pm" id="pm" aria-live="polite"></p>
 <p class="err" id="err" role="alert">${msg||''}</p><button class="pb">Save password and sign in</button><button type="button" class="link" onclick="pend=null;login()">Back to sign in</button></form></div>`}
function doSetPw(e){e.preventDefault();const a=$('p1').value,b=$('p2').value;
 if(a.length<8)return setPw('Use at least 8 characters.'),false;
 if(a!==b)return setPw('The two passwords do not match.'),false;
 if(a===tmpIn)return setPw('Choose a different password from the temporary one.'),false;
 S.pw[pend.id]=a;delete S.must[pend.id];save();me=pend;pend=null;view='dash';cc=gc=null;render();toast('Password saved. Welcome!');return false}

/* ---------- account request ---------- */
let rq='student';
function reqAcc(){$('app').innerHTML=`<div class="lg">${lgl()}<form class="lgr" onsubmit="return doReq(event)"><h2>Request an account</h2><p class="sub" style="margin:0">Use the ID your school gave you. The registrar checks every request before the account is made.</p>
 <div class="row seg">${['student','teacher'].map(r=>`<button type="button" class="tab ${r===rq?'on':''}" onclick="rq='${r}';reqAcc()">${r[0].toUpperCase()+r.slice(1)}</button>`).join('')}</div>
 <div><label for="ri">${rq==='student'?'Student ID':'Teacher ID'}</label><input id="ri" required style="width:100%" placeholder="${rq==='student'?'2026-0107':'T-003'}"></div>
 <div><label for="rn">Full name</label><input id="rn" required style="width:100%"></div>
 ${rq==='student'?`<div><label for="rc">Course</label><select id="rc" style="width:100%">${Object.keys(CRS).map(k=>`<option value="${k}">${CRS[k]}</option>`).join('')}</select></div>`:''}
 <p class="err" id="err" role="alert"></p><button class="pb">Send request</button><button type="button" class="link" onclick="login()">Back to sign in</button></form></div>`}
function doReq(e){e.preventDefault();const id=$('ri').value.trim(),n=$('rn').value.trim(),low=id.toLowerCase();
 const bad=!/^[A-Za-z0-9._-]+$/.test(id)?'The ID can only use letters, numbers, dash, dot and underscore (no spaces).':/[<>&"]/.test(n)||!n?'Enter your full name without < > & or quotation marks.':U.some(u=>u.id.toLowerCase()===low)?'That ID already has an account. Click "First time? Create your password" or ask the admin.':S.req.some(r=>r.uid.toLowerCase()===low)?'A request for that ID is already waiting for approval.':'';
 if(bad){$('err').textContent=bad;return false}
 delete S.rd[low];S.req.push({id:Date.now(),role:rq,uid:id,name:n,course:rq==='student'?$('rc').value:'',at:new Date().toLocaleString()});save();
 $('app').innerHTML=`<div class="lg">${lgl()}<div class="lgr"><h2>Request sent</h2><p class="sub">The registrar was notified. After your account is approved, come back, click <i>First time? Create your password</i>, and enter your ID.</p><button class="pb" onclick="reqStatus()">Check request status</button><button type="button" class="link" onclick="login()">Back to sign in</button></div></div>`;return false}

function reqStat(id){const l=id.toLowerCase(),u=U.find(x=>x.id.toLowerCase()===l);
 if(S.fp.some(f=>f.uid.toLowerCase()===l))return 'Your password reset request is waiting for the registrar.';
 if(u)return S.must[u.id]&&!S.pw[u.id]?'Approved! Click "First time? Create your password" on the sign-in page and enter your ID.':'This ID already has an account. Sign in with your password.';
 if(S.req.some(r=>r.uid.toLowerCase()===l))return 'Your request is still waiting for the registrar.';
 if(S.rd[l])return 'Your request was declined. Contact the Admin office or send a new request.';
 return 'No request found for this ID. Check the ID or send a request.'}
function reqStatus(msg){$('app').innerHTML=`<div class="lg">${lgl()}<form class="lgr" onsubmit="return doStat(event)"><h2>Check request status</h2><p class="sub" style="margin:0">Type the ID you used in your request.</p><div><label for="si">ID</label><input id="si" required style="width:100%"></div><p class="pm ok" id="sr" aria-live="polite">${msg||''}</p><button class="pb">Check status</button><button type="button" class="link" onclick="login()">Back to sign in</button></form></div>`}
function doStat(e){e.preventDefault();const v=$('si').value.trim();reqStatus(reqStat(v));$('si').value=v;return false}

/* ---------- forgot password ---------- */
function forgot(){$('app').innerHTML=`<div class="lg">${lgl()}<form class="lgr" onsubmit="return doForgot(event)"><h2>Forgot your password?</h2><p class="sub" style="margin:0">Send a request to the registrar. They will check who you are, then you can create a new password.</p>
 <div><label for="fi">Your ID</label><input id="fi" required autocomplete="username" style="width:100%"></div><div><label for="fn">Your full name</label><input id="fn" required style="width:100%"></div>
 <p class="err" id="err" role="alert"></p><button class="pb">Send request</button><button type="button" class="link" onclick="login()">Back to sign in</button></form></div>`}
function doForgot(e){e.preventDefault();const id=$('fi').value.trim(),n=$('fn').value.trim(),u=U.find(x=>x.id.toLowerCase()===id.toLowerCase());
 const bad=!u?'No account has that ID. Check it, or use "Request an account".':u.role==='admin'?'Admin passwords are reset by the school office.':S.off[u.id]?'This account is deactivated. Contact the administrator.':S.must[u.id]&&!S.pw[u.id]?'This account is already waiting for a new password. Click "First time? Create your password".':S.fp.some(f=>f.uid===u.id)?'A reset request for this ID is already waiting for the registrar.':/[<>&"]/.test(n)?'The name cannot contain < > & or quotation marks.':'';
 if(bad){$('err').textContent=bad;return false}
 S.fp.push({id:Date.now(),uid:u.id,typed:n,at:new Date().toLocaleString()});save();
 $('app').innerHTML=`<div class="lg">${lgl()}<div class="lgr"><h2>Request sent</h2><p class="sub">The registrar was notified. After they reset your password, come back, click <i>First time? Create your password</i>, and enter your ID.</p><button class="pb" onclick="reqStatus()">Check request status</button><button type="button" class="link" onclick="login()">Back to sign in</button></div></div>`;return false}

/* ---------- shell ---------- */
const NAV={student:[['dash','Dashboard'],['grades','My grades'],['msgs','Requirements']],
 teacher:[['dash','Dashboard'],['classes','My classes'],['grading','Grading'],['rank','Ranking'],['msgs','Notices']],
 admin:[['dash','Overview'],['accts','Accounts'],['arch','Archive'],['sys','Grade settings']]};
let om=null,pend=null,tmpIn='',tmp=null;
document.addEventListener('click',e=>{if(om&&!e.target.closest('.mw')){om=null;render()}});
function gsumHtml(v,n){const a=avg(v),ps=v.filter(x=>eq(x)<=3).length;return `<div class="st"><b>${v.length}/${n}</b><span>Grades entered</span></div><div class="st"><b>${a==null?'–':fmt(eq(a))}</b><span>Class average${a==null?'':' ('+a+'%)'}</span></div><div class="st"><b>${ps}</b><span>Passing</span></div><div class="st"><b class="${v.length-ps?'bad':''}">${v.length-ps}</b><span>Below passing</span></div>`}
function eqUpd(i){const c=i.closest('tr').querySelector('.eqc span'),v=i.value===''?null:Number(i.value),ok=v!=null&&!isNaN(v)&&v>=0&&v<=100;c.textContent=ok?fmt(eq(v)):'–';c.classList.toggle('low',ok&&eq(v)>3);
 const all=document.querySelectorAll('.gi'),g=[...all].map(x=>x.value===''?NaN:Number(x.value)).filter(x=>!isNaN(x)&&x>=0&&x<=100),s=$('gsum');if(s)s.innerHTML=gsumHtml(g,all.length)}
function lo(){if(confirm('Are you sure you want to log out?')){me=null;render()}}
function go(v){om=null;tmp=null;view=v;render()}
function render(){
 if(!me)return login();
 $('app').innerHTML=`<div class="shell"><aside><div class="brand"><span class="sbl"></span>Gradebook</div>
 <div class="nvs">${NAV[me.role].map(n=>`<button class="nv ${view===n[0]?'on':''}" onclick="go('${n[0]}')">${n[1]}${me.role==='admin'&&n[0]==='accts'&&npend()?` <span class="nbd">${npend()}</span>`:''}</button>`).join('')}</div>
 <div class="me"><div class="av">${esc(me.name.replace(/^(Mr|Ms|Mrs|Dr)\.\s*/,'').split(' ').map(w=>w[0]).slice(0,2).join(''))}</div>${esc(me.name)}<br>${me.id}<br><button onclick="lo()">Log out</button></div></aside>
 <main>${me.role==='teacher'&&!mySubs().length?noCls():V[me.role][view]()}</main></div>`;
 if($('aq'))aflt($('aq').value)}
function noCls(){return `<h1>Welcome, ${esc(me.name)}</h1><div class="card"><h2>No classes assigned yet</h2><p class="sub">The administrator has not assigned any subject to your account yet. Please contact the Admin office, then sign in again.</p></div>`}

/* ---------- actions ---------- */
function setCC(c){cc=c;fo=null;render()}
function setGC(c){gc=c;gs=null;render()}
function flt(q){q=q.toLowerCase();document.querySelectorAll('#st tr[data-s]').forEach(r=>r.style.display=r.dataset.s.includes(q)?'':'none')}
function rec(sid,c){const rows=[NOW].map(m=>`<tr><td>${m}</td>${PER.map(p=>{const r=S.g[K(sid,c,m,p)];return `<td>${r?fmt(eq(r.v))+' ('+r.v+'%, '+r.st+')':'–'}</td>`}).join('')}</tr>`).join('');
 const n=S.notes.filter(x=>x.to.includes(sid)&&x.sub===c);
 $('rec').innerHTML=`<div class="card tw"><h2>${nm(sid)}, ${SUB[c][3]}</h2><table><tr><th>Semester</th>${PER.map(p=>`<th>${p}</th>`).join('')}</tr>${rows}</table>${n.length?'<h2 style="margin-top:16px">Incomplete requirements</h2>'+n.map(noteHtml).join(''):'<p>No incomplete requirements.</p>'}</div>`;
 $('rec').scrollIntoView({behavior:'smooth'})}
function coll(){const o=[];let bad=0;document.querySelectorAll('.gi').forEach(i=>{if(i.value==='')return;const v=Number(i.value);if(isNaN(v)||v<0||v>100)bad=1;o.push({sid:i.dataset.s,v})});
 if(bad){toast('Grades must be numbers from 0 to 100.');return null}return o}
function draft(){if(!saveSc())return;const o=coll();if(!o)return;let n=0;
 o.forEach(x=>{const k=K(x.sid,gc,NOW,gp),r=S.g[k];if(!r||r.st!=='posted'){S.g[k]={v:x.v,st:'draft'};n++}});
 save();toast(n+' draft grade(s) saved.');render()}
function prev(){const o=coll();if(!o)return;
 $('pv').innerHTML=`<div class="card tw"><h2>Preview: what students will see</h2>${o.length?`<table><tr><th>Student</th><th>${gp}</th></tr>${o.map(x=>`<tr><td>${nm(x.sid)}</td><td>${gcell(x.v)}</td></tr>`).join('')}</table><p>Average: <b>${dash(avg(o.map(x=>x.v)))}</b></p>`:'Enter at least one grade to preview.'}</div>`}
function post(){if(!saveSc())return;const o=coll();if(!o)return;if(!o.length){toast('Enter at least one grade before posting.');return}
 let nw=0,cg=0;o.forEach(x=>{const r=S.g[K(x.sid,gc,NOW,gp)];if(r&&r.st==='posted'){if(r.v!==x.v)cg++}else nw++});
 if(!nw&&!cg){toast('Nothing new to post. These grades are already posted.');return}
 if(!confirm('Are you sure you want to post these grades?\n\n'+SUB[gc][3]+' · '+gp+'\n'+(nw?nw+' new grade(s) will be posted.\n':'')+(cg?cg+' already-posted grade(s) will be changed.\n':'')+'\nStudents can see posted grades right away.'))return;
 const at=new Date().toLocaleString();
 o.forEach(x=>{const k=K(x.sid,gc,NOW,gp),r=S.g[k],rc=nm(x.sid)+', '+gc+' '+gp;
  if(r&&r.st==='posted'){if(r.v!==x.v)S.log.unshift({at,who:me.name,rec:rc,ch:'Changed '+r.v+' to '+x.v,k,old:r.v,nv:x.v})}
  else S.log.unshift({at,who:me.name,rec:rc,ch:'Posted '+x.v,k,old:null,nv:x.v});
  S.g[k]={v:x.v,st:'posted'}});
 save();toast('Grades posted.');render()}
function send(){const to=[...document.querySelectorAll('.rc:checked')].map(i=>i.value),a=$('na').value.trim();
 if(!to.length||!a){toast('Choose at least one student and name the activity.');return}
 S.notes.unshift({id:Date.now(),to,sub:$('ns').value,act:a,due:$('nd').value,ins:$('ni').value.trim(),by:me.key,at:new Date().toISOString().slice(0,10)});
 save();toast('Notice sent.');render()}
function tog(id){om=null;if(S.off[id])delete S.off[id];else{if(!confirm('Deactivate this account? The user will not be able to sign in.'))return render();S.off[id]=1}save();render()}
render();

/* input checks for new accounts */
const BADID=id=>!/^[A-Za-z0-9._-]+$/.test(id),BADNM=n=>/[<>&"]/.test(n);
function chkNew(id,n){
 if(!id||!n){toast('Enter the ID and full name.');return false}
 if(BADID(id)){toast('The ID can only use letters, numbers, dash, dot and underscore (no spaces).');return false}
 if(BADNM(n)){toast('The name cannot contain < > & or quotation marks.');return false}
 if(U.some(u=>u.id.toLowerCase()===id.toLowerCase())){toast('That ID already exists.');return false}
 return true}
function clearDel(id){S.del=S.del.filter(x=>x.toLowerCase()!==id.toLowerCase())}
function addAcc(){const id=$('ai').value.trim(),n=$('an').value.trim();
 if(!chkNew(id,n))return;
 const c=$('ac').value,t0=tn(Object.values(SUB).find(s=>s[2]===c)[1]),t=t0==='Unassigned'?'':t0,u={id,name:n,role:'student',pw:'',course:c};
 clearDel(id);S.acc.push(u);U.push(u);STU=U.filter(x=>x.role==='student');S.must[id]=1;S.sec[id]=$('asec').value||'A';tmp={id,n,t};save();render()}
function addTch(){const id=$('ti').value.trim(),n=$('tnm').value.trim();
 if(!chkNew(id,n))return;
 const key='t'+Date.now().toString(36),sel=[...document.querySelectorAll('.ts:checked')].map(i=>i.value),u={id,name:n,role:'teacher',pw:'',key};
 clearDel(id);S.acc.push(u);U.push(u);S.must[id]=1;sel.forEach(c=>{SUB[c][1]=key;S.asg[c]=key});
 tmp={id,n,t:sel.length?sel.length+' subject'+(sel.length>1?'s':'')+' assigned':'No subjects assigned yet',tch:1};save();render()}
function assign(c,k){SUB[c][1]=k;S.asg[c]=k;save();toast(SUB[c][3]+(k?' assigned to '+tn(k)+'.':' is now unassigned.'));render()}
function resetPw(id){delete S.pw[id];S.must[id]=1;tmp={id,n:nm(id),reset:1};om=null;save();render()}

function addSec(c){const n=$('nsn-'+c).value.trim();
 if(!/^[A-Za-z0-9 _-]{1,12}$/.test(n)){toast('Section name: 1 to 12 letters, numbers, space, dash or underscore.');return}
 if(secsOf(c).some(x=>x.toLowerCase()===n.toLowerCase())){toast('That section already exists.');return}
 (S.secs[c]=S.secs[c]||[]).push(n);save();toast('Section '+n+' folder created.');render()}
function setSec(id,v){S.sec[id]=v;save();toast(nm(id)+' moved to Section '+v+'.');render()}
function delAcc(id){om=null;const u=U.find(x=>x.id===id);if(!u)return render();
 if(!confirm('Move '+u.name+' ('+id+') to the Archive?\n\nThey will not be able to sign in. Their grades and notices are kept, and you can restore the account anytime from Archive.'))return render();
 const e={u:JSON.parse(JSON.stringify(u)),acc:S.acc.some(x=>x.id===id),at:new Date().toLocaleString(),g:{},sc:{},nt:[],pw:S.pw[id],must:S.must[id],off:S.off[id],sec:S.sec[id]};
 Object.keys(S.g).forEach(k=>{if(k.split('|')[0]===id){e.g[k]=S.g[k];delete S.g[k]}});
 Object.keys(S.sc).forEach(k=>{if(k.split('|')[0]===id){e.sc[k]=S.sc[k];delete S.sc[k]}});
 S.notes.forEach(n=>{if(n.to.includes(id))e.nt.push({...n,to:[id]})});
 S.notes.forEach(n=>n.to=n.to.filter(x=>x!==id));S.notes=S.notes.filter(n=>n.to.length);
 U.splice(U.indexOf(u),1);STU=U.filter(x=>x.role==='student');S.acc=S.acc.filter(x=>x.id!==id);if(!S.del.includes(id))S.del.push(id);
 S.fp=S.fp.filter(f=>f.uid!==id);delete S.pw[id];delete S.must[id];delete S.off[id];delete S.sec[id];S.arc.unshift(e);save();toast(u.name+' was moved to the Archive.');render()}
function arcRestore(i){const e=S.arc[i];if(!e)return;const u=e.u;
 if(U.some(x=>x.id.toLowerCase()===u.id.toLowerCase())){toast('An account with ID '+u.id+' already exists.');return}
 clearDel(u.id);if(e.acc)S.acc.push(u);U.push(u);STU=U.filter(x=>x.role==='student');
 Object.assign(S.g,e.g);Object.assign(S.sc,e.sc);
 if(e.pw)S.pw[u.id]=e.pw;if(e.must)S.must[u.id]=e.must;if(e.off)S.off[u.id]=e.off;if(e.sec)S.sec[u.id]=e.sec;
 e.nt.forEach(x=>{const ex=S.notes.find(n=>n.id===x.id);if(ex){if(!ex.to.includes(u.id))ex.to.push(u.id)}else S.notes.unshift(x)});
 S.arc.splice(i,1);save();toast(u.name+' was restored.');render()}
function arcPurge(i){const e=S.arc[i];if(!e||!confirm('Permanently delete '+e.u.name+' ('+e.u.id+')?\n\nTheir grades and notices will be erased. This cannot be undone.'))return;S.arc.splice(i,1);save();toast('Deleted permanently.');render()}
function undoG(i){const l=S.log[i],r=l&&l.k&&S.g[l.k];if(!l||!l.k||l.undone)return;
 if(!r||r.st!=='posted'||r.v!==l.nv){toast('This grade was changed again later. Reset the newest change first.');return}
 if(!confirm('Reset this grade?\n\n'+l.rec+'\n'+l.ch+'\n\n'+(l.old!=null?'It will go back to '+l.old+'.':'It will be taken back from students and returned to the teacher as a draft.')))return;
 S.g[l.k]=l.old!=null?{v:l.old,st:'posted'}:{v:l.nv,st:'draft'};l.undone=1;
 S.log.unshift({at:new Date().toLocaleString(),who:me.name,rec:l.rec,ch:'Reset: '+(l.old!=null?l.nv+' back to '+l.old:l.nv+' taken back (now a draft)')});save();toast('Grade reset.');render()}

function reqOk(i){const r=S.req[i];if(!r)return;
 if(U.some(u=>u.id.toLowerCase()===r.uid.toLowerCase())){toast('That ID already has an account. Decline this request.');return}
 const st=r.role==='student',u=st?{id:r.uid,name:r.name,role:'student',pw:'',course:r.course}:{id:r.uid,name:r.name,role:'teacher',pw:'',key:'t'+Date.now().toString(36)};
 clearDel(r.uid);S.acc.push(u);U.push(u);S.must[u.id]=1;
 if(st){S.sec[u.id]=($('rq'+i)||{}).value||'A';STU=U.filter(x=>x.role==='student')}
 S.req.splice(i,1);tmp={id:u.id,n:u.name,t:st?'':'No subjects assigned yet',tch:st?0:1};save();render()}
function reqNo(i){const r=S.req[i];if(!r||!confirm('Decline the request of '+r.name+' ('+r.uid+')?'))return;S.rd[r.uid.toLowerCase()]=new Date().toLocaleDateString();S.req.splice(i,1);save();toast('Request declined.');render()}

function fpOk(i){const f=S.fp[i],u=f&&U.find(x=>x.id===f.uid);if(!u){if(f){S.fp.splice(i,1);save()}return render()}
 if(!confirm('Reset the password of '+u.name+' ('+u.id+')?\n\nThe old password stops working. Make sure you have checked who they are.'))return;
 S.fp.splice(i,1);resetPw(u.id)}
function fpNo(i){const f=S.fp[i];if(!f||!confirm('Dismiss this reset request?'))return;S.fp.splice(i,1);save();toast('Request dismissed.');render()}