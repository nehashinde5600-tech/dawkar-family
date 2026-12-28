import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, getDocs, setDoc, deleteDoc, writeBatch } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app=initializeApp(firebaseConfig), auth=getAuth(app), db=getFirestore(app);
const peopleRef=collection(db,"people");
let people=[], editingId=null, isAdmin=false;
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>crypto.randomUUID();
function childrenOf(id){return people.filter(p=>p.parentId===id).sort((a,b)=>a.name.localeCompare(b.name,"mr"))}
function descendants(id){const out=[];for(const c of childrenOf(id)){out.push(c.id,...descendants(c.id))}return out}
async function load(){const snap=await getDocs(peopleRef);people=snap.docs.map(d=>({id:d.id,...d.data()}));if(!people.length&&isAdmin){await seed();return}render()}
async function seed(){
 const rows=[["आबाजी",null],["जानजी","root"],["माधवराव","root"],["बापूराव","root"],["नानासाहेब","root"],["आण्णासाहेब","root"],["बाजीराव","root"],["भीमराव","root"],["विठ्ठल","bajirao"],["मनोहर","bajirao"],["बंकट","bajirao"],["साहेबराव","manohar"],["कैलास","manohar"],["विलास","manohar"],["महेंद्र","sahebrao"],["वैशाली","sahebrao"],["बंकट","sahebrao"],["आस्था","mahendra"],["अधिरा","mahendra"],["बलवंत","kailas"],["यशवंत","kailas"],["शुभांगी","kailas"],["ओम","vilas"]];
 const ids={root:"root",bajirao:"bajirao",manohar:"manohar",sahebrao:"sahebrao",mahendra:"mahendra",kailas:"kailas",vilas:"vilas"};
 const fixed={"आबाजी":"root","बाजीराव":"bajirao","मनोहर":"manohar","साहेबराव":"sahebrao","महेंद्र":"mahendra","कैलास":"kailas","विलास":"vilas"};
 const batch=writeBatch(db), now=new Date().toISOString();
 rows.forEach(([name,parent],i)=>{const id=fixed[name]||uid();const pid=parent?ids[parent]:null;batch.set(doc(db,"people",id),{name,parentId:pid,generation:pid?1:0,createdAt:now,updatedAt:now})});
 await batch.commit();await load();
}
function render(){
 const root=people.find(p=>!p.parentId);if(!root){$("tree").innerHTML="<p>वंशावळीत root सदस्य नाही.</p>";return}
 const query=$("search").value.trim().toLocaleLowerCase();
 function node(p){const kids=childrenOf(p.id), match=!query||p.name.toLocaleLowerCase().includes(query);const visible=match||descendants(p.id).some(id=>people.find(x=>x.id===id)?.name.toLocaleLowerCase().includes(query));
 if(query&&!visible)return "";
 return `<div class="child-col"><div class="person ${query&&match?"match":""}"><span>${esc(p.name)}</span>${kids.length?`<button class="toggle" data-toggle="${p.id}" aria-label="शाखा उघडा/बंद">−</button>`:""}${isAdmin?`<button data-edit="${p.id}">Edit</button>`:""}</div><div class="children" data-children="${p.id}">${kids.map(node).join("")}</div></div>`}
 $("tree").innerHTML=`<div class="tree-root">${node(root)}</div>`;
 $("tree").querySelectorAll("[data-toggle]").forEach(b=>b.onclick=()=>{const el=$("tree").querySelector(`[data-children="${b.dataset.toggle}"]`);el.classList.toggle("hidden");b.textContent=el.classList.contains("hidden")?"+":"−"});
 $("tree").querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>edit(b.dataset.edit));
 if(isAdmin)renderAdmin();
}
function refreshParentSelect(selected=null){$("parentId").innerHTML=people.slice().sort((a,b)=>a.name.localeCompare(b.name,"mr")).map(p=>`<option value="${p.id}" ${p.id===selected?"selected":""}>${esc(p.name)} (${p.id.slice(0,6)})</option>`).join("")}
function renderAdmin(){refreshParentSelect();$("memberList").innerHTML=people.slice().sort((a,b)=>a.name.localeCompare(b.name,"mr")).map(p=>`<div class="member-row"><span>${esc(p.name)}</span><span><button data-e="${p.id}">Edit</button> <button data-d="${p.id}" class="secondary">Delete</button></span></div>`).join("");$("memberList").querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>edit(b.dataset.e));$("memberList").querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>removeMember(b.dataset.d))}
function edit(id){const p=people.find(x=>x.id===id);if(!p)return;editingId=id;$("memberName").value=p.name;refreshParentSelect(p.parentId);$("formTitle").textContent="सदस्य संपादित करा";$("memberForm").scrollIntoView({behavior:"smooth"})}
$("memberForm").onsubmit=async e=>{e.preventDefault();if(!isAdmin)return;const name=$("memberName").value.trim(),parentId=$("parentId").value||null;if(!name)return;if(editingId&&(parentId===editingId||descendants(editingId).includes(parentId))){alert("सदस्याला स्वतःच्या descendant खाली हलवता येणार नाही.");return}
 const old=people.find(p=>p.id===editingId),id=editingId||uid(),now=new Date().toISOString(),parent=people.find(p=>p.id===parentId);
 const data={name,parentId,generation:parent?(parent.generation||0)+1:0,createdAt:old?.createdAt||now,updatedAt:now};
 await setDoc(doc(db,"people",id),data);editingId=null;$("memberForm").reset();$("formTitle").textContent="नवीन सदस्य जोडा";await load()};
