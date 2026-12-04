const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BR=['Computer Science','Information Technology','Electronics','Mechanical','Civil','Electrical','Business Admin'];
const STAGES=['Applied','Shortlisted','Interview','Selected'];
const day=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
const COL=['#0f6e8c','#7a4fb0','#c2410c','#1d8a5b','#b0396b','#2563a8','#8a6a0f'];
const colorOf=s=>COL[[...s].reduce((a,c)=>a+c.charCodeAt(0),0)%COL.length];
let S,view='',filt={q:'',type:'',br:'',elig:false},afilt={job:'',st:''};

function seed(){
 const J=(id,co,title,loc,type,pkg,cg,br,sk,dl,desc)=>({id,company:co,title,location:loc,type,package:pkg,minCgpa:cg,branches:br,skills:sk,deadline:day(dl),desc,posted:day(-3)});
 const all=BR.slice(0,3);
 return{session:null,users:[
  {id:'u1',role:'student',name:'Sai Krishna',email:'sai@college.edu',pass:'student123',branch:'Computer Science',cgpa:8.6,year:'2026',phone:'',skills:'React, Python, SQL',link:'',resume:null},
  {id:'u2',role:'admin',name:'Placement Office',email:'sai97@college.edu',pass:'admin123'}],
 jobs:[
  J('j1','Nimbus Cloud','Software Engineer Trainee','Bengaluru','Full-time','₹12 LPA',7.0,['Computer Science','Information Technology'],['Java','DSA','SQL'],21,'Join the platform team building scalable cloud services. Includes a 6-month mentored rotation across storage, networking and developer tools.'),
  J('j2','Pixel Forge','Frontend Developer Intern','Remote','Internship','₹40k / month',6.5,['Computer Science','Information Technology'],['React','CSS','TypeScript'],14,'Build interfaces for a design-tools product used by thousands of teams. Pre-placement offer for strong performers.'),
  J('j3','Voltix Energy','Graduate Engineer','Pune','Full-time','₹7.5 LPA',6.0,['Electrical','Electronics','Mechanical'],['Circuits','AutoCAD','MATLAB'],30,'Work on grid-scale battery systems with field and design teams.'),
  J('j4','Finverse','Data Analyst','Mumbai','Full-time','₹9 LPA',7.5,['Computer Science','Information Technology','Business Admin'],['SQL','Python','Statistics'],10,'Turn payments data into decisions for risk and growth teams.'),
  J('j5','BuildRight','Site Engineer','Hyderabad','Full-time','₹6 LPA',6.0,['Civil','Mechanical'],['Estimation','AutoCAD'],25,'Supervise commercial construction projects from foundation to handover.'),
  J('j6','Orbit Labs','ML Research Intern','Remote','Internship','₹50k / month',8.0,['Computer Science','Information Technology','Electronics'],['Python','PyTorch','Maths'],18,'Support applied research on speech models with a published-paper track.')],
 apps:[{id:'a1',jobId:'j2',userId:'u1',status:'Shortlisted',note:'Excited about design systems.',resume:{name:'Sai_Krishna_Resume.pdf',size:120000,data:''},date:day(-2)}]}
}
function load(){try{S=JSON.parse(localStorage.getItem('campushire1'))}catch(e){S=null}if(!S||!S.jobs)S=seed()}
function save(){try{localStorage.setItem('campushire1',JSON.stringify(S))}catch(e){toast('Storage is full. Use a smaller resume.','err')}}
const me=()=>S.users.find(u=>u.id===S.session);
const job=id=>S.jobs.find(j=>j.id===id);
const uid=p=>p+Math.random().toString(36).slice(2,9);
const fmt=d=>new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const expired=j=>j.deadline<day(0);
const daysLeft=j=>Math.ceil((new Date(j.deadline+'T00:00')-new Date(day(0)+'T00:00'))/864e5);
function toast(m,t){const e=document.createElement('div');e.className='toast '+(t||'');e.textContent=m;$('#toasts').append(e);setTimeout(()=>e.remove(),3200)}
function readFile(f){return new Promise((res,rej)=>{if(!/\.(pdf|docx?)$/i.test(f.name))return rej('Upload a PDF or Word file (.pdf, .doc, .docx).');if(f.size>1.5*1048576)return rej('Resume must be under 1.5 MB.');const r=new FileReader();r.onload=()=>res({name:f.name,size:f.size,data:r.result});r.onerror=()=>rej('Could not read that file. Try again.');r.readAsDataURL(f)})}
const kb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB';
const dl=r=>r&&r.data?`<a class="btn ghost sm" href="${r.data}" download="${esc(r.name)}" style="text-decoration:none;display:inline-block">Download</a>`:'<span class="hint">Demo file</span>';

