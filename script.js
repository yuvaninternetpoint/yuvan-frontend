// script.js - frontend logic (uses Render backend)
const API_BASE = 'https://yuvan-backend.onrender.com/api';

function qs(id){return document.getElementById(id);}
function show(el){el.classList.remove('hidden');el.style.display='block';}
function hide(el){el.classList.add('hidden');el.style.display='none';}

function showSignup(){ hide(qs('loginBox')); show(qs('signupBox')); qs('loginError').classList.add('hidden'); }
function showLogin(){ hide(qs('signupBox')); show(qs('loginBox')); qs('signupError').classList.add('hidden'); }

async function doSignup(){
  const name = qs('su_name').value.trim(), email = qs('su_email').value.trim(), pass = qs('su_pass').value;
  const e = qs('signupError'); e.classList.add('hidden');
  if(!name||!email||!pass){ e.innerText='Fill all fields'; e.classList.remove('hidden'); return; }
  try{
    const res = await fetch(API_BASE + '/signup', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ name, email, pass }) });
    const j = await res.json();
    if(!res.ok){ e.innerText = j.error || j.message || 'Signup failed'; e.classList.remove('hidden'); return; }
    alert('Account created successfully. Please login.');
    showLogin();
  }catch(err){ e.innerText='Network error'; e.classList.remove('hidden'); }
}

async function doLogin(){
  const email = qs('lg_email').value.trim(), pass = qs('lg_pass').value;
  const e = qs('loginError'); e.classList.add('hidden');
  if(!email||!pass){ e.innerText='Fill both fields'; e.classList.remove('hidden'); return; }
  try{
    const res = await fetch(API_BASE + '/login', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ email, pass }) });
    const j = await res.json();
    if(!res.ok){ e.innerText = j.error || j.message || 'Login failed'; e.classList.remove('hidden'); return; }
    // success: j.session.role expected
    const role = j.session && j.session.role ? j.session.role : 'user';
    if(role === 'admin'){ window.location.href = 'admin.html'; return; }
    // store session and go to dashboard
    try{ sessionStorage.setItem('yv_session', JSON.stringify(j.session)); }catch(e){}
    window.location.href = 'dashboard.html';
  }catch(err){ e.innerText='Network or server error: Failed to reach backend'; e.classList.remove('hidden'); }
}

// Dashboard/admin utilities
async function refreshData(){
  // load offers and bills
  try{
    const offersRes = await fetch(API_BASE + '/deals'); const offers = offersRes.ok ? await offersRes.json() : [];
    const offersBox = document.getElementById('offersBox'); if(offersBox){ offersBox.innerHTML = ''; offers.slice(0,6).forEach(o=>{ const d = document.createElement('div'); d.innerHTML = `<strong>${o.title}</strong><div class='small muted'>₹${o.price||''}</div>`; offersBox.appendChild(d); }); }
  }catch(e){ /* ignore */ }

  try{
    const billsRes = await fetch(API_BASE + '/bills'); const bills = billsRes.ok ? await billsRes.json() : [];
    const billsList = document.getElementById('billsList'); if(billsList){ billsList.innerHTML=''; bills.slice(0,10).forEach(b=>{ const div = document.createElement('div'); div.innerText = `${b.id||''} • ${b.type||''} • ₹${b.total||b.amount||0} • ${b.status||b.balance||''}`; billsList.appendChild(div); }); if(!bills.length) billsList.innerText='No bills'; }
  }catch(e){ /* ignore */ }
}

function logout(){ try{ sessionStorage.removeItem('yv_session'); }catch(e){}; window.location.href='index.html'; }

async function payPending(){
  alert('UPI payment flow will open on mobile');
  // placeholder: in real world, call /api/pay to get UPI link then redirect
}

async function doTrack(){
  const id = qs('trackId').value.trim(); if(!id){ qs('trackRes').innerText='Enter tracking ID'; return; }
  try{
    const res = await fetch(API_BASE + '/bills/' + encodeURIComponent(id));
    if(res.status===404){ qs('trackRes').innerText='Not found'; return; }
    const j = await res.json(); qs('trackRes').innerText = `${j.type} • ${j.id} — ${j.status} • Balance ₹${j.balance||0}`;
  }catch(e){ qs('trackRes').innerText='Failed to reach server'; }
}

// Admin actions
async function createDeal(){
  const title = qs('deal_title').value.trim(), price = qs('deal_price').value.trim(), desc = qs('deal_desc').value.trim();
  if(!title) return alert('Title required');
  try{
    const res = await fetch(API_BASE + '/deals', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ title, desc, price }) });
    const j = await res.json(); if(!res.ok) return alert(j.error||'Failed');
    alert('Offer created'); refreshData();
  }catch(e){ alert('Network error'); }
}

async function createBill(){
  const cust = qs('bill_cust').value.trim(), type = qs('bill_type').value.trim(), amount = parseFloat(qs('bill_amount').value||0);
  if(!cust || !type || !amount) return alert('Fill fields');
  try{
    const res = await fetch(API_BASE + '/bills', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ type, customer: cust, items:[{qty:1,rate:amount}], paid:0 }) });
    const j = await res.json(); if(!res.ok) return alert(j.error||'Failed'); alert('Bill created'); refreshData();
  }catch(e){ alert('Network error'); }
}

(function initPage(){
  if(window.location.pathname.endsWith('dashboard.html') || window.location.pathname.endsWith('admin.html')){
    refreshData();
    const s = (sessionStorage.getItem('yv_session')); if(s){ try{ const ss=JSON.parse(s); if(ss.email) qs('custEmail') && (qs('custEmail').innerText = ss.email); }catch(e){} }
  }
})();