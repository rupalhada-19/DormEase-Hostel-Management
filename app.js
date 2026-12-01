const STORAGE_KEY='dormEasePrototype_v1';
const seed={
 batches:[
  {id:'DE-1024',date:'2026-10-22',submitted:8,returned:8,status:'Confirmed',photo:'',note:'Every item checked.'},
  {id:'DE-1028',date:'2026-10-25',submitted:6,returned:0,status:'In progress',photo:'',note:''}
 ],
 schedules:[{id:'CL-01',date:'2026-10-29',time:'10:00',area:'Assigned hostel room',status:'Scheduled'}],
 requests:[],issues:[]
};
let state=loadState(),currentPage='dashboard';
const USER_KEY='dormEaseStudentSession_v2';
const PREF_KEY='dormEaseDashboardPrefs_v1';
let student=readSessionStudent();
let visitorName=student.name||'';
let dashboardPrefs=loadPrefs();
function readSessionStudent(){try{return JSON.parse(sessionStorage.getItem(USER_KEY))||{}}catch(e){return {}}}
function loadPrefs(){try{return JSON.parse(localStorage.getItem(PREF_KEY))||{theme:'default',accent:'#49b8a6'}}catch(e){return {theme:'default',accent:'#49b8a6'}}}
function savePrefs(){localStorage.setItem(PREF_KEY,JSON.stringify(dashboardPrefs));applyPrefs()}
function applyPrefs(){document.documentElement.dataset.theme=dashboardPrefs.theme||'default';document.documentElement.style.setProperty('--accent-custom',dashboardPrefs.accent||'#49b8a6')}
function initials(name){return (name.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('')||'D').toUpperCase()}
function setVisitorName(details){student=details;visitorName=details.name.trim();sessionStorage.setItem(USER_KEY,JSON.stringify(student));updateUserDisplay();document.getElementById('nameGate').classList.remove('visible')}
function updateUserDisplay(){const first=visitorName.split(/\s+/)[0]||'Student';const full=visitorName||'Student';const initial=initials(full);const avatarIds=['profileAvatar','topAvatar'];avatarIds.forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=initial});const profile=document.getElementById('profileName');if(profile)profile.textContent=full;document.title='DormEase | '+first}
function changeUser(){document.getElementById('nameGate').classList.add('visible');document.getElementById('visitorName').value=student.name||'';document.getElementById('visitorEmail').value=student.email||'';document.getElementById('visitorHostel').value=student.hostel||'';document.getElementById('visitorRoom').value=student.room||'';document.getElementById('visitorLaundryId').value=student.laundryId||'';document.getElementById('visitorName').focus()}
window.changeUser=changeUser;
function toggleCustomize(force){const panel=document.getElementById('customizePanel');if(!panel)return;const open=typeof force==='boolean'?force:panel.hidden;panel.hidden=!open}
function setTheme(theme){dashboardPrefs.theme=theme;savePrefs();updateCustomizeSelection()}
function setAccent(color){dashboardPrefs.accent=color;savePrefs();updateCustomizeSelection()}
function resetPrefs(){dashboardPrefs={theme:'default',accent:'#49b8a6'};savePrefs();updateCustomizeSelection()}
function updateCustomizeSelection(){document.querySelectorAll('[data-theme-choice]').forEach(b=>b.classList.toggle('selected',b.dataset.themeChoice===dashboardPrefs.theme));document.querySelectorAll('.accent-swatch').forEach(b=>b.classList.toggle('selected',b.style.getPropertyValue('--swatch').trim()===dashboardPrefs.accent))}
window.toggleCustomize=toggleCustomize;window.setTheme=setTheme;window.setAccent=setAccent;window.resetPrefs=resetPrefs;