function eligible(u,j){if(!u.cgpa||!u.branch)return{ok:false,why:'Complete your profile (branch and CGPA) to apply.'};if(!j.branches.includes(u.branch))return{ok:false,why:'Not open to '+u.branch+'.'};if(+u.cgpa<j.minCgpa)return{ok:false,why:'Needs CGPA '+j.minCgpa+' or above.'};return{ok:true}}

/* ---------- AUTH ---------- */
let authTab='in';
function authView(){
 const open=S.jobs.filter(j=>!expired(j)).length,cos=new Set(S.jobs.map(j=>j.company)).size,sel=S.apps.filter(a=>a.status==='Selected').length;
 return`<div class="auth"><section class="auth-l"><div class="brand"><i>C</i>CampusHire</div>
 <div><h1>Your next offer starts with one resume.</h1><p style="margin-top:16px">Browse verified campus openings, apply with your resume in a minute, and follow each application from shortlist to offer.</p></div>
 <div class="stats"><div><b>${open}</b><span>open roles</span></div><div><b>${cos}</b><span>hiring companies</span></div><div><b>${sel}</b><span>students selected</span></div></div></section>
 <section class="auth-r"><div class="card"><div class="tabs"><button class="${authTab==='in'?'on':''}" data-act="tab" data-v="in">Sign in</button><button class="${authTab==='up'?'on':''}" data-act="tab" data-v="up">Create account</button></div>
 ${authTab==='in'?`<form data-form="login"><div class="fld"><label for="e">College email</label><input id="e" name="email" type="email" required autocomplete="username"></div><div class="fld"><label for="p">Password</label><input id="p" name="pass" type="password" required autocomplete="current-password"></div><button class="btn acc" style="width:100%">Sign in</button></form>
 <div class="demo"><button class="btn ghost sm" data-act="demo" data-v="aisha@college.edu|student123">Try student demo</button><button class="btn ghost sm" data-act="demo" data-v="tpo@college.edu|admin123">Try placement officer demo</button></div>`
 :`<form data-form="signup"><div class="fld"><label for="n">Full name</label><input id="n" name="name" required></div><div class="fld"><label for="e2">College email</label><input id="e2" name="email" type="email" required></div><div class="row"><div class="fld"><label for="p2">Password</label><input id="p2" name="pass" type="password" minlength="6" required></div><div class="fld"><label for="r">I am a</label><select id="r" name="role" data-act="role"><option value="student">Student</option><option value="admin">Placement officer</option></select></div></div><div class="fld" id="code" hidden><label for="c">Officer access code</label><input id="c" name="code" placeholder="Demo code: TPO2026"></div><button class="btn acc" style="width:100%">Create account</button></form>`}
 </div></section></div>`}

/* ---------- SHELL ---------- */
const NAV={student:[['openings','Openings'],['applications','My applications'],['profile','Profile']],admin:[['overview','Overview'],['post','Post a job'],['applicants','Applicants']]};
function shell(body){const u=me();return`<header class="top"><div class="brand"><i>C</i>CampusHire</div><nav class="links">${NAV[u.role].map(([k,l])=>`<a href="#${k}" class="${view===k?'on':''}">${l}</a>`).join('')}</nav><div class="me"><span class="av">${esc(u.name[0])}</span><button class="btn sm ghost" style="color:#fff;border-color:rgba(255,255,255,.35)" data-act="logout">Sign out</button></div></header><main>${body}</main>`}

