import re,sys
s=open('src/page.html').read()
def rep(a,b,all_=False):
    global s
    if a not in s: print('MISSING:',a[:90]);sys.exit(1)
    s=s.replace(a,b) if all_ else s.replace(a,b,1)

# ---------- helpers ----------
rep("/* ===================== STATE & SUPABASE ===================== */","""/* ===================== NEGARA, ID, CENTANG BIRU ===================== */
const COUNTRIES=[['ID','Indonesia','62','🇮🇩'],['MY','Malaysia','60','🇲🇾'],['SG','Singapura','65','🇸🇬'],['BN','Brunei','673','🇧🇳'],['TL','Timor Leste','670','🇹🇱'],['TH','Thailand','66','🇹🇭'],['PH','Filipina','63','🇵🇭'],['VN','Vietnam','84','🇻🇳'],['KH','Kamboja','855','🇰🇭'],['LA','Laos','856','🇱🇦'],['MM','Myanmar','95','🇲🇲'],['IN','India','91','🇮🇳'],['PK','Pakistan','92','🇵🇰'],['BD','Bangladesh','880','🇧🇩'],['LK','Sri Lanka','94','🇱🇰'],['NP','Nepal','977','🇳🇵'],['CN','Tiongkok','86','🇨🇳'],['HK','Hong Kong','852','🇭🇰'],['TW','Taiwan','886','🇹🇼'],['JP','Jepang','81','🇯🇵'],['KR','Korea Selatan','82','🇰🇷'],['AU','Australia','61','🇦🇺'],['NZ','Selandia Baru','64','🇳🇿'],['SA','Arab Saudi','966','🇸🇦'],['AE','Uni Emirat Arab','971','🇦🇪'],['QA','Qatar','974','🇶🇦'],['KW','Kuwait','965','🇰🇼'],['TR','Turki','90','🇹🇷'],['EG','Mesir','20','🇪🇬'],['NG','Nigeria','234','🇳🇬'],['ZA','Afrika Selatan','27','🇿🇦'],['GB','Inggris','44','🇬🇧'],['DE','Jerman','49','🇩🇪'],['FR','Prancis','33','🇫🇷'],['NL','Belanda','31','🇳🇱'],['ES','Spanyol','34','🇪🇸'],['IT','Italia','39','🇮🇹'],['RU','Rusia','7','🇷🇺'],['US','Amerika Serikat','1','🇺🇸'],['CA','Kanada','1','🇨🇦'],['MX','Meksiko','52','🇲🇽'],['BR','Brasil','55','🇧🇷']];
const ctry=c=>COUNTRIES.find(x=>x[0]===c)||COUNTRIES[0];
const dialOf=c=>ctry(c)[2];
const dispId=p=>!p?'':/^\\d+$/.test(p.user_code)?'+'+dialOf(p.country||'ID')+p.user_code:p.user_code;
const VB='<svg viewBox="0 0 24 24" width="15" height="15" role="img" aria-label="Terverifikasi" style="vertical-align:-2px;margin-left:3px;flex:none"><circle cx="12" cy="12" r="11" fill="#1d9bf0"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const vb=p=>p&&p.verified?VB:'';
const ADMIN_NAME='gramchat.id';
function idq(q){q=String(q||'').trim().replace(/^\\+/,'');if(/^alygoat$/i.test(q))return 'GRAMCHAT';
  if(!/^\\d{6,}$/.test(q))return null;
  for(const d of [...new Set(COUNTRIES.map(c=>c[2]))].sort((a,b)=>b.length-a.length))if(q.startsWith(d)&&q.length-d.length===6)return q.slice(d.length);
  return q}
function normWa(v,c){let d=String(v||'').replace(/\\D/g,'');if(!d)return '';const dl=dialOf(c);if(d.startsWith('0'))d=dl+d.slice(1);else if(!d.startsWith(dl))d=dl+d;return d}

/* ===================== STATE & SUPABASE ===================== */""")

