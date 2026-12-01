/* Colour of 2027 · the ballot behind doors 15, 18 and 21.
   Votes go to the vote counter in your Google Sheet (SITE.poll). Counts stay private: only admin.html shows them.
   ?preview sends test votes, which are kept apart and never counted. */

const COTY = [
 {id:"aqu",name:"Aqua Splash",by:"Pantone · Colour of the Year 2027",hex:"#85CED1"},
 {id:"chi",name:"Chili Pepper",by:"Pantone · runway",hex:"#9B1B30"},
 {id:"ani",name:"Anise Flower",by:"Pantone · runway",hex:"#F1E3A8"},
 {id:"lum",name:"Luminous Blue",by:"WGSN × Coloro",hex:"#2A4FBF"},
 {id:"ros",name:"Rose Earth",by:"Graham & Brown",hex:"#C19A8B"},
 {id:"web",name:"Webster Green",by:"Benjamin Moore",hex:"#4C7A5A"},
 {id:"lav",name:"Lavender Oil",by:"Pantone · runway",hex:"#B3A5C4"},
 {id:"dee",name:"Deep Rooted",by:"Dutch Boy",hex:"#A4532F"},
 {id:"sag",name:"Soulful Sage",by:"Dulux",hex:"#B4BFA1"},
 {id:"mar",name:"Marle",by:"Little Greene",hex:"#8B6F5C"},
 {id:"pow",name:"Powder Blue",by:"Chroma pick",hex:"#B7D8EA"},
 {id:"dog",name:"Pale Dogwood",by:"Chroma pick",hex:"#E6B8C7"}];
const RESULTS = {r1:18, r2:21, r3:26};   // the door where each round's result appears
const ROUNDNAME = {r1:"Round 1 of 3", r2:"Round 2 of 3", r3:"The final"};

const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store = {get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function voter(){let v=store.get("chromaVoter");
  if(!v){v=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,14));store.set("chromaVoter",v)}return v}
const VKEY = r => `chromaVoted_${r}${PREVIEW?"_test":""}`;
const whenCET = t => new Date(t).toLocaleString("en-GB",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"Europe/Warsaw"});

let PST=null, PAT=0;
async function pollState(fresh){
  if(!fresh&&PST&&Date.now()-PAT<20000)return PST;
  const j=await (await fetch(SITE.poll+"?a=state",{cache:"no-store"})).json();
  if(!j.ok)throw new Error("state");PST=j;PAT=Date.now();return j}
function ballot(st,r){const f=st.rounds[r].field;if(!f)return null;
  return f.map(id=>id==="wild"?(st.wild&&{id,name:st.wild.name,by:st.wild.by?`Suggested by ${st.wild.by}`:"Community wildcard",hex:st.wild.hex,wild:1}):COTY.find(c=>c.id===id)).filter(Boolean)}

const pollMount = d => `<div class="poll" id="poll"><div class="pload"><i></i><i></i><i></i></div></div>`;