/* ---------- STUDENT ---------- */
function jobCard(j,u){
 const a=S.apps.find(x=>x.jobId===j.id&&x.userId===u.id),el=eligible(u,j),ex=expired(j),dl=daysLeft(j);
 let btn=a?`<span class="chip ok">Applied</span>`:ex?`<span class="chip bad">Closed</span>`:`<button class="btn acc sm" data-act="apply" data-id="${j.id}" ${el.ok?'':'disabled'} title="${esc(el.why||'')}">Apply</button>`;
 return`<article class="card job"><div class="hd"><div class="logo" style="background:${colorOf(j.company)}">${esc(j.company[0])}</div><div><h3>${esc(j.title)}</h3><div class="sub">${esc(j.company)} · ${esc(j.location)}</div></div></div>
 <div class="chips"><span class="chip info">${esc(j.type)}</span><span class="chip">CGPA ${j.minCgpa}+</span>${ex?'':`<span class="chip ${dl<=5?'bad':'acc'}">${dl===0?'Closes today':dl+' days left'}</span>`}${!el.ok&&!a&&!ex?'<span class="chip bad">Not eligible</span>':''}</div>
 <div class="chips">${j.skills.map(s=>`<span class="chip" style="background:transparent;border:1px solid var(--line)">${esc(s)}</span>`).join('')}</div>
 <div class="ft"><span class="pkg">${esc(j.package)}</span><span style="display:flex;gap:8px;align-items:center"><button class="btn ghost sm" data-act="details" data-id="${j.id}">Details</button>${btn}</span></div></article>`}
function openings(){
 const u=me(),f=filt,L=S.jobs.filter(j=>(!f.q||(j.title+j.company+j.skills.join(' ')).toLowerCase().includes(f.q.toLowerCase()))&&(!f.type||j.type===f.type)&&(!f.br||j.branches.includes(f.br))&&(!f.elig||eligible(u,j).ok)).sort((a,b)=>a.deadline<b.deadline?-1:1);
 const mine=S.apps.filter(a=>a.userId===u.id);
 return shell(`<div class="page-h"><div><h2>Hi ${esc(u.name.split(' ')[0])}, ${S.jobs.filter(j=>!expired(j)&&eligible(u,j).ok).length} roles match you</h2><div class="sub">Eligibility is checked against your branch and CGPA.</div></div></div>
 <div class="kpis"><div class="card kpi"><b>${mine.length}</b><span>applications sent</span></div><div class="card kpi"><b>${mine.filter(a=>a.status==='Shortlisted'||a.status==='Interview').length}</b><span>in progress</span></div><div class="card kpi"><b>${mine.filter(a=>a.status==='Selected').length}</b><span>offers</span></div></div>
 <div class="filters"><input id="fq" placeholder="Search role, company or skill" value="${esc(f.q)}" aria-label="Search"><select data-act="ftype" aria-label="Type"><option value="">All types</option>${['Full-time','Internship'].map(t=>`<option ${f.type===t?'selected':''}>${t}</option>`).join('')}</select><select data-act="fbr" aria-label="Branch"><option value="">All branches</option>${BR.map(t=>`<option ${f.br===t?'selected':''}>${t}</option>`).join('')}</select><label class="chk"><input type="checkbox" data-act="felig" ${f.elig?'checked':''}>Eligible for me</label></div>
 ${L.length?`<div class="grid">${L.map(j=>jobCard(j,u)).join('')}</div>`:`<div class="card empty"><h3>No openings match</h3>Clear a filter or search a different skill.</div>`}`)}
function applications(){
 const u=me(),A=S.apps.filter(a=>a.userId===u.id).reverse();
 return shell(`<div class="page-h"><h2>My applications</h2></div>${A.length?A.map(a=>{const j=job(a.jobId);if(!j)return'';const rej=a.status==='Rejected',idx=STAGES.indexOf(a.status);
  return`<div class="card app"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h3>${esc(j.title)}</h3><div class="sub">${esc(j.company)} · Applied ${fmt(a.date)} · ${esc(a.resume.name)}</div></div><div style="display:flex;gap:8px;align-items:center"><span class="chip ${a.status==='Selected'?'ok':rej?'bad':'info'}">${a.status}</span>${a.status==='Applied'?`<button class="btn danger sm" data-act="withdraw" data-id="${a.id}">Withdraw</button>`:''}</div></div>
  ${rej?`<div class="steps"><div class="step done">Applied</div><div class="step rej">Not selected</div></div>`:`<div class="steps">${STAGES.map((s,i)=>`<div class="step ${i<=idx?'done':''}">${s}</div>`).join('')}</div>`}</div>`}).join(''):`<div class="card empty"><h3>No applications yet</h3>Find a role on Openings and apply with your resume.<br><br><a class="btn acc" style="text-decoration:none;display:inline-block" href="#openings">Browse openings</a></div>`}`)}