# ---------- id queries ----------
rep("if(/^\\d{6,}$/.test(q))users=(await sb.from('profiles').select('*').eq('user_code',q)).data||[];","if(idq(q))users=(await sb.from('profiles').select('*').eq('user_code',idq(q))).data||[];")
rep("const {data}=/^\\d+$/.test(q)?await sb.from('profiles').select('*').eq('user_code',q):await sb.from('profiles').select('*').ilike('username',`%${q}%`).limit(8);","const {data}=idq(q)?await sb.from('profiles').select('*').eq('user_code',idq(q)):await sb.from('profiles').select('*').ilike('username',`%${q}%`).limit(8);")
rep("const {data}=/^\\d+$/.test(q)?await sb.from('profiles').select('*').eq('user_code',q):await sb.from('profiles').select('*').eq('username',q);","const {data}=idq(q)?await sb.from('profiles').select('*').eq('user_code',idq(q)):await sb.from('profiles').select('*').eq('username',q);")
rep("const {data}=/^\\d{6,}$/.test(q)?await sb.from('profiles').select('*').eq('user_code',q):await sb.from('profiles').select('*').ilike('username',`%${q}%`).limit(3);","const {data}=idq(q)?await sb.from('profiles').select('*').eq('user_code',idq(q)):await sb.from('profiles').select('*').ilike('username',`%${q}%`).limit(3);")
rep(".eq('user_code',e.dataset.code).maybeSingle()",".eq('user_code',idq(e.dataset.code)||e.dataset.code).maybeSingle()")
rep("u.username.includes(q)||u.user_code.includes(q)","u.username.includes(q)||u.user_code.toLowerCase().includes(q)||dispId(u).toLowerCase().includes(q)")
rep("const mm=m.body.match(/ID GRAMCHAT: (\\d+)/);","const mm=m.body.match(/ID GRAMCHAT: ([+\\w]+)/);")
# display of ids
rep("ID ${u.user_code}","ID ${dispId(u)}",True)
rep("ID GRAMCHAT: ${u.user_code}","ID GRAMCHAT: ${dispId(u)}")
rep("ID ${me.user_code}","ID ${dispId(me)}",True) if "ID ${me.user_code}" in s else None
rep("navigator.clipboard.writeText(me.user_code)","navigator.clipboard.writeText(dispId(me))",True)
rep("ID pengguna: <b>${me.user_code}</b>","ID pengguna: <b>${dispId(me)}</b>")
# admin username
rep("P[c.id]?.username!=='admin_gochat'","P[c.id]?.username!==ADMIN_NAME")
rep("Auto-Bot @admin_gochat","Auto-Bot @${ADMIN_NAME}")
rep("Chat @admin_gochat","Chat @${ADMIN_NAME}")
rep(".eq('username','admin_gochat').maybeSingle();if(!data)return toast('Akun @admin_gochat belum terdaftar')",".eq('username',ADMIN_NAME).maybeSingle();if(!data)return toast('Akun admin belum tersedia')")

# ---------- badges ----------
rep("<b>@${esc(u.username)}</b>","<b>@${esc(u.username)}${vb(u)}</b>",True)
rep("${esc(c.type==='u'?nameOf(c.id):pr.name)}</b>","${esc(c.type==='u'?nameOf(c.id):pr.name)}${c.type==='u'?vb(pr):''}${pins().includes(c.key)?' 📌':''}</b>")
rep("<b>${esc(nameOf(c.id))}</b><div class=\"muted\" id=\"sub\">${esc(seenText(u))}</div>","<b>${esc(nameOf(c.id))}${vb(u)}</b><div class=\"muted\" id=\"sub\">${esc(seenText(u))}</div>")
rep("${esc(c?.alias||u.username)}</h3>","${esc(c?.alias||u.username)}${vb(u)}</h3>")
rep("`<div class=\"who\" data-p=\"${m.sender_id}\">${esc(nameOf(m.sender_id))}</div>`","`<div class=\"who\" data-p=\"${m.sender_id}\">${esc(nameOf(m.sender_id))}${vb(P[m.sender_id])}</div>`")
rep("<b>${esc(nameOf(m.user_id))}</b>","<b>${esc(nameOf(m.user_id))}${vb(P[m.user_id])}</b>")
rep("<h3 style=\"margin:8px 0 0\">@${esc(me.username)}</h3>","<h3 style=\"margin:8px 0 0\">@${esc(me.username)}${vb(me)}</h3>")