$("clearForm").onclick=()=>{editingId=null;$("memberForm").reset();$("formTitle").textContent="नवीन सदस्य जोडा"};
async function removeMember(id){const p=people.find(x=>x.id===id);if(childrenOf(id).length){alert("या सदस्याला मुले आहेत. आधी प्रत्येक मुलाचे parent योग्य प्रकारे बदला किंवा स्वतंत्रपणे व्यवस्थापित करा. सुरक्षिततेसाठी हा सदस्य delete केला नाही.");return}if(!confirm(`फक्त "${p.name}" हा सदस्य delete करायचा आहे का?`))return;await deleteDoc(doc(db,"people",id));await load()}
$("search").oninput=render;$("adminSearch").oninput=()=>{const q=$("adminSearch").value.toLocaleLowerCase();$("memberList").querySelectorAll(".member-row").forEach(r=>r.classList.toggle("hidden",!r.textContent.toLocaleLowerCase().includes(q)))};
$("expandAll").onclick=()=>document.querySelectorAll(".children").forEach(x=>x.classList.remove("hidden"));
$("collapseAll").onclick=()=>document.querySelectorAll(".children").forEach(x=>{if(x.children.length)x.classList.add("hidden")});
$("print").onclick=()=>window.print();$("loginOpen").onclick=()=>$("loginDialog").showModal();$("closeLogin").onclick=()=>$("loginDialog").close();
$("loginForm").onsubmit=async e=>{e.preventDefault();try{await signInWithEmailAndPassword(auth,$("email").value,$("password").value);$("loginDialog").close();$("loginError").textContent=""}catch(err){$("loginError").textContent="Login अयशस्वी. Email/password तपासा."}};
$("logout").onclick=()=>signOut(auth);
onAuthStateChanged(auth,async user=>{isAdmin=!!user;$("admin").classList.toggle("hidden",!isAdmin);$("loginOpen").classList.toggle("hidden",isAdmin);$("status").textContent=isAdmin?"Admin mode":"Visitor mode · फक्त वाचन";try{await load()}catch(e){$("status").textContent="Firebase error: "+e.message}});
$("exportJson").onclick=()=>{const blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),people},null,2)],{type:"application/json"});download(blob,"dawkar-family-backup.json")};
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href)}
$("importJson").onchange=async e=>{const file=e.target.files[0];if(!file||!isAdmin)return;if(!confirm("सध्याचा संपूर्ण डेटासेट बदलून JSON import करायचा आहे का? आधी backup घेतला आहे का?"))return;try{const data=JSON.parse(await file.text()),arr=data.people;if(!Array.isArray(arr))throw Error("Invalid format");const ids=new Set(arr.map(x=>x.id));for(const p of arr){if(!p.id||!p.name||(p.parentId&&!ids.has(p.parentId)))throw Error("Invalid member or parent reference")}const batch=writeBatch(db);const old=await getDocs(peopleRef);old.docs.forEach(d=>batch.delete(d.ref));arr.forEach(p=>batch.set(doc(db,"people",p.id),{name:p.name,parentId:p.parentId||null,generation:p.generation||0,createdAt:p.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()}));await batch.commit();await load();alert("Import पूर्ण.")}catch(err){alert("Import अयशस्वी: "+err.message)}e.target.value=""};