function profile(){
 const u=me(),f=['name','branch','cgpa','year','phone','skills','resume'],pc=Math.round(f.filter(k=>u[k]).length/f.length*100);
 return shell(`<div class="page-h"><h2>Profile</h2></div><div class="card" style="max-width:680px"><div style="display:flex;justify-content:space-between;margin-bottom:6px"><b>Profile completeness</b><b>${pc}%</b></div><div class="bar" style="margin-bottom:22px"><i style="width:${pc}%"></i></div>
 <form data-form="profile"><div class="row"><div class="fld"><label>Full name</label><input name="name" value="${esc(u.name)}" required></div><div class="fld"><label>Phone</label><input name="phone" value="${esc(u.phone)}" inputmode="tel"></div></div>
 <div class="row"><div class="fld"><label>Branch</label><select name="branch" required><option value="">Select</option>${BR.map(b=>`<option ${u.branch===b?'selected':''}>${b}</option>`).join('')}</select></div><div class="fld"><label>CGPA (out of 10)</label><input name="cgpa" type="number" step="0.01" min="0" max="10" value="${esc(u.cgpa)}" required></div></div>
 <div class="row"><div class="fld"><label>Graduation year</label><input name="year" value="${esc(u.year)}" placeholder="2026"></div><div class="fld"><label>LinkedIn or portfolio</label><input name="link" value="${esc(u.link)}" placeholder="https://"></div></div>
 <div class="fld"><label>Skills (comma separated)</label><input name="skills" value="${esc(u.skills)}"></div>
 <div class="fld"><label>Default resume</label>${dropzone('profile',u.resume)}</div><button class="btn acc">Save profile</button></form></div>`)}
function dropzone(id,r){return`<div class="drop" tabindex="0" data-drop="${id}" role="button" aria-label="Upload resume">${r?`<b>${esc(r.name)}</b><br>${kb(r.size)} · click or drop to replace`:`<b>Drop your resume here</b><br>or click to browse · PDF, DOC, DOCX up to 1.5 MB`}<input type="file" hidden accept=".pdf,.doc,.docx" data-file="${id}"></div>`}

/* ---------- ADMIN ---------- */
function overview(){
 const apps=S.apps,studs=S.users.filter(u=>u.role==='student').length;
 return shell(`<div class="page-h"><h2>Placement overview</h2><a class="btn acc" style="text-decoration:none" href="#post">Post a job</a></div>
 <div class="kpis"><div class="card kpi"><b>${S.jobs.length}</b><span>jobs posted</span></div><div class="card kpi"><b>${apps.length}</b><span>applications</span></div><div class="card kpi"><b>${studs}</b><span>registered students</span></div><div class="card kpi"><b>${apps.filter(a=>a.status==='Selected').length}</b><span>selected</span></div></div>
 <div class="card"><div class="tw"><table><thead><tr><th>Role</th><th>Package</th><th>Deadline</th><th>Applicants</th><th></th></tr></thead><tbody>${S.jobs.map(j=>`<tr><td><b>${esc(j.title)}</b><div class="sub">${esc(j.company)} · ${esc(j.type)}</div></td><td>${esc(j.package)}</td><td>${fmt(j.deadline)} ${expired(j)?'<span class="chip bad">Closed</span>':''}</td><td>${apps.filter(a=>a.jobId===j.id).length}</td><td style="white-space:nowrap"><button class="btn ghost sm" data-act="viewapps" data-id="${j.id}">View applicants</button> <button class="btn danger sm" data-act="deljob" data-id="${j.id}">Delete</button></td></tr>`).join('')||'<tr><td colspan="5" class="empty">No jobs yet.</td></tr>'}</tbody></table></div></div>`)}