# ---------- register: country ----------
rep('<div class="f"><label>Password</label><div class="pw"><input id="rP"','<div class="f"><label>Negara</label><select id="rCtry"></select><div class="muted" id="rIdPrev"></div></div>\n  <div class="f"><label>Password</label><div class="pw"><input id="rP"')
rep("function authInit(){\n  eyes();","function authInit(){\n  eyes();\n  $('#rCtry').innerHTML=COUNTRIES.map(c=>`<option value=\"${c[0]}\">${c[3]} ${c[1]} (+${c[2]})</option>`).join('');\n  const idp=()=>{$('#rIdPrev').textContent='ID kamu akan berbentuk +'+dialOf($('#rCtry').value)+'xxxxxx'};$('#rCtry').onchange=idp;idp();")
rep("options:{data:{username:u}}","options:{data:{username:u,country:$('#rCtry').value}}")
rep("const {data,error}=await sb.auth.signUp({email:EM(u),password:pw,","const {data,error}=await sb.auth.signUp({email:EM(u),password:pw,")
# ---------- locks & pins ----------
rep("function chatList(){","""const pins=()=>(me?.privacy?.pins)||[],locks=()=>(me?.privacy?.locks)||[];
S.unlocked=new Set();
async function setPriv(o){const np={...(me.privacy||{}),...o};const {error}=await sb.from('profiles').update({privacy:np}).eq('id',me.id);if(error){toast(error.message);return false}me.privacy=np;return true}
async function pinHash(pin){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('gcpin:'+me.id+':'+pin));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function askPin(title){return new Promise(res=>{
  modal(`<h3>${esc(title)}</h3><input id="pinI" type="password" inputmode="numeric" maxlength="6" placeholder="PIN 4-6 angka" autocomplete="off"><div id="pinE" class="err"></div><div class="row" style="margin-top:10px"><button class="btn" id="pinOk">OK</button><button class="btn ghost" id="pinNo">Batal</button></div>`);
  const done=v=>{closeModal();res(v)};
  $('#pinOk').onclick=()=>{const v=$('#pinI').value;if(!/^\\d{4,6}$/.test(v)){$('#pinE').textContent='PIN harus 4-6 angka';return}done(v)};
  $('#pinNo').onclick=()=>done(null);$('#pinI').onkeydown=e=>{if(e.key==='Enter')$('#pinOk').click()};
  $('#modal').onclick=e=>{if(e.target.id==='modal')done(null)};setTimeout(()=>$('#pinI')&&$('#pinI').focus(),60)})}
async function verifyPin(title){
  if(!me.privacy?.pinh){const a=await askPin('Buat PIN kunci chat (4-6 angka)');if(!a)return false;const b=await askPin('Ulangi PIN');if(a!==b){toast('PIN tidak sama');return false}
    if(!(await setPriv({pinh:await pinHash(a)})))return false;return true}
  const v=await askPin(title||'Masukkan PIN');if(!v)return false;if(await pinHash(v)!==me.privacy.pinh){toast('PIN salah');return false}return true}
async function toggleLock(k){const L=locks();
  if(L.includes(k)){if(!(await verifyPin('PIN untuk membuka kunci chat')))return;if(await setPriv({locks:L.filter(x=>x!==k)})){S.unlocked.delete(k);toast('Kunci chat dilepas')}}
  else{if(!me.privacy?.pinh&&!(await verifyPin()))return;if(await setPriv({locks:[...locks(),k]})){S.unlocked.add(k);toast('Chat dikunci')}}
  renderSide();if(S.cur)openHead()}
async function togglePin(k){const P_=pins();
  if(P_.includes(k)){if(await setPriv({pins:P_.filter(x=>x!==k)}))toast('Semat dilepas')}
  else{if(P_.length>=5)return toast('Maksimal 5 chat yang bisa disematkan');if(await setPriv({pins:[...P_,k]}))toast('Chat disematkan')}
  renderSide();if(S.cur)openHead()}
window.changePin=async()=>{if(me.privacy?.pinh&&!(await verifyPin('PIN lama')))return;const a=await askPin('PIN baru (4-6 angka)');if(!a)return;const b=await askPin('Ulangi PIN baru');if(a!==b)return toast('PIN tidak sama');if(await setPriv({pinh:await pinHash(a)}))toast('PIN diperbarui')};
function chatList(){""")
rep(".filter(c=>c.type==='u'?!!P[c.id]:!!S.groups[c.id]).sort((a,b)=>b.t-a.t);",".filter(c=>c.type==='u'?!!P[c.id]:!!S.groups[c.id]).sort((a,b)=>{const pn=pins(),x=pn.indexOf(a.key),y=pn.indexOf(b.key);if(x>=0||y>=0){if(x<0)return 1;if(y<0)return -1;return x-y}return b.t-a.t});")
rep("<span class=\"muted ell sp\">${esc(preview(c.last))}</span>","<span class=\"muted ell sp\">${locks().includes(c.key)?'🔒 Chat terkunci':esc(preview(c.last))}</span>")
rep("(c.last&&!c.last.deleted&&(c.last.body||'').toLowerCase().includes(q))","(c.last&&!c.last.deleted&&!locks().includes(c.key)&&(c.last.body||'').toLowerCase().includes(q))")
rep("it.oncontextmenu=e=>{e.preventDefault();ctx(e,[['🗑️ Hapus chat',()=>delChat(k)]])};","it.oncontextmenu=e=>{e.preventDefault();ctx(e,[[pins().includes(k)?'📌 Lepas semat':'📌 Sematkan',()=>togglePin(k)],[locks().includes(k)?'🔓 Buka kunci':'🔒 Kunci chat',()=>toggleLock(k)],['🗑️ Hapus chat',()=>delChat(k)]])};")
rep("async function openChat(k){\n  closeModal();","async function openChat(k){\n  closeModal();\n  if(S.cur&&S.cur.key!==k)S.unlocked.delete(S.cur.key);\n  if(locks().includes(k)&&!S.unlocked.has(k)){if(!(await verifyPin('Chat terkunci. Masukkan PIN')))return;S.unlocked.add(k)}\n  ")
rep("function closeChat(){S.cur=null;","function closeChat(){if(S.cur)S.unlocked.delete(S.cur.key);S.cur=null;")
rep("act=`<button class=\"btn sm ghost\" id=\"hc\">📞</button><button class=\"btn sm ghost\" id=\"hv\">🎥</button><button class=\"btn sm ghost\" id=\"hs\">🔍</button>`;","act=`<button class=\"btn sm ghost\" id=\"hc\">📞</button><button class=\"btn sm ghost\" id=\"hv\">🎥</button><button class=\"btn sm ghost\" id=\"hs\">🔍</button>`+LK;")
rep("act=`<button class=\"btn sm ghost\" id=\"hs\">🔍</button>`;$('#chInfo').onclick=()=>groupInfo(c.id);}","act=`<button class=\"btn sm ghost\" id=\"hs\">🔍</button>`+LK;$('#chInfo').onclick=()=>groupInfo(c.id);}")
rep("function openHead(){\n  const c=S.cur;if(!c)return;let h,act='';","function openHead(){\n  const c=S.cur;if(!c)return;let h,act='';\n  const LK=`<button class=\"btn sm ${pins().includes(c.key)?'':'ghost'}\" id=\"hp\" title=\"Sematkan\">📌</button><button class=\"btn sm ${locks().includes(c.key)?'':'ghost'}\" id=\"hl\" title=\"Kunci chat\">🔒</button>`;")
rep("  $('#hs').onclick=()=>{const q=prompt","  $('#hp').onclick=()=>togglePin(c.key);$('#hl').onclick=()=>toggleLock(c.key);\n  $('#hs').onclick=()=>{const q=prompt")
rep("const who=nameOf(m.sender_id),txt=m.kind==='text'?m.body.slice(0,80):'['+m.kind+']';","const lk=locks().includes(keyOf(m));const who=lk?'Chat terkunci':nameOf(m.sender_id),txt=lk?'Pesan baru':(m.kind==='text'?m.body.slice(0,80):'['+m.kind+']');")
rep("<div class=\"sw\"><span>Yang dapat mengirim pesan</span>","<div class=\"sw\"><span>PIN kunci chat</span><button class=\"btn sm ghost\" onclick=\"changePin()\">${me.privacy?.pinh?'Ubah PIN':'Buat PIN'}</button></div>\n  <div class=\"sw\"><span>Yang dapat mengirim pesan</span>")
# ---------- profile pane: country + WA ----------
rep("<div class=\"f\"><label>Foto profil</label><input id=\"pf\"","""<div class="f"><label>Negara (tidak bisa diubah)</label><input value="${esc(ctry(me.country||'ID')[3]+' '+ctry(me.country||'ID')[1]+' (+'+dialOf(me.country||'ID')+')')}" disabled></div>
  <div class="f"><label>Nomor WhatsApp (opsional)</label><input id="pwa" inputmode="tel" placeholder="0812…"><label class="row" style="font-size:13px;margin-top:6px"><input id="pwap" type="checkbox" style="width:auto"> Tampilkan ke semua orang</label><div class="muted">Kode negara +${dialOf(me.country||'ID')} ditambahkan otomatis. Tanpa centang, hanya kamu yang melihat nomornya.</div></div>
  <div class="f"><label>Foto profil</label><input id="pf\"""")