async function pollFill(d){
  const el=$("poll"),r=d.poll;if(!el)return;
  let st;try{st=await pollState()}catch(e){
    el.innerHTML=`<div class="pmsg"><b>The ballot didn't load</b>Check your connection and try again.<button class="pbtn" id="pretry">Try again</button></div>`;
    $("pretry").onclick=()=>{el.innerHTML=`<div class="pload"><i></i><i></i><i></i></div>`;PST=null;pollFill(d)};return}
  if($("poll")!==el)return;   // the door was closed while loading
  const R=st.rounds[r],list=ballot(st,r),mine=store.get(VKEY(r)),res=DOORS.find(x=>x.d===RESULTS[r]);
  const t=PREVIEW?R.opens:st.now;
  const resLine=`${r==="r3"?"The winner is revealed":"Results open"} behind Door ${pad(res.d)} on ${dayLabel(res.d)} at ${SITE.opensAt}`;
  if(mine)return sealed(el,mine,r,resLine,false);
  if(t>=R.closes)return el.innerHTML=`<div class="pmsg"><span class="pk">${ROUNDNAME[r]}</span><b>Voting has closed</b>Thank you to everyone who voted. ${resLine}.</div>`;
  if(t<R.opens||!list)return el.innerHTML=`<div class="pmsg"><span class="pk">${ROUNDNAME[r]}</span><b>The ballot is nearly ready</b>Counting the last round. Check back in a few minutes.</div>`;

  const need=R.picks,sel=[];
  el.innerHTML=`<div class="phead"><span class="pk">${ROUNDNAME[r]} · Colour of 2027</span><h3>${need>1?"Pick your two favourites":r==="r3"?"Choose the Colour of 2027":"Pick your one favourite"}</h3>
      <p>Voting closes ${whenCET(R.closes)} Gliwice time.</p></div>
    ${PREVIEW?`<div class="ptest">${st.test?"Test vote · kept apart, never counted":"Preview · turn on test votes in admin.html to try voting"}</div>`:""}
    <div class="pgrid n${list.length}">${list.map((c,i)=>`<button class="pc" data-pick="${c.id}" style="--c:${c.hex};--ci:${lum(c.hex)>.5?"#1F2840":"#fff"};animation-delay:${80+i*40}ms" aria-pressed="false">
      <span class="pcol"><em>${r==="r3"?"ABC"[i]:pad(i+1)}</em><i class="tick" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg></i>${c.wild?`<s>Wildcard</s>`:""}</span>
      <b>${esc(c.name)}</b><small>${esc(c.by)}</small></button>`).join("")}</div>
    ${r==="r1"?`<details class="pwild"><summary><span class="pw-dot"></span>Missing a colour? Suggest a wildcard<span class="pw-op">optional</span></summary>
      <div class="pw-body"><label class="pw-sw"><input type="color" id="wHex" value="#B9866F"><span>Tap to pick it</span></label>
        <input id="wName" maxlength="40" placeholder="Its name, e.g. Mulled Plum" autocomplete="off">
        <input id="wBy" maxlength="40" placeholder="Your Threads @handle, for the credit" autocomplete="off" autocapitalize="off">
        <p class="hint">The most-suggested colour joins round 2 on 18 December as the wildcard, credited to the first person who suggested it.</p></div></details>`:""}
    <button class="cast" id="cast" disabled>${need>1?"Choose two colours":"Choose a colour"}</button>
    <p class="hint pfoot">One vote per person. The counts stay secret until the results post.</p>`;

  let touched=false;const wh=$("wHex");if(wh)wh.addEventListener("input",()=>{touched=true;wh.parentNode.classList.add("set");wh.nextElementSibling.textContent=wh.value.toUpperCase()});
  const cast=$("cast"),btns=[...el.querySelectorAll(".pc")];
  const sync=()=>{btns.forEach(b=>{const on=sel.includes(b.dataset.pick);b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
    el.querySelector(".pgrid").classList.toggle("full",sel.length===need);
    const left=need-sel.length;cast.disabled=!!left||(PREVIEW&&!st.test);
    cast.textContent=left?(need>1&&left===1?"Choose one more":need>1?"Choose two colours":"Choose a colour"):`Cast my vote for ${sel.map(id=>list.find(c=>c.id===id).name).join(" + ")}`};
  btns.forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.pick,i=sel.indexOf(id);
    if(i>=0)sel.splice(i,1);else{sel.push(id);if(sel.length>need)sel.shift()}   // a third pick swaps out the oldest
    b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");sync()}));
  cast.addEventListener("click",async()=>{
    const wn=$("wName")?$("wName").value.trim():"",wild=wn?{name:wn,hex:touched?wh.value:"",handle:$("wBy").value.trim()}:null;
    cast.disabled=true;cast.classList.add("busy");cast.textContent="Sealing your vote…";
    let j;try{j=await (await fetch(SITE.poll,{method:"POST",body:JSON.stringify({a:"vote",r,v:voter(),picks:sel,wild,test:PREVIEW})})).json()}catch(e){j={ok:false,err:"net"}}
    cast.classList.remove("busy");
    if(j.ok||j.err==="voted"){const m={picks:sel.map(id=>{const c=list.find(x=>x.id===id);return{name:c.name,hex:c.hex}}),wild:j.ok?wild:null,again:!j.ok};
      store.set(VKEY(r),m);return sealed(el,m,r,resLine,true)}
    const why={closed:"Voting has just closed.",notyet:"This round hasn't opened yet.",notest:"Test votes are off. Turn them on in admin.html.",bad:"Something didn't add up. Please pick again.",net:"Couldn't reach the ballot. Check your connection."}[j.err]||"Something went wrong.";
    toast(why);sync()});
  sync()}

function sealed(el,m,r,resLine,fresh){
  const P=m.picks||[];
  el.innerHTML=`<div class="psealed${fresh?" fresh":""}">
    <div class="seal"><div class="orbs">${P.map((c,i)=>`<i style="background:${c.hex};--i:${i}"></i>`).join("")}</div><span class="wax">✦</span></div>
    <span class="pk">${ROUNDNAME[r]} · ${m.again?"you've already voted":"your vote is in"}</span>
    <h3>${P.map(c=>esc(c.name)).join(" <em>+</em> ")}</h3>
    ${m.wild?`<p>Wildcard suggestion: <b>${esc(m.wild.name)}</b>${m.wild.hex?` <i class="wd" style="background:${m.wild.hex}"></i>`:""}</p>`:""}
    <p>${resLine}.</p>${PREVIEW?`<button class="pbtn" id="preset">Reset test vote</button>`:""}</div>`;
  if($("preset"))$("preset").onclick=()=>{try{localStorage.removeItem(VKEY(r))}catch(e){}pollFill(DOORS.find(x=>x.poll===r))};
  if(fresh&&!matchMedia("(prefers-reduced-motion: reduce)").matches){const box=el.querySelector(".psealed"),cols=P.map(c=>c.hex).concat(["#C99A44","#E3C98F"]);
    for(let i=0;i<34;i++){const s=document.createElement("b");s.className="flake";
      s.style.cssText=`left:${50+(Math.random()-.5)*20}%;background:${cols[i%cols.length]};--dx:${(Math.random()-.5)*340}px;--dy:${-60-Math.random()*150}px;--r:${Math.random()*720-360}deg;animation-delay:${Math.random()*120}ms;${i%3?"":"border-radius:50%;"}`;
      box.appendChild(s);setTimeout(()=>s.remove(),1900)}}
}