function post(){
 return shell(`<div class="page-h"><h2>Post a job</h2></div><div class="card" style="max-width:720px"><form data-form="post">
 <div class="row"><div class="fld"><label>Company</label><input name="company" required></div><div class="fld"><label>Job title</label><input name="title" required></div></div>
 <div class="row"><div class="fld"><label>Location</label><input name="location" required></div><div class="fld"><label>Type</label><select name="type"><option>Full-time</option><option>Internship</option></select></div></div>
 <div class="row"><div class="fld"><label>Package</label><input name="package" placeholder="₹8 LPA" required></div><div class="fld"><label>Minimum CGPA</label><input name="minCgpa" type="number" step="0.1" min="0" max="10" value="6" required></div></div>
 <div class="fld"><label>Application deadline</label><input name="deadline" type="date" min="${day(0)}" value="${day(14)}" required></div>
 <div class="fld"><label>Eligible branches</label><div class="chips">${BR.map(b=>`<label class="chk chip" style="font-weight:500"><input type="checkbox" name="br" value="${b}" checked>${b}</label>`).join('')}</div></div>
 <div class="fld"><label>Skills (comma separated)</label><input name="skills" placeholder="React, SQL"></div>
 <div class="fld"><label>Description</label><textarea name="desc" rows="4" required></textarea></div><button class="btn acc">Publish job</button></form></div>`)}
function applicants(){
 let A=S.apps.filter(a=>(!afilt.job||a.jobId===afilt.job)&&(!afilt.st||a.status===afilt.st)).reverse();
 return shell(`<div class="page-h"><h2>Applicants</h2></div><div class="filters" style="grid-template-columns:2fr 1fr"><select data-act="ajob" aria-label="Job"><option value="">All jobs</option>${S.jobs.map(j=>`<option value="${j.id}" ${afilt.job===j.id?'selected':''}>${esc(j.company)} – ${esc(j.title)}</option>`).join('')}</select><select data-act="ast" aria-label="Status"><option value="">All statuses</option>${[...STAGES,'Rejected'].map(s=>`<option ${afilt.st===s?'selected':''}>${s}</option>`).join('')}</select></div>
 <div class="card">${A.length?`<div class="tw"><table><thead><tr><th>Student</th><th>Role</th><th>Resume</th><th>Status</th></tr></thead><tbody>${A.map(a=>{const u=S.users.find(x=>x.id===a.userId),j=job(a.jobId);if(!u||!j)return'';return`<tr><td><b>${esc(u.name)}</b><div class="sub">${esc(u.branch||'')} · CGPA ${esc(u.cgpa||'–')}<br>${esc(u.email)}</div></td><td>${esc(j.title)}<div class="sub">${esc(j.company)} · ${fmt(a.date)}</div>${a.note?`<div class="sub">“${esc(a.note)}”</div>`:''}</td><td>${dl(a.resume)}</td><td><select data-act="status" data-id="${a.id}" style="min-width:130px">${[...STAGES,'Rejected'].map(s=>`<option ${a.status===s?'selected':''}>${s}</option>`).join('')}</select></td></tr>`}).join('')}</tbody></table></div>`:`<div class="empty"><h3>No applicants found</h3>Applications will appear here when students apply.</div>`}</div>`)}

/* ---------- RENDER / ROUTING ---------- */
const VIEWS={openings,applications,profile,overview,post,applicants};
function render(){
 const u=me();if(!u){$('#app').innerHTML=authView();return}
 const ok=NAV[u.role].map(n=>n[0]);view=location.hash.slice(1);if(!ok.includes(view))view=ok[0];
 const keep=document.activeElement&&document.activeElement.id;
 $('#app').innerHTML=VIEWS[view]();
 if(keep==='fq'){const i=$('#fq');i.focus();i.setSelectionRange(i.value.length,i.value.length)}
}
addEventListener('hashchange',()=>{closeModal();render();scrollTo(0,0)});

