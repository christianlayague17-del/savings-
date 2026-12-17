const $ = id => document.getElementById(id);
const peso = n => "₱" + n.toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2});
const total = () => state.entries.reduce((t,e)=>t+(e.type==="in"?e.amt:-e.amt),0);
let state = {goalName:"",goalAmt:0,entries:[]};

try { const s = localStorage.getItem("channbot"); if (s) state = JSON.parse(s); } catch(e){}
function save(){ try { localStorage.setItem("channbot", JSON.stringify(state)); } catch(e){} }

function render(){
  const t = total();
  $("saved").textContent = peso(t);
  renderW();
  const pct = state.goalAmt>0 ? Math.max(0,Math.min(100,t/state.goalAmt*100)) : 0;
  $("fill").style.width = pct+"%";
  $("goalText").textContent = state.goalAmt>0
    ? `${Math.round(pct)}% of ${peso(state.goalAmt)}${state.goalName?" for "+state.goalName:""}`
    : "Set a goal to track your progress.";
  const list = $("list"); list.innerHTML = "";
  if(!state.entries.length){ list.innerHTML = '<li class="empty">No entries yet. Add your first one above.</li>'; return; }
  state.entries.slice().reverse().forEach(e=>{
    const li = document.createElement("li");
    const l = document.createElement("span");
    l.textContent = (e.memo || (e.type==="in"?"Money added":"Money taken out")) + " · " + e.date;
    const r = document.createElement("span");
    r.className = e.type; r.textContent = (e.type==="in"?"+":"−") + peso(e.amt);
    li.append(l,r); list.append(li);
  });
}

$("saveGoal").onclick = ()=>{
  const a = parseFloat($("goalAmt").value);
  if(!(a>0)) return;
  state.goalName = $("goalName").value.trim(); state.goalAmt = a; save(); render();
};
$("add").onclick = ()=>{
  const a = parseFloat($("amt").value), type = "in";
  if(!(a>0)){ $("msg").textContent = "Enter an amount greater than zero."; return; }
  $("msg").textContent = "";
  state.entries.push({type,amt:a,memo:$("memo").value.trim(),date:stamp()});
  $("amt").value = ""; $("memo").value = ""; save(); render();
};
$("reset").onclick = ()=>{
  if(!$("reset").dataset.sure){ $("reset").dataset.sure="1"; $("reset").textContent="Tap again to confirm"; return; }
  state = {goalName:"",goalAmt:0,entries:[]}; save(); render();
  delete $("reset").dataset.sure; $("reset").textContent="Clear all data";
};
render();

/* Growth calculator */
function project(start, daily, rate, days){
  let b = start; const r = rate/100/365;
  for(let i=0;i<days;i++){ b = b*(1+r) + daily; }
  return b;
}
function calc(){
  const s = Math.max(0, parseFloat($("cStart").value)||0);
  const d = Math.max(0, parseFloat($("cDaily").value)||0);
  const r = Math.max(0, parseFloat($("cRate").value)||0);
  $("cMsg").textContent = r > 15 ? "Rates above 15% a year are very unusual. Be careful with any account that promises this." : "";
  let rows = '<thead><tr><th>After</th><th>You add</th><th>Interest</th><th>Total</th></tr></thead><tbody>';
  [["30 days",30],["6 months",182],["1 year",365]].forEach(([label,days])=>{
    const total = project(s,d,r,days), put = s + d*days;
    rows += `<tr><td>${label}</td><td>${peso(put)}</td><td class="gain">${peso(total-put)}</td><td>${peso(total)}</td></tr>`;
  });
  $("cOut").innerHTML = rows + "</tbody>";
}
["cStart","cDaily","cRate"].forEach(id => $(id).addEventListener("input", calc));
calc();

/* Withdrawals */
function stamp(){
  return new Date().toLocaleString("en-PH",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
}
function renderW(){
  $("avail").textContent = peso(total());
  const list = $("wList"); list.innerHTML = "";
  const outs = state.entries.filter(e=>e.type==="out").reverse();
  if(!outs.length){ list.innerHTML = '<li class="empty">No withdrawals yet.</li>'; return; }
  outs.forEach(e=>{
    const li = document.createElement("li");
    const l = document.createElement("span");
    l.textContent = (e.memo || "Withdrawal") + " · to " + (e.to || "Cash") + (e.ref ? " · Ref " + e.ref : "") + " · " + e.date;
    const r = document.createElement("span");
    r.className = "out"; r.textContent = "−" + peso(e.amt);
    li.append(l,r); list.append(li);
  });
}
$("wBtn").onclick = ()=>{
  const a = parseFloat($("wAmt").value);
  if(!(a>0)){ $("wMsg").textContent = "Enter an amount greater than zero."; return; }
  if(a>total()){ $("wMsg").textContent = "You can't withdraw more than you've saved (" + peso(total()) + ")."; return; }
  $("wMsg").textContent = "";
  state.entries.push({type:"out",amt:a,memo:$("wMemo").value.trim(),to:$("wTo").value,ref:$("wRef").value.trim(),date:stamp()});
  $("wAmt").value = ""; $("wMemo").value = ""; $("wRef").value = ""; save(); render();
};
render();