rep("$('#saveP').onclick=async()=>{","""sb.from('wa_numbers').select('*').eq('user_id',me.id).maybeSingle().then(({data})=>{if(data&&$('#pwa')){$('#pwa').value=data.number||'';$('#pwap').checked=!!data.public}});
  $('#saveP').onclick=async()=>{
    const wa=normWa($('#pwa').value,me.country);if(wa&&(wa.length<8||wa.length>15))return toast('Nomor WhatsApp tidak valid');""")
rep("upd({username:u,bio:$('#pb').value})};","""{const {error}=wa?await sb.from('wa_numbers').upsert({user_id:me.id,number:wa,public:$('#pwap').checked}):await sb.from('wa_numbers').delete().eq('user_id',me.id);if(error)return toast(error.message)}
    upd({username:u,bio:$('#pb').value})};""")
# ---------- profile modal: wa ----------
rep("function profileModal(id){","async function waInfo(id){const {data}=await sb.from('wa_numbers').select('*').eq('user_id',id).maybeSingle();return data&&data.number?data:null}\nfunction profileModal(id){")
rep("  <button class=\"btn ghost\" style=\"width:100%;margin-top:10px\" onclick=\"closeModal()\">Tutup</button>`);\n}\nconst A=","  <div id=\"waBox\" style=\"margin-top:10px;text-align:center\"></div>\n  <button class=\"btn ghost\" style=\"width:100%;margin-top:10px\" onclick=\"closeModal()\">Tutup</button>`);\n  waInfo(id).then(w=>{const b=$('#waBox');if(w&&b)b.innerHTML=`<a class=\"btn ghost\" target=\"_blank\" rel=\"noopener\" style=\"text-decoration:none;display:inline-block\" href=\"https://wa.me/${esc(w.number)}\">💬 WhatsApp +${esc(w.number)}</a>`});\n}\nconst A=")
open('src/page.html','w').write(s)
print('patched')