/* ---------- MODALS ---------- */
function modal(html){$('#modalRoot').innerHTML=`<div class="ov" data-act="close"><div class="card modal" role="dialog" aria-modal="true">${html}</div></div>`}
function closeModal(){$('#modalRoot').innerHTML=''}
addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
let pending=null;
function detailsModal(j){const u=me(),el=eligible(u,j),a=S.apps.find(x=>x.jobId===j.id&&x.userId===u.id);
 modal(`<div class="job"><div class="hd"><div class="logo" style="background:${colorOf(j.company)}">${esc(j.company[0])}</div><div><h3>${esc(j.title)}</h3><div class="sub">${esc(j.company)} · ${esc(j.location)} · ${esc(j.type)}</div></div></div>
 <p>${esc(j.desc)}</p><div class="chips"><span class="chip acc">${esc(j.package)}</span><span class="chip">Min CGPA ${j.minCgpa}</span><span class="chip">Deadline ${fmt(j.deadline)}</span></div>
 <div><b>Open to</b><div class="chips" style="margin-top:6px">${j.branches.map(b=>`<span class="chip">${esc(b)}</span>`).join('')}</div></div>
 ${!el.ok&&!a?`<div class="chip bad" style="border-radius:10px;padding:8px 12px">${esc(el.why)}</div>`:''}
 <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn ghost" data-act="closeBtn">Close</button>${a?'<span class="chip ok" style="align-self:center">Applied</span>':expired(j)?'':`<button class="btn acc" data-act="apply" data-id="${j.id}" ${el.ok?'':'disabled'}>Apply now</button>`}</div></div>`)}
function applyModal(j){const u=me();pending={jobId:j.id,file:null};
 modal(`<form data-form="apply" class="job"><div><h3>Apply to ${esc(j.company)}</h3><div class="sub">${esc(j.title)} · closes ${fmt(j.deadline)}</div></div>
 <div><label>Resume</label>${u.resume?`<label class="chk" style="font-weight:500;margin-bottom:8px"><input type="radio" name="rs" value="saved" checked>Use saved: ${esc(u.resume.name)}</label><label class="chk" style="font-weight:500;margin-bottom:8px"><input type="radio" name="rs" value="new">Upload a different one</label>`:''}<div id="applyDrop" ${u.resume?'hidden':''}>${dropzone('apply',null)}</div></div>
 <div><label for="note">Cover note (optional)</label><textarea id="note" name="note" rows="3" maxlength="400" placeholder="Why are you a good fit?"></textarea></div>
 <div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn ghost" data-act="closeBtn">Cancel</button><button class="btn acc">Submit application</button></div></form>`)}

