const $=s=>document.querySelector(s);
const money=n=>"£"+Number(n).toFixed(2).replace(/\.00$/,"");
const api=async(url,options={})=>{const r=await fetch(url,{headers:{"Content-Type":"application/json"},...options});const d=await r.json().catch(()=>({error:"Unexpected server response"}));if(!r.ok)throw new Error(d.error||"Request failed");return d};
$("#year").textContent=new Date().getFullYear();
$("#menuToggle").addEventListener("click",()=>$("#nav").classList.toggle("open"));
document.querySelectorAll("#nav a").forEach(a=>a.addEventListener("click",()=>$("#nav").classList.remove("open")));
api("/api/config").then(c=>$("#fee").textContent=money(c.fee)).catch(()=>{});
function msg(el,text,type){el.textContent=text;el.className="form-message "+type}
$("#registerForm").addEventListener("submit",async e=>{
 e.preventDefault();const f=new FormData(e.target),data=Object.fromEntries(f.entries());data.acceptedTerms=f.get("acceptedTerms")==="on";
 const box=$("#registerMessage");msg(box,"Submitting your application…","");
 try{const r=await api("/api/register",{method:"POST",body:JSON.stringify(data)});msg(box,r.message+" Application reference: "+r.applicationId,"success");e.target.reset()}
 catch(err){msg(box,err.message,"error")}
});
$("#loginForm").addEventListener("submit",async e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());const box=$("#loginMessage");msg(box,"Signing in…","");
 try{const r=await api("/api/login",{method:"POST",body:JSON.stringify(data)});$("#loginForm").classList.add("hidden");if(r.user.role==="admin")await loadAdmin();else await loadMember();location.hash=r.user.role==="admin"?"adminArea":"memberArea"}
 catch(err){msg(box,err.message,"error")}
});
function tile(label,value){return `<div class="dash-tile"><small>${label}</small><b>${value||"—"}</b></div>`}
async function loadMember(){
 const d=await api("/api/member"),m=d.member;$("#memberArea").classList.remove("hidden");$("#memberWelcome").textContent=`Welcome, ${m.firstName}. Here is your membership overview.`;
 $("#memberDetails").innerHTML=tile("Membership number",m.membershipNo||"Application pending")+tile("Application status",m.status.replace("_"," "))+tile("Payment status",m.paymentStatus)+tile("Country",m.country)+tile("Membership expires",m.expiresAt?new Date(m.expiresAt).toLocaleDateString():"Not active")+tile("Membership type","Regular Member");
 if(m.status==="approved"&&m.paymentStatus==="paid"&&m.expiresAt&&new Date(m.expiresAt)>new Date()){
  const card=$("#digitalCard");card.classList.remove("hidden");$("#downloadCard").classList.remove("hidden");
  card.innerHTML=`<div class="card-brand">SIFC · SNOOPY INTERNATIONAL FAN COMMUNITY</div><div class="card-sub">INDEPENDENT FAN COMMUNITY MEMBERSHIP</div><div class="card-watermark">SIFC</div><div class="card-person"><strong>${escapeHtml(m.firstName+" "+m.lastName)}</strong><span>${escapeHtml(m.country)} · REGULAR MEMBER</span></div><div class="card-number">MEMBERSHIP NO.<b>${escapeHtml(m.membershipNo)}</b><span>VALID UNTIL ${new Date(m.expiresAt).toLocaleDateString()}</span></div>`;
  $("#downloadCard").onclick=()=>downloadCard(m);
 }else{$("#digitalCard").classList.add("hidden");$("#downloadCard").classList.add("hidden")}
}
function escapeHtml(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function downloadCard(m){
 const name=escapeHtml(m.firstName+" "+m.lastName),country=escapeHtml(m.country),no=escapeHtml(m.membershipNo),exp=new Date(m.expiresAt).toLocaleDateString();
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1010" height="640"><defs><linearGradient id="g"><stop stop-color="#0a1e3a"/><stop offset="1" stop-color="#174d7b"/></linearGradient></defs><rect width="1010" height="640" rx="35" fill="url(#g)"/><rect x="8" y="8" width="994" height="624" rx="30" fill="none" stroke="#c9a45c" stroke-width="5"/><text x="65" y="100" fill="white" font-family="Arial" font-size="30" font-weight="bold">SIFC · SNOOPY INTERNATIONAL FAN COMMUNITY</text><text x="65" y="140" fill="#b9d8ed" font-family="Arial" font-size="18" letter-spacing="4">INDEPENDENT FAN COMMUNITY MEMBERSHIP</text><text x="65" y="390" fill="white" font-family="Arial" font-size="48" font-weight="bold">${name}</text><text x="65" y="445" fill="#c7d9e8" font-family="Arial" font-size="25">${country} · REGULAR MEMBER</text><text x="65" y="535" fill="#c7d9e8" font-family="Arial" font-size="20">MEMBERSHIP NO.  ${no}</text><text x="945" y="535" fill="#c7d9e8" font-family="Arial" font-size="20" text-anchor="end">VALID UNTIL ${exp}</text><text x="945" y="590" fill="#e0c27d" font-family="Arial" font-size="17" text-anchor="end">INDEPENDENT FAN COMMUNITY · NOT AN OFFICIAL PEANUTS CARD</text></svg>`;
 const blob=new Blob([svg],{type:"image/svg+xml"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="SIFC-membership-card.svg";a.click();URL.revokeObjectURL(url);
}
async function loadAdmin(){
 const d=await api("/api/admin/overview");$("#adminArea").classList.remove("hidden");
 $("#adminStats").innerHTML=`<div class="stat-tile"><small>Total applications</small><b>${d.stats.total}</b></div><div class="stat-tile"><small>Pending review</small><b>${d.stats.pending}</b></div><div class="stat-tile"><small>Active members</small><b>${d.stats.active}</b></div>`;
 $("#applicationsBody").innerHTML=d.applications.map(a=>`<tr><td>${escapeHtml(a.firstName+" "+a.lastName)}<br><small>${escapeHtml(a.email)}</small></td><td>${escapeHtml(a.country)}</td><td>${escapeHtml(a.status)}</td><td>${escapeHtml(a.paymentStatus)}</td><td>${a.status==="pending_review"?`<button class="approve" data-action="approve" data-id="${a.id}">Approve</button><button class="reject" data-action="reject" data-id="${a.id}">Reject</button>`:""}${a.status==="approved"&&a.paymentStatus!=="paid"?`<button class="paid" data-action="paid" data-id="${a.id}">Confirm payment</button>`:""}</td></tr>`).join("")||"<tr><td colspan='5'>No applications yet.</td></tr>";
}
$("#applicationsBody").addEventListener("click",async e=>{
 const b=e.target.closest("button[data-action]");if(!b)return;const id=b.dataset.id,action=b.dataset.action;
 if(action==="paid"&&!confirm("Confirm that you have independently verified this payment?"))return;
 try{await api(`/api/admin/application/${id}/${action==="paid"?"mark-paid":action}`,{method:"POST",body:"{}"});await loadAdmin()}catch(err){alert(err.message)}
});
async function logout(){await api("/api/logout",{method:"POST",body:"{}"});location.reload()}
$("#logoutBtn").addEventListener("click",logout);$("#adminLogout").addEventListener("click",logout);
(async()=>{try{const {user}=await api("/api/me");if(user?.role==="member"){ $("#loginForm").classList.add("hidden");await loadMember()}else if(user?.role==="admin"){$("#loginForm").classList.add("hidden");await loadAdmin()}}catch(e){}})();