function loadState(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||structuredClone(seed)}catch(e){return JSON.parse(JSON.stringify(seed))}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function prettyDate(d){if(!d)return '—';let dt=new Date(d+'T12:00:00');return dt.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}
function shortDay(d){let dt=new Date(d+'T12:00:00');return {day:dt.getDate(),month:dt.toLocaleDateString('en-IN',{month:'short'}).toUpperCase()}}
function statusClass(s){return ({'Confirmed':'green','Returned and confirmed':'green','Scheduled':'green','Approved':'green','Pending':'amber','Pending review':'amber','In progress':'blue','Ready for return':'blue','Declined':'red','Open':'amber','Resolved':'green'})[s]||'blue'}
function badge(s){return `<span class="badge ${statusClass(s)}">${esc(s)}</span>`}
function toast(msg){let t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove('show'),2800)}
function go(page){currentPage=page;document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));document.getElementById('crumb').textContent=({dashboard:'Dashboard',laundry:'Laundry tracking',cleaning:'Cleaning schedule',issues:'Report an issue'})[page];render()}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
document.getElementById('todayLabel').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
function heading(kicker,title,desc,button=''){return `<div class="page-heading"><div><p class="eyebrow">${kicker}</p><h1>${title}</h1><p class="subtext">${desc}</p></div>${button}</div>`}
function batchRows(){if(!state.batches.length)return `<tr><td colspan="5"><div class="empty">No laundry batches yet. Add your first batch.</div></td></tr>`;return state.batches.map(b=>`<tr><td><span class="batch-name">${esc(b.id)}</span><span class="sub-id">${prettyDate(b.date)}</span></td><td>${b.submitted}</td><td>${b.returned}</td><td>${badge(b.status)}</td><td><button class="text-link" onclick="openBatch('${esc(b.id)}')">View ↗</button></td></tr>`).join('')}
function dashboard(){let open=state.issues.filter(i=>i.status!=='Resolved').length;let pending=state.requests.filter(r=>r.status==='Pending').length;let next=state.schedules.slice().sort((a,b)=>a.date.localeCompare(b.date))[0];let nd=next?shortDay(next.date):{day:'—',month:'TBD'};
return `${heading('YOUR HOSTEL, SIMPLIFIED',`Hi, ${esc(visitorName.split(/\s+/)[0]||'Student')}! 👋`,'Here’s a quick look at your laundry and room-cleaning services.','<button class="btn btn-primary" onclick="go(&#39;laundry&#39;)">＋ Add laundry batch</button>')}
<div class="grid stats">
<div class="card stat-card"><div class="stat-icon image-icon mint"><img src="assets/icons/laundry-basket.webp" alt="Laundry"></div><div><div class="stat-label">Laundry batches</div><div class="stat-number">${state.batches.length}</div><div class="stat-note"><strong>${state.batches.filter(b=>b.status!=='Confirmed').length}</strong> need attention</div></div></div>
<div class="card stat-card"><div class="stat-icon image-icon lavender"><img src="assets/icons/cleaning-service.webp" alt="Cleaning"></div><div><div class="stat-label">Next cleaning</div><div class="stat-number" style="font-size:19px">${next?prettyDate(next.date).replace(', 2026',''):'Not set'}</div><div class="stat-note">${next?esc(next.time):'No schedule available'}</div></div></div>
<div class="card stat-card"><div class="stat-icon image-icon peach"><img src="assets/icons/issue-warning.webp" alt="Report an issue"></div><div><div class="stat-label">Open issues</div><div class="stat-number">${open}</div><div class="stat-note">Laundry & cleaning concerns</div></div></div>
<div class="card stat-card"><div class="stat-icon sky">↻</div><div><div class="stat-label">Pending requests</div><div class="stat-number">${pending}</div><div class="stat-note">Awaiting staff review</div></div></div>
</div>
<div class="grid dashboard-grid">
<div class="card"><div class="card-head"><div><h2>Recent laundry activity</h2><p>Check submitted and returned item counts.</p></div><button class="text-link" onclick="go('laundry')">View all →</button></div>
<div class="table-wrap"><table><thead><tr><th>BATCH</th><th>SUBMITTED</th><th>RETURNED</th><th>STATUS</th><th></th></tr></thead><tbody>${batchRows()}</tbody></table></div></div>
<div class="card cleaning-hero"><div class="card-head"><div><h2>Upcoming cleaning</h2><p>Your next scheduled room service</p></div><span class="date-pill">${next?'UP NEXT':'NO DATE'}</span></div>
<div class="cleaning-date"><div class="date-box"><span>${nd.month}</span><b>${nd.day}</b></div><div><h3>${next?prettyDate(next.date):'Schedule not added'}</h3><p>◷ ${next?esc(next.time):'Check with hostel staff'} ${next?'· '+esc(next.area):''}</p></div></div>
<div class="line"></div><div class="hero-bottom"><span>Schedule changes need staff approval.</span><button class="btn btn-light" onclick="go('cleaning')">View schedule ↗</button></div></div>
</div>
<div class="card student-custom-card">
  <div class="card-head"><div><h2>Your student information</h2><p>Details linked to this browser session.</p></div><span class="badge green">Student profile</span></div>
  <div class="student-info-grid">
    <div><small>Student name</small><b>${esc(student.name||'—')}</b></div>
    <div><small>College email</small><b>${esc(student.email||'—')}</b></div>
    <div><small>Hostel / Block</small><b>${esc(student.hostel||'—')}</b></div>
    <div><small>Room number</small><b>${esc(student.room||'—')}</b></div>
    <div><small>Allotted Laundry ID</small><b>${esc(student.laundryId||'—')}</b></div>
  </div>
  <div class="customize-head"><div><h2>Customize your dashboard</h2><p>Choose how DormEase looks on this device.</p></div><button class="btn btn-outline customize-toggle" type="button" onclick="toggleCustomize()">Customize</button></div>
  <div id="customizePanel" class="customize-panel" hidden>
    <button class="customize-close" type="button" aria-label="Close customization panel" onclick="toggleCustomize(false)">×</button>
    <div class="customize-options">
      <div><h3>Theme</h3><div class="theme-options">
        <button type="button" class="theme-choice" data-theme-choice="light" onclick="setTheme('light')">☀ Light</button>
        <button type="button" class="theme-choice" data-theme-choice="dark" onclick="setTheme('dark')">☾ Dark</button>
        <button type="button" class="theme-choice" data-theme-choice="default" onclick="setTheme('default')">▣ Default</button>
      </div></div>
      <div><h3>Dashboard colour</h3><div class="accent-options">
        <button type="button" class="accent-swatch" style="--swatch:#49b8a6" aria-label="Teal" onclick="setAccent('#49b8a6')"></button>
        <button type="button" class="accent-swatch" style="--swatch:#4776d0" aria-label="Blue" onclick="setAccent('#4776d0')"></button>
        <button type="button" class="accent-swatch" style="--swatch:#8b65c9" aria-label="Purple" onclick="setAccent('#8b65c9')"></button>
        <button type="button" class="accent-swatch" style="--swatch:#d58a42" aria-label="Amber" onclick="setAccent('#d58a42')"></button>
        <button type="button" class="accent-swatch" style="--swatch:#d45e78" aria-label="Rose" onclick="setAccent('#d45e78')"></button>
      </div></div>
    </div>
    <div class="customize-footer"><button class="text-link" type="button" onclick="resetPrefs()">Reset to default</button></div>
  </div>
</div>
<div class="grid quick-actions">
<button class="quick-card" onclick="go('laundry')"><span class="stat-icon image-icon mint"><img src="assets/icons/laundry-basket.webp" alt=""></span><span><b>Track laundry</b><small>Verify your returned items</small></span></button>
<button class="quick-card" onclick="go('cleaning')"><span class="stat-icon image-icon lavender"><img src="assets/icons/cleaning-service.webp" alt=""></span><span><b>Request a change</b><small>Reschedule or skip cleaning</small></span></button>
<button class="quick-card" onclick="go('issues')"><span class="stat-icon image-icon peach"><img src="assets/icons/issue-warning.webp" alt=""></span><span><b>Report an issue</b><small>Let the service team know</small></span></button>
</div>`}
function laundry(){return `${heading('LAUNDRY SERVICES','Laundry tracking','Keep a simple record of every batch and check the return count.','<button class="btn btn-primary" onclick="document.getElementById(&#39;batchFormCard&#39;).scrollIntoView({behavior:&#39;smooth&#39;})">＋ New batch</button>')}
<div class="grid split"><div class="card"><div class="card-head"><div><h2>Your laundry batches</h2><p>Demo records are stored in this browser.</p></div></div><div class="table-wrap"><table><thead><tr><th>BATCH / DATE</th><th>SUBMITTED</th><th>RETURNED</th><th>STATUS</th><th></th></tr></thead><tbody>${batchRows()}</tbody></table></div></div>
<div class="card"><div class="card-head"><div><h2>Return verification</h2><p>Confirm your items or report a mismatch.</p></div></div><div class="notice"><strong>Quick check</strong>Compare the returned count with the number you submitted. If the counts differ, report a discrepancy instead of confirming.</div><div class="empty-state">Choose <b>View</b> on a batch to verify its return count.</div></div></div>
<div class="card" id="batchFormCard" style="margin-top:18px"><div class="card-head"><div><h2>Create a laundry batch</h2><p>Use a batch ID and item count to keep the record clear.</p></div></div>
<form id="batchForm"><div class="form-grid"><div class="field"><label for="batchId">Batch ID *</label><input id="batchId" required maxlength="20" placeholder="e.g. DE-1030"></div><div class="field"><label for="batchDate">Submission date *</label><input id="batchDate" type="date" required value="${new Date().toISOString().slice(0,10)}"></div><div class="field"><label for="submittedCount">Items submitted *</label><input id="submittedCount" type="number" min="1" max="200" required placeholder="e.g. 8"></div><div class="field"><label for="photo">Photo evidence (optional)</label><input id="photo" type="file" accept="image/*"><span class="hint">Demo only: the selected photo is not uploaded to a server.</span></div></div><div class="form-actions"><button type="reset" class="btn btn-outline">Clear</button><button class="btn btn-primary" type="submit">Save batch ↗</button></div></form></div>`}
function cleaning(){let upcoming=state.schedules.slice().sort((a,b)=>a.date.localeCompare(b.date));let requests=state.requests.slice().reverse();return `${heading('ROOM SERVICES','Cleaning schedule','See the next planned cleaning and request a change when needed.')}
<div class="grid split"><div class="card"><div class="card-head"><div><h2>Upcoming schedule</h2><p>Schedule shown is illustrative demo information.</p></div><span class="badge green">Student view</span></div>
${upcoming.length?upcoming.map(s=>{let d=shortDay(s.date);return `<div class="schedule-row"><div class="schedule-date"><span>${d.month}</span><b>${d.day}</b></div><div class="schedule-info"><b>${prettyDate(s.date)} · ${esc(s.time)}</b><p>${esc(s.area)} · Room-cleaning service</p></div>${badge(s.status)}</div>`}).join(''):'<div class="empty-state">No schedule published yet. Please check with hostel staff.</div>'}
<div class="notice" style="margin-top:16px;margin-bottom:0"><strong>Please note</strong>Requests remain pending until staff review. A request does not guarantee approval; hostel rules and staff availability apply.</div></div>
<div class="card"><div class="card-head"><div><h2>Request a change</h2><p>Tell the team what works for you.</p></div></div>
<form id="cleaningForm"><div class="form-grid"><div class="field full"><label for="requestType">Request type *</label><select id="requestType" required><option value="Reschedule">Reschedule cleaning</option><option value="Skip">Skip this cleaning</option></select></div><div class="field"><label for="preferredDate">Preferred date</label><input id="preferredDate" type="date"></div><div class="field"><label for="preferredTime">Preferred time</label><input id="preferredTime" type="time"></div><div class="field full"><label for="requestReason">Reason (optional)</label><textarea id="requestReason" maxlength="300" placeholder="e.g. I have classes during the scheduled time."></textarea></div></div><div class="form-actions"><button class="btn btn-primary" type="submit">Submit request ↗</button></div></form></div></div>
<div class="card" style="margin-top:18px"><div class="card-head"><div><h2>My cleaning requests</h2><p>Track the status of submitted requests.</p></div></div>
${requests.length?`<div class="table-wrap"><table><thead><tr><th>REQUEST</th><th>TYPE</th><th>PREFERRED DATE</th><th>REASON</th><th>STATUS</th><th>DEMO ACTION</th></tr></thead><tbody>${requests.map(r=>`<tr><td>${esc(r.id)}<span class="sub-id">${prettyDate(r.created)}</span></td><td>${esc(r.type)}</td><td>${prettyDate(r.date)} ${esc(r.time||'')}</td><td>${esc(r.reason||'—')}</td><td>${badge(r.status)}</td><td><select aria-label="Update demo request status" onchange="updateRequest('${esc(r.id)}',this.value)"><option ${r.status==='Pending'?'selected':''}>Pending</option><option ${r.status==='Approved'?'selected':''}>Approved</option><option ${r.status==='Declined'?'selected':''}>Declined</option></select></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty-state">You have no cleaning requests yet.</div>'}</div>`}
function issues(){return `${heading('SUPPORT','Report a service issue','Record a laundry mismatch or a room-cleaning concern.')}
<div class="grid split"><div class="card"><div class="card-head"><div><h2>New issue</h2><p>Share enough detail to help the service team follow up.</p></div></div><form id="issueForm"><div class="form-grid"><div class="field full"><label for="issueCategory">Issue category *</label><select id="issueCategory" required><option value="">Choose a category</option><option>Laundry — missing item</option><option>Laundry — exchanged or damaged item</option><option>Laundry — delayed return</option><option>Cleaning — schedule conflict</option><option>Cleaning — room skipped</option><option>Cleaning — quality concern</option><option>Other hostel service issue</option></select></div><div class="field"><label for="issueBatch">Related batch ID (optional)</label><select id="issueBatch"><option value="">Not related to a batch</option>${state.batches.map(b=>`<option>${esc(b.id)}</option>`).join('')}</select></div><div class="field"><label for="issueDate">Date noticed *</label><input id="issueDate" type="date" required value="${new Date().toISOString().slice(0,10)}"></div><div class="field full"><label for="issueDescription">Description *</label><textarea id="issueDescription" required minlength="8" maxlength="500" placeholder="Describe what happened and what needs to be checked."></textarea><span class="hint">Do not include sensitive personal information in this demo.</span></div></div><div class="form-actions"><button type="reset" class="btn btn-outline">Clear</button><button type="submit" class="btn btn-primary">Submit issue ↗</button></div></form></div>
<div class="card"><div class="card-head"><div><h2>Issues you've reported</h2><p>Local demo issue log.</p></div><span class="badge blue">${state.issues.filter(i=>i.status!=='Resolved').length} open</span></div>
${state.issues.length?state.issues.slice().reverse().map(i=>`<div class="issue-row"><div class="issue-icon">✳</div><div style="min-width:0"><b>${esc(i.category)}</b><p>${esc(i.description)}</p><div class="row-meta"><span>${esc(i.id)}</span><span>·</span><span>${prettyDate(i.date)}</span><span>${badge(i.status)}</span></div>${i.batch?`<div class="hint" style="margin-top:6px">Related batch: ${esc(i.batch)}</div>`:''}<button class="text-link" style="padding:8px 0 0" onclick="resolveIssue('${esc(i.id)}')">${i.status==='Resolved'?'Resolved ✓':'Mark resolved (demo)'}</button></div></div>`).join(''):'<div class="empty-state">No issues reported. Hopefully it stays that way!</div>'}</div></div>`}
function render(){document.getElementById('view').innerHTML=({dashboard,laundry,cleaning,issues})[currentPage]();bindForms();applyPrefs();updateCustomizeSelection()}
function bindForms(){
let bf=document.getElementById('batchForm');if(bf)bf.addEventListener('submit',e=>{e.preventDefault();let id=document.getElementById('batchId').value.trim().toUpperCase(),submitted=Number(document.getElementById('submittedCount').value);if(state.batches.some(b=>b.id===id)){toast('That batch ID already exists. Choose another.');return}if(!id||submitted<1){toast('Enter a valid batch ID and item count.');return}state.batches.push({id,date:document.getElementById('batchDate').value,submitted,returned:0,status:'In progress',photo:'',note:''});save();toast('Laundry batch saved in this browser.');render()});
let cf=document.getElementById('cleaningForm');if(cf)cf.addEventListener('submit',e=>{e.preventDefault();let r={id:'REQ-'+String(Date.now()).slice(-6),type:document.getElementById('requestType').value,date:document.getElementById('preferredDate').value,time:document.getElementById('preferredTime').value,reason:document.getElementById('requestReason').value.trim(),created:new Date().toISOString().slice(0,10),status:'Pending'};state.requests.push(r);save();toast('Request submitted. Status: Pending review.');render()});
let inf=document.getElementById('issueForm');if(inf)inf.addEventListener('submit',e=>{e.preventDefault();let i={id:'ISS-'+String(Date.now()).slice(-6),category:document.getElementById('issueCategory').value,batch:document.getElementById('issueBatch').value,date:document.getElementById('issueDate').value,description:document.getElementById('issueDescription').value.trim(),status:'Open'};state.issues.push(i);save();toast('Issue recorded in the local demo.');render()})
}
function openBatch(id){let b=state.batches.find(x=>x.id===id);if(!b)return;let dlg=document.getElementById('detailDialog');document.getElementById('dialogContent').innerHTML=`<p class="eyebrow">LAUNDRY BATCH</p><h2>${esc(b.id)}</h2><p>Submitted on ${prettyDate(b.date)}. Check the actual items before confirming.</p><div class="metric-row"><div class="mini-metric"><small>Submitted</small><b>${b.submitted}</b></div><div class="mini-metric"><small>Returned</small><b>${b.returned}</b></div><div class="mini-metric"><small>Status</small><b style="font-size:12px">${esc(b.status)}</b></div></div><div class="field"><label for="returnCount">Number of items returned</label><input id="returnCount" type="number" min="0" max="200" value="${b.returned}"></div><p class="hint">Prototype note: item-level photo matching is not implemented; only optional file selection is supported in the new-batch form.</p><div class="form-actions"><button class="btn btn-outline" onclick="reportBatch('${esc(b.id)}')">Report discrepancy</button><button class="btn btn-primary" onclick="confirmBatch('${esc(b.id)}')">Save return check</button></div>`;dlg.showModal()}
function confirmBatch(id){let b=state.batches.find(x=>x.id===id),n=Number(document.getElementById('returnCount').value);if(!Number.isInteger(n)||n<0||n>b.submitted){toast('Returned count must be between 0 and submitted count.');return}b.returned=n;b.status=n===b.submitted?'Confirmed':n===0?'In progress':'Discrepancy';if(n<b.submitted){state.issues.push({id:'ISS-'+String(Date.now()).slice(-6),category:'Laundry — missing item',batch:id,date:new Date().toISOString().slice(0,10),description:`Return count mismatch: ${n} returned out of ${b.submitted} submitted.`,status:'Open'})}save();document.getElementById('detailDialog').close();toast(n===b.submitted?'Return count saved and confirmed.':'Count saved and discrepancy logged.');render()}
function reportBatch(id){let b=state.batches.find(x=>x.id===id);state.issues.push({id:'ISS-'+String(Date.now()).slice(-6),category:'Laundry — missing item',batch:id,date:new Date().toISOString().slice(0,10),description:`Discrepancy reported for batch ${id}. Please check submitted and returned items.`,status:'Open'});save();document.getElementById('detailDialog').close();toast('Discrepancy logged.');render()}
function updateRequest(id,status){let r=state.requests.find(x=>x.id===id);if(r){r.status=status;save();toast('Demo request status updated.');render()}}
function resolveIssue(id){let i=state.issues.find(x=>x.id===id);if(i){i.status=i.status==='Resolved'?'Open':'Resolved';save();render();toast(i.status==='Resolved'?'Issue marked resolved in demo.':'Issue reopened.')}}
// Student login: sessionStorage requires details again in a fresh tab/session.
const nameForm=document.getElementById('nameForm');
nameForm.addEventListener('submit',e=>{e.preventDefault();const details={name:document.getElementById('visitorName').value.trim(),email:document.getElementById('visitorEmail').value.trim(),hostel:document.getElementById('visitorHostel').value.trim(),room:document.getElementById('visitorRoom').value.trim(),laundryId:document.getElementById('visitorLaundryId').value.trim()};if(Object.values(details).some(v=>!v)){toast('Please complete all student details.');return}setVisitorName(details);render()});
applyPrefs();updateUserDisplay();if(!visitorName){document.getElementById('nameGate').classList.add('visible')}else{document.getElementById('nameGate').classList.remove('visible')}
render();