/* ---------- EVENTS ---------- */
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-act],[data-drop]');if(!t)return;
 if(t.dataset.drop&&!e.target.matches('input')){t.querySelector('input').click();return}
 const a=t.dataset.act,id=t.dataset.id;
 if(a==='close'){if(e.target===t)closeModal();return}
 if(a==='closeBtn')closeModal();
 else if(a==='tab'){authTab=t.dataset.v;render()}
 else if(a==='demo'){const[em,pw]=t.dataset.v.split('|');login(em,pw)}
 else if(a==='logout'){S.session=null;save();location.hash='';render()}
 else if(a==='details')detailsModal(job(id));
 else if(a==='apply')applyModal(job(id));
 else if(a==='withdraw'){if(confirm('Withdraw this application?')){S.apps=S.apps.filter(x=>x.id!==id);save();render();toast('Application withdrawn')}}
 else if(a==='deljob'){if(confirm('Delete this job and all its applications?')){S.jobs=S.jobs.filter(x=>x.id!==id);S.apps=S.apps.filter(x=>x.jobId!==id);save();render();toast('Job deleted')}}
 else if(a==='viewapps'){afilt.job=id;location.hash='applicants'}
});
document.addEventListener('change',async e=>{
 const t=e.target,a=t.dataset.act;
 if(a==='ftype'){filt.type=t.value;render()}else if(a==='fbr'){filt.br=t.value;render()}else if(a==='felig'){filt.elig=t.checked;render()}
 else if(a==='ajob'){afilt.job=t.value;render()}else if(a==='ast'){afilt.st=t.value;render()}
 else if(a==='status'){const x=S.apps.find(v=>v.id===t.dataset.id);x.status=t.value;save();toast('Status updated to '+t.value)}
 else if(a==='role'){$('#code').hidden=t.value!=='admin'}
 else if(t.name==='rs'){$('#applyDrop').hidden=t.value==='saved'}
 else if(t.dataset.file){try{const r=await readFile(t.files[0]);gotFile(t.dataset.file,r)}catch(err){toast(err,'err')}}
});
document.addEventListener('input',e=>{if(e.target.id==='fq'){filt.q=e.target.value;render()}});
['dragover','dragleave','drop'].forEach(ev=>document.addEventListener(ev,async e=>{const d=e.target.closest('[data-drop]');if(!d)return;e.preventDefault();d.classList.toggle('over',ev==='dragover');if(ev==='drop'){try{gotFile(d.dataset.drop,await readFile(e.dataTransfer.files[0]))}catch(err){toast(err,'err')}}}));
function gotFile(kind,r){
 if(kind==='profile'){me().resume=r;save();render();toast('Resume saved to your profile')}
 else{pending.file=r;const d=document.querySelector('[data-drop="apply"]');d.innerHTML=`<b>${esc(r.name)}</b><br>${kb(r.size)} · click to replace<input type="file" hidden accept=".pdf,.doc,.docx" data-file="apply">`}
}
function login(email,pass){const u=S.users.find(x=>x.email.toLowerCase()===email.trim().toLowerCase()&&x.pass===pass);if(!u)return toast('Email or password is incorrect.','err');S.session=u.id;save();location.hash='';render();toast('Welcome back, '+u.name.split(' ')[0])}
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,k=f.dataset.form,d=Object.fromEntries(new FormData(f)),u=me();
 if(k==='login')login(d.email,d.pass);
 else if(k==='signup'){
  if(S.users.some(x=>x.email.toLowerCase()===d.email.trim().toLowerCase()))return toast('That email already has an account. Sign in instead.','err');
  if(d.role==='admin'&&d.code!=='ADMIN')return toast('Officer access code is incorrect.','err');
  const n={id:uid('u'),role:d.role,name:d.name.trim(),email:d.email.trim(),pass:d.pass};
  if(d.role==='student')Object.assign(n,{branch:'',cgpa:'',year:'',phone:'',skills:'',link:'',resume:null});
  S.users.push(n);S.session=n.id;save();location.hash=d.role==='student'?'profile':'';render();toast('Account created'+(d.role==='student'?'. Complete your profile to apply.':''))}
 else if(k==='profile'){Object.assign(u,{name:d.name.trim(),phone:d.phone,branch:d.branch,cgpa:parseFloat(d.cgpa),year:d.year,link:d.link,skills:d.skills});save();render();toast('Profile saved')}
 else if(k==='post'){const br=[...f.querySelectorAll('[name=br]:checked')].map(i=>i.value);if(!br.length)return toast('Select at least one eligible branch.','err');
  S.jobs.unshift({id:uid('j'),company:d.company.trim(),title:d.title.trim(),location:d.location.trim(),type:d.type,package:d.package.trim(),minCgpa:parseFloat(d.minCgpa),branches:br,skills:d.skills.split(',').map(s=>s.trim()).filter(Boolean),deadline:d.deadline,desc:d.desc.trim(),posted:day(0)});save();location.hash='overview';toast('Job published')}
 else if(k==='apply'){
  const j=job(pending.jobId);if(S.apps.some(a=>a.jobId===j.id&&a.userId===u.id))return toast('You already applied to this role.','err');
  if(expired(j))return toast('This role has closed.','err');
  const useSaved=u.resume&&(d.rs||'saved')==='saved';const resume=useSaved?u.resume:pending.file;
  if(!resume)return toast('Upload your resume to continue.','err');
  S.apps.push({id:uid('a'),jobId:j.id,userId:u.id,status:'Applied',note:(d.note||'').trim(),resume,date:day(0)});
  if(!u.resume&&pending.file)u.resume=pending.file;
  save();closeModal();render();toast('Application sent to '+j.company)}
});
load();render();
