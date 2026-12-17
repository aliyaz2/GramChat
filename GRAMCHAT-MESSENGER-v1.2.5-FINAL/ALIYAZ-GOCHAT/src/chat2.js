/* ===================== v1.1: DIALOG, TEMA, MENU CHAT, MENU PESAN, SUARA, JADWAL ===================== */
/* Pengganti confirm()/prompt()/window.open (diblokir di sebagian lingkungan) */
function confirmX(msg,okTxt){return new Promise(res=>{
  modal(`<p style="margin-top:0">${esc(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" id="cxNo">Batal</button><button class="btn red" id="cxOk">${esc(okTxt||'Ya')}</button></div>`);
  const d=v=>{closeModal();res(v)};$('#cxOk').onclick=()=>d(true);$('#cxNo').onclick=()=>d(false);$('#modal').onclick=e=>{if(e.target.id==='modal')d(false)}})}
function askText(title,o={}){return new Promise(res=>{
  modal(`<h3 style="margin-top:0">${esc(title)}</h3>${o.multi?'<textarea id="atI" rows="4"></textarea>':'<input id="atI" autocomplete="off">'}<div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn ghost" id="atNo">Batal</button><button class="btn" id="atOk">${esc(o.ok||'OK')}</button></div>`);
  const i=$('#atI');i.value=o.value||'';i.placeholder=o.ph||'';const d=v=>{closeModal();res(v)};
  $('#atOk').onclick=()=>d(i.value);$('#atNo').onclick=()=>d(null);$('#modal').onclick=e=>{if(e.target.id==='modal')d(null)};
  if(!o.multi)i.onkeydown=e=>{if(e.key==='Enter')$('#atOk').click()};setTimeout(()=>{i.focus();i.select&&i.select()},60)})}
function lightbox(src){modal(`<img src="${esc(src)}" alt="" style="max-width:100%;max-height:75dvh;display:block;margin:auto;border-radius:10px"><div class="row" style="justify-content:center;margin-top:10px"><button class="btn ghost" id="lbX">Tutup</button></div>`);$('#lbX').onclick=closeModal}
async function saveFile(name,text){
  name=String(name).replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'export.txt';
  try{const d=window.claude&&window.claude.use?await window.claude.use('downloads'):null;if(d){await d.save({filename:name,data:text});return toast('Diekspor: '+name)}}catch(e){return toast('Ekspor dibatalkan')}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Diekspor: '+name)}
const copyTxt=async t=>{try{await navigator.clipboard.writeText(t);toast('Disalin')}catch{modal(`<p class="muted" style="margin-top:0">Salin manual:</p><textarea rows="4" readonly id="cpT">${esc(t)}</textarea>`);setTimeout(()=>{const x=$('#cpT');x&&x.select()},50)}};
const fileToData=f=>new Promise((r,j)=>{const x=new FileReader();x.onload=()=>r(x.result);x.onerror=j;x.readAsDataURL(f)});
const dur=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

/* ---- data tambahan ---- */
S.cs={};S.hm=new Set();S.sched=[];S.seen=new Set();
const chatId=c=>c.type==='g'?'g:'+c.id:'d:'+[me.id,c.id].sort().join('_');
const csOf=c=>S.cs[chatId(c||S.cur)]||{};
const liveMsg=m=>!m.expires_at||new Date(m.expires_at)>Date.now();
async function loadExtra(){
  const [cs,hm,sc,rd]=await Promise.all([sb.from('chat_settings').select('*'),sb.from('hidden_msgs').select('*').eq('user_id',me.id),sb.from('scheduled').select('*').eq('user_id',me.id),sb.from('message_reads').select('message_id').eq('user_id',me.id).limit(1000)]);
  S.cs=Object.fromEntries((cs.data||[]).map(r=>[r.chat_id,r]));S.hm=new Set((hm.data||[]).map(r=>r.message_id));S.sched=sc.data||[];S.seen=new Set((rd.data||[]).map(r=>r.message_id));
}
async function setCS(patch){
  const c=S.cur;if(!c)return false;const id=chatId(c);const row={...(S.cs[id]||{}),...patch,chat_id:id,updated_by:me.id,updated_at:new Date().toISOString()};
  const {error}=await sb.from('chat_settings').upsert(row);if(error){toast(error.message);return false}S.cs[id]=row;applyLook();renderPinbar();return true}

/* ---- tema obrolan (dibagi ke semua di chat itu) & wallpaper pribadi ---- */
const THEMES=[
 {id:'ocean',n:'Ocean',wall:'linear-gradient(160deg,#063db3,#0757e8)',out:'#174b91',in:'#1c2b24',tx:'#f1fff7'},
 {id:'samudra',n:'Samudra',wall:'linear-gradient(160deg,#0a2f4d,#1d6fa8)',out:'#2b7bb9',in:'#132b3f',tx:'#eef7ff'},
 {id:'senja',n:'Senja',wall:'linear-gradient(160deg,#5b2a54,#e0714d)',out:'#c4552f',in:'#4a2547',tx:'#fff4ee'},
 {id:'lavender',n:'Lavender',wall:'linear-gradient(160deg,#e9e0ff,#c9b8f5)',out:'#b9a3f0',in:'#ffffff',tx:'#241a3d'},
 {id:'permen',n:'Permen',wall:'linear-gradient(160deg,#ffe3ee,#ffc7dc)',out:'#ff9fc2',in:'#ffffff',tx:'#3d1a28'},
 {id:'malam',n:'Malam',wall:'#0a0a0c',out:'#2e3a4a',in:'#17181b',tx:'#ececf0'}];
const WALLS=[['#e7eefb','c'],['#fff2cc','c'],['#dbe9ff','c'],['#2a2f36','c'],['#101418','c'],['linear-gradient(160deg,#0757e8,#041d55)','g'],['linear-gradient(160deg,#36d1dc,#5b86e5)','g'],['linear-gradient(160deg,#f6d365,#fda085)','g'],['linear-gradient(160deg,#a18cd1,#fbc2eb)','g'],['linear-gradient(160deg,#232526,#414345)','g']];
function applyLook(){
  const mn=$('#main'),ms=$('#msgs');if(!mn||!me)return;const p=prefs(),W=(me.privacy||{}).walls||{},c=S.cur;let wall=null,th=null;
  if(c){wall=W[c.key]||null;if(!wall){const t=csOf(c).theme;th=THEMES.find(x=>x.id===t)||null}if(!wall&&!th)wall=W['*']||null}else wall=W['*']||null;
  if(!wall&&!th){if(p.wall==='profile'&&me.avatar_url&&!me.avatar_url.startsWith('char:'))wall={t:'img',v:me.avatar_url};else if(p.wall&&p.wall[0]==='#')wall={t:'c',v:p.wall}}
  mn.style.background='';['--out','--in','--tx'].forEach(k=>ms.style.removeProperty(k));
  if(th){mn.style.background=th.wall;ms.style.setProperty('--out',th.out);ms.style.setProperty('--in',th.in);ms.style.setProperty('--tx',th.tx)}
  else if(wall){mn.style.background=wall.t==='img'?`center/cover url("${String(wall.v).replace(/"/g,'%22')}")`:wall.v}
}
async function saveWall(scope,w){const W={...((me.privacy||{}).walls||{})};const k=scope==='all'?'*':S.cur.key;if(w)W[k]=w;else delete W[k];if(await setPriv({walls:W})){applyLook();toast(w?'Wallpaper diganti':'Wallpaper dikembalikan')}}
function wallModal(){
  const c=S.cur;let scope='chat';
  const draw=()=>{modal(`<h3 style="margin-top:0">Ganti wallpaper</h3><p class="muted" style="margin-top:0">Hanya kamu yang melihat wallpaper ini. Untuk mengubah tampilan bagi semua orang di chat ini, pakai "Tema obrolan".</p>
  <div class="tabs"><button data-s="chat" class="${scope==='chat'?'on':''}">Chat ini saja</button><button data-s="all" class="${scope==='all'?'on':''}">Semua chat</button></div>
  <div class="grid wg">${WALLS.map((w,i)=>`<button class="wsw" data-i="${i}" style="background:${w[0]}"></button>`).join('')}</div>
  <div class="row" style="flex-wrap:wrap;margin-top:12px"><button class="btn sm ghost" id="wPh">📁 Dari galeri</button>${me.avatar_url&&!me.avatar_url.startsWith('char:')?'<button class="btn sm ghost" id="wPr">🙂 Foto profil</button>':''}<button class="btn sm ghost" id="wRs">↺ Bawaan</button><button class="btn sm ghost" id="wX">Tutup</button></div>`);
  $$('#mbox .tabs button').forEach(b=>b.onclick=()=>{scope=b.dataset.s;draw()});
  $$('#mbox .wsw').forEach(b=>b.onclick=()=>{const w=WALLS[+b.dataset.i];saveWall(scope,{t:w[1],v:w[0]})});
  $('#wRs').onclick=()=>saveWall(scope,null);$('#wX').onclick=closeModal;
  if($('#wPr'))$('#wPr').onclick=()=>saveWall(scope,{t:'img',v:me.avatar_url});
  $('#wPh').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const f=i.files[0];if(!f)return;try{
    let q=.6,mx=720,d;for(let n=0;n<4;n++){d=await fileToData(await compress(f,mx,q));if(d.length<=90000)break;q-=.1;mx-=150}
    if(d.length>90000)return toast('Foto terlalu besar untuk jadi wallpaper');saveWall(scope,{t:'img',v:d})}catch(x){toast(x.message||'Gagal')}};i.click()};};
  draw()}
function themeModal(){
  const cur=csOf().theme||'';
  modal(`<h3 style="margin-top:0">Tema obrolan</h3><p class="muted" style="margin-top:0">Tema ini berlaku untuk semua orang di chat ini, bukan hanya kamu.</p>
  <div class="tgrid">${[{id:'',n:'Bawaan',wall:'var(--wall)',tx:'var(--tx)'}].concat(THEMES).map(t=>`<button class="th ${t.id===cur?'on':''}" data-t="${t.id}" style="background:${t.wall};color:${t.tx}"><span style="background:${t.out||'var(--out)'}">Halo</span><b>${t.n}</b></button>`).join('')}</div>
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" id="thX">Tutup</button></div>`);
  $$('#mbox .th').forEach(b=>b.onclick=async()=>{if(await setCS({theme:b.dataset.t||null})){toast('Tema obrolan diganti untuk semua');closeModal()}});$('#thX').onclick=closeModal}

/* ---- header & bilah semat ---- */
function renderPinbar(){
  const c=S.cur,pb=$('#pinbar'),fb=$('#findbar');if(!pb||!c)return;
  const pid=csOf().pinned,m=pid&&S.msgs.find(x=>x.id===pid&&!x.deleted&&!S.hm.has(x.id));
  pb.hidden=!m;if(m){pb.innerHTML=`<span>📌</span><span class="ell sp">${esc(preview(m).replace(/^[^:]+: /,''))}</span>${m.sender_id===me.id||(m.group_id&&['owner','admin'].includes(S.myRole[m.group_id]))?'<button id="pbX" title="Lepas semat">✕</button>':''}`;
    pb.onclick=e=>{if(e.target.id==='pbX')return;const t=document.getElementById('m'+m.id);if(t){t.scrollIntoView({block:'center'});t.classList.add('flash');setTimeout(()=>t.classList.remove('flash'),1300)}};
    if($('#pbX'))$('#pbX').onclick=()=>setCS({pinned:null})}
  fb.hidden=!S.find;if(S.find){fb.innerHTML=`<span>🔍</span><span class="ell sp">Hasil untuk "${esc(S.find)}"</span><button id="fbX">✕</button>`;$('#fbX').onclick=()=>{S.find=null;renderMsgs();renderPinbar()}}
}
function openHead(){
  const c=S.cur;if(!c)return;let h,act='';
  if(c.type==='u'){const u=P[c.id];h=`${av(u,'s')}<div class="sp"><b class="ell" style="display:block">${esc(nameOf(c.id))}${vb(u)}</b><div class="muted ell" id="sub">${esc(seenText(u))}</div></div>`;
    act=`<button class="ib" id="hc" title="Telepon">📞</button><button class="ib" id="hv" title="Video call">🎥</button>`;$('#chInfo').onclick=()=>profileModal(c.id)}
  else{const g=S.groups[c.id];if(!g)return;h=`${av({username:g.name,avatar_url:g.avatar_url},'s')}<div class="sp"><b class="ell" style="display:block">${esc(g.name)}</b><div class="muted ell" id="sub">${g.id} · ketuk untuk info</div></div>`;$('#chInfo').onclick=()=>groupInfo(c.id)}
  act+=`<button class="ib" id="hm" title="Setelan">⋮</button>`;
  $('#chInfo').innerHTML=h;$('#chAct').innerHTML=act;
  if($('#hc')){$('#hc').onclick=()=>startCall(c.id,'voice');$('#hv').onclick=()=>startCall(c.id,'video')}
  $('#hm').onclick=chatMenu;
  const can=c.type==='g'?(S.groups[c.id].send_perm==='all'||['owner','admin'].includes(S.myRole[c.id])):!blocked(c.id);
  $('#composer').style.opacity=can?1:.6;$('#txt').disabled=!can;$('#txt').placeholder=can?'Ketik pesan':(c.type==='g'?'Hanya admin yang dapat mengirim pesan':'Kamu memblokir pengguna ini');
  applyLook();renderPinbar();syncSend();
}
$('#back').onclick=closeChat;

/* ---- menu setelan chat (⋮) ---- */
const isMuted=k=>{const u=((me.privacy||{}).mute||{})[k];return !!u&&u>Date.now()};
const DISAP=[[0,'Mati'],[86400,'24 jam'],[604800,'7 hari'],[7776000,'90 hari']];
function sheet(title,items,foot){
  modal(`<div class="sht"><h3>${title}</h3>${items.filter(Boolean).map((it,i)=>`<button class="si" data-i="${i}"><span class="ic">${it[0]}</span><span class="sp"><span>${it[1]}</span>${it[2]?`<small>${it[2]}</small>`:''}</span></button>`).join('')}${foot||''}</div>`);
  const L=items.filter(Boolean);$$('#mbox .si').forEach(b=>b.onclick=()=>{const f=L[+b.dataset.i][3];closeModal();setTimeout(f,0)})}
function chatMenu(){
  const c=S.cur;if(!c)return;const k=c.key,cs=csOf(),dp=DISAP.find(x=>x[0]===(cs.disappear||0));
  const inList=((me.privacy||{}).lists||[]).filter(l=>l.keys.includes(k)).map(l=>l.name).join(', ');
  const nsch=S.sched.filter(x=>x.chat_id===k).length;
  sheet(esc(c.type==='g'?S.groups[c.id].name:nameOf(c.id)),[
   ['ℹ️','Info',c.type==='g'?'Anggota, pengaturan grup':'Profil pengguna',()=>c.type==='g'?groupInfo(c.id):profileModal(c.id)],
   ['🔍','Cari chat','',searchChat],
   ['🖼️','Media, tautan & dok','',mediaModal],
   ['⏳','Pesan sementara',dp?dp[1]:'Mati',disapModal],
   ['🔕','Senyapkan notifikasi',isMuted(k)?'Disenyapkan':'',muteModal],
   ['🎨','Tema obrolan',cs.theme?(THEMES.find(t=>t.id===cs.theme)||{}).n+' · dibagi ke semua':'Dibagi ke semua orang di chat ini',themeModal],
   ['🖌️','Ganti wallpaper','Hanya kamu yang melihat',wallModal],
   ['📌',pins().includes(k)?'Lepas semat '+(c.type==='g'?'grup':'kontak'):'Sematkan '+(c.type==='g'?'grup':'kontak'),'Tetap di atas daftar chat, maksimal 5',()=>togglePin(k)],
   ['🔒',locks().includes(k)?'Buka kunci chat':'Kunci chat','Dengan PIN',()=>toggleLock(k)],
   ['📋','Tambah ke daftar',inList,listModal],
   ['➕','Tambah pintasan','Tautan langsung ke chat ini',shortcutModal],
   nsch?['🕒','Pesan terjadwal',nsch+' menunggu',schedModal]:null,
   ['📤','Ekspor obrolan','Simpan sebagai .txt',exportChat],
   ['🧹','Bersihkan obrolan','Hapus pesan dari layarmu',clearChat],
   ['🚩','Laporkan','Kirim laporan ke WhatsApp admin',reportModal],
   c.type==='u'?['⛔',blocked(c.id)?'Buka blokir pengguna':'Blokir pengguna','',()=>toggleBlock(c.id)]:null]);
}
function searchChat(){askText('Cari di chat ini',{ph:'Kata kunci',ok:'Cari'}).then(q=>{if(q==null)return;S.find=q.trim().toLowerCase()||null;renderMsgs();renderPinbar()})}
function disapModal(){const cur=csOf().disappear||0;
  modal(`<h3 style="margin-top:0">Pesan sementara</h3><p class="muted" style="margin-top:0">Pesan baru di chat ini hilang otomatis setelah waktu yang dipilih. Pesan lama tidak berubah. Berlaku untuk semua orang di chat ini.</p>${DISAP.map(d=>`<button class="si" data-d="${d[0]}"><span class="ic">${d[0]===cur?'●':'○'}</span><span class="sp">${d[1]}</span></button>`).join('')}`);
  $$('#mbox [data-d]').forEach(b=>b.onclick=async()=>{closeModal();if(await setCS({disappear:+b.dataset.d||null}))toast(+b.dataset.d?'Pesan sementara diaktifkan':'Pesan sementara dimatikan')})}
function muteModal(){const k=S.cur.key;
  sheet('Senyapkan notifikasi',[['🕗','8 jam','',()=>doMute(k,8*3600e3)],['📅','1 minggu','',()=>doMute(k,7*86400e3)],['♾️','Selalu','',()=>doMute(k,3e12)],isMuted(k)?['🔔','Bunyikan lagi','',()=>doMute(k,0)]:null])}
async function doMute(k,ms){const m={...((me.privacy||{}).mute||{})};if(ms)m[k]=Date.now()+ms;else delete m[k];if(await setPriv({mute:m}))toast(ms?'Notifikasi disenyapkan':'Notifikasi dibunyikan')}
function mediaModal(){
  const c=S.cur,ms=S.msgs.filter(m=>keyOf(m)===c.key&&!m.deleted&&liveMsg(m)&&!S.hm.has(m.id));let tab='m';
  const draw=()=>{const med=ms.filter(m=>['image','gif','video'].includes(m.kind)).reverse(),docs=ms.filter(m=>m.kind==='file'||m.kind==='voice').reverse(),links=[];
    ms.filter(m=>m.kind==='text').forEach(m=>(m.body.match(/https?:\/\/[^\s<]+/g)||[]).forEach(u=>links.push(u)));
    modal(`<h3 style="margin-top:0">Media, tautan & dok</h3><div class="tabs"><button data-t="m" class="${tab==='m'?'on':''}">Media ${med.length}</button><button data-t="l" class="${tab==='l'?'on':''}">Tautan ${links.length}</button><button data-t="d" class="${tab==='d'?'on':''}">Dok ${docs.length}</button></div>
    ${tab==='m'?`<div class="mg">${med.map(m=>m.kind==='video'?`<video src="${esc(m.media_url)}" controls preload="metadata"></video>`:`<img src="${esc(m.media_url)}" data-z="1" alt="">`).join('')||'<p class="muted">Belum ada media.</p>'}</div>`:tab==='l'?links.reverse().map(u=>`<a class="si" href="${esc(u)}" target="_blank" rel="noopener"><span class="ic">🔗</span><span class="sp ell">${esc(u)}</span></a>`).join('')||'<p class="muted">Belum ada tautan.</p>':docs.map(m=>m.kind==='voice'?`<div class="si"><span class="ic">🎤</span><span class="sp">Pesan suara ${dur(+m.body||0)}<small>${hhmm(m.created_at)}</small></span></div>`:`<a class="si" href="${esc(m.media_url)}" target="_blank" rel="noopener"><span class="ic">📄</span><span class="sp ell">${esc(m.media_name||'Dokumen')}<small>${dmy(m.created_at)}</small></span></a>`).join('')||'<p class="muted">Belum ada dokumen.</p>'}
    <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" id="mdX">Tutup</button></div>`);
    $$('#mbox .tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});$$('#mbox [data-z]').forEach(e=>e.onclick=()=>lightbox(e.src));$('#mdX').onclick=closeModal};
  draw()}
function listModal(){
  const k=S.cur.key;const draw=()=>{const L=(me.privacy||{}).lists||[];
    modal(`<h3 style="margin-top:0">Tambah ke daftar</h3><p class="muted" style="margin-top:0">Daftar muncul sebagai filter di tab Chat.</p>${L.map((l,i)=>`<button class="si" data-i="${i}"><span class="ic">${l.keys.includes(k)?'☑️':'⬜'}</span><span class="sp">${esc(l.name)}<small>${l.keys.length} chat</small></span></button>`).join('')}
    <div class="row" style="margin-top:10px"><input id="lnN" maxlength="20" placeholder="Nama daftar baru"><button class="btn" id="lnA">Buat</button></div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" id="lsX">Selesai</button></div>`);
    $$('#mbox [data-i]').forEach(b=>b.onclick=async()=>{const L2=JSON.parse(JSON.stringify((me.privacy||{}).lists||[])),l=L2[+b.dataset.i];l.keys=l.keys.includes(k)?l.keys.filter(x=>x!==k):[...l.keys,k];if(await setPriv({lists:L2}))draw()});
    $('#lnA').onclick=async()=>{const n=$('#lnN').value.trim();if(!n)return;if(L.length>=8)return toast('Maksimal 8 daftar');if(await setPriv({lists:[...L,{id:Date.now().toString(36),name:n,keys:[k]}]})){draw();renderSide()}};
    $('#lsX').onclick=()=>{closeModal();renderSide()}};draw()}
function shortcutModal(){
  const c=S.cur,link=location.href.split('#')[0]+'#'+(c.type==='g'?'g-':'u-')+c.id;
  modal(`<h3 style="margin-top:0">Tambah pintasan</h3><p class="muted" style="margin-top:0">Buka tautan ini untuk langsung masuk ke chat. Di ponsel, buka di browser lalu pilih "Tambahkan ke layar utama".</p><input id="scL" readonly value="${esc(link)}"><div class="row" style="margin-top:10px;justify-content:flex-end"><button class="btn ghost" id="scX">Tutup</button><button class="btn" id="scC">Salin tautan</button></div>`);
  $('#scC').onclick=()=>copyTxt(link);$('#scX').onclick=closeModal}
function routeHash(){const m=location.hash.match(/^#([ug])-([\w-]+)$/);if(!m||!me)return;const k=m[1]+':'+m[2];if(m[1]==='u'&&m[2]===me.id)return;if(m[1]==='g'&&!S.groups[m[2]])return;openChat(k)}
addEventListener('hashchange',routeHash);
function exportChat(){
  const c=S.cur,ms=S.msgs.filter(m=>keyOf(m)===c.key&&liveMsg(m)&&!S.hm.has(m.id));const cl=S.hidden['c:'+c.key];
  const name=c.type==='g'?S.groups[c.id].name:nameOf(c.id);
  const lines=ms.filter(m=>!cl||new Date(m.created_at)>new Date(cl)).map(m=>{const d=new Date(m.created_at),ts=d.toLocaleDateString('id-ID')+' '+hhmm(d);
    const t=m.deleted?'(pesan dihapus)':m.kind==='text'?m.body:m.kind==='voice'?'[Pesan suara '+dur(+m.body||0)+']':'['+m.kind+(m.media_name?': '+m.media_name:'')+']'+(m.body?' '+m.body:'');
    return `[${ts}] ${nameOf(m.sender_id)}: ${t}`});
  if(!lines.length)return toast('Belum ada pesan untuk diekspor');
  saveFile('Chat GramChat '+name+'.txt',`Obrolan GramChat Messenger dengan ${name}\nDiekspor ${new Date().toLocaleString('id-ID')}\n\n`+lines.join('\n')+'\n')}
async function clearChat(){const k=S.cur.key;if(!(await confirmX('Bersihkan semua pesan di chat ini dari layarmu? Pesan milik pengguna lain tidak terhapus.','Bersihkan')))return;
  const at=new Date().toISOString();const {error}=await sb.from('hidden_chats').upsert({user_id:me.id,chat_key:'c:'+k,hidden_at:at});if(error)return toast(error.message);S.hidden['c:'+k]=at;renderMsgs();renderSide();toast('Obrolan dibersihkan')}
function reportModal(){
  const c=S.cur,name=c.type==='g'?S.groups[c.id].name+' ('+c.id+')':'@'+(P[c.id]?.username||'')+' (ID '+dispId(P[c.id])+')';
  const txt=`Laporan GramChat Messenger\nPelapor: @${me.username} (ID ${dispId(me)})\nYang dilaporkan: ${name}\nAlasan: `;
  modal(`<h3 style="margin-top:0">Laporkan</h3><p class="muted" style="margin-top:0">Laporan dikirim lewat WhatsApp ke 08984813883. Tulis alasanmu, lalu tekan tombol di bawah. Aplikasi tidak dapat memastikan pesan terkirim; kamu yang menekan kirim di WhatsApp.</p><textarea id="rpT" rows="4" placeholder="Alasan laporan"></textarea>
  <div class="row" style="margin-top:10px;justify-content:flex-end"><button class="btn ghost" id="rpX">Batal</button><a class="btn" id="rpG" href="#" target="_blank" rel="noopener" style="text-decoration:none">Buka WhatsApp</a></div><div class="muted" style="margin-top:8px">Nomor: <b>08984813883</b></div>`);
  const upd=()=>{$('#rpG').href='https://wa.me/628984813883?text='+encodeURIComponent(txt+$('#rpT').value)};upd();$('#rpT').oninput=upd;$('#rpX').onclick=closeModal}

/* ---- menu pesan (tekan lama) ---- */
let lastMenuAt=0;
function msgMenu(e,id){openMsg(id)}
function openMsg(id){
  if(Date.now()-lastMenuAt<700)return;lastMenuAt=Date.now();
  const m=S.msgs.find(x=>x.id===id);if(!m||m.deleted)return;const mine=m.sender_id===me.id,pinned=csOf().pinned===id,gadm=m.group_id&&['owner','admin'].includes(S.myRole[m.group_id]),canPin=mine||gadm,canDelAll=mine||gadm;
  const items=[['↩️','Balas','',()=>setReply(id)],['ℹ️','Info','Dilihat oleh siapa',()=>msgInfo(id)],
   mine&&m.kind==='text'?['✏️','Edit chat','',()=>editMsg(id)]:null,
   m.kind==='text'?['📋','Salin teks','',()=>copyTxt(m.body)]:null,
   ['↪️','Bagikan','Ke kontak atau grup lain',()=>forwardMsg(id)],
   canPin?['📌',pinned?'Lepas sematan pesan':'Sematkan pesan','Tampil di atas chat untuk semua orang',()=>setCS({pinned:pinned?null:id})]:null,
   ['🗑️','Hapus untuk saya','',()=>delForMe(id)],
   canDelAll?['🚫','Hapus untuk semua',mine?'':'Sebagai admin grup',()=>delForAll(id)]:null];
  const em=['👍','❤️','😂','😮','😢','🙏'];
  modal(`<div class="sht"><div class="rxr">${em.map(x=>`<button data-e="${x}">${x}</button>`).join('')}</div><div class="mpv">${esc(preview(m))}</div>${items.filter(Boolean).map((it,i)=>`<button class="si" data-i="${i}"><span class="ic">${it[0]}</span><span class="sp"><span>${it[1]}</span>${it[2]?`<small>${it[2]}</small>`:''}</span></button>`).join('')}</div>`);
  const L=items.filter(Boolean);$$('#mbox [data-e]').forEach(b=>b.onclick=()=>{closeModal();react(id,b.dataset.e)});
  $$('#mbox .si').forEach(b=>b.onclick=()=>{const f=L[+b.dataset.i][3];closeModal();setTimeout(f,0)})}
async function editMsg(id){const m=S.msgs.find(x=>x.id===id);const v=await askText('Edit pesan',{value:m.body,multi:true,ok:'Simpan'});if(v==null)return;const t=v.trim();if(!t||t===m.body)return;
  const {error}=await sb.rpc('edit_message',{mid:id,newbody:t});if(error)return toast(error.message);m.body=t;m.edited=true;renderMsgs();renderSide();toast('Pesan diedit')}
async function delForMe(id){const {error}=await sb.from('hidden_msgs').upsert({user_id:me.id,message_id:id});if(error)return toast(error.message);S.hm.add(id);renderMsgs();renderSide();renderPinbar();toast('Pesan dihapus untuk kamu')}
async function delForAll(id){if(!(await confirmX('Hapus pesan ini untuk semua orang?','Hapus')))return;const {error}=await sb.rpc('delete_message',{mid:id});if(error)toast(error.message)}
async function msgInfo(id){
  const m=S.msgs.find(x=>x.id===id);if(!m)return;const mine=m.sender_id===me.id;
  const {data:rd}=await sb.from('message_reads').select('*').eq('message_id',id);const reads=(rd||[]).filter(r=>r.user_id!==m.sender_id);
  await need(reads.map(r=>r.user_id));let body='';
  const rowH=(u,t)=>`<div class="row" style="padding:6px 0">${av(P[u],'s')}<span class="sp ell">${esc(nameOf(u))}</span><span class="muted">${t?dmy(t)+' '+hhmm(t):''}</span></div>`;
  if(m.group_id){const {data:gm}=await sb.from('group_members').select('*').eq('group_id',m.group_id);const mem=(gm||[]).filter(x=>x.role!=='pending'&&x.user_id!==m.sender_id).map(x=>x.user_id);
    await need(mem);const seen=new Set(reads.map(r=>r.user_id)),un=mem.filter(u=>!seen.has(u));
    body=mine?`<div class="sec" style="margin:8px -18px 0">Dilihat oleh (${reads.length})</div>${reads.map(r=>rowH(r.user_id,r.read_at)).join('')||'<p class="muted">Belum ada yang melihat.</p>'}<div class="sec" style="margin:8px -18px 0">Belum dilihat (${un.length})</div>${un.map(u=>rowH(u)).join('')||'<p class="muted">Semua anggota sudah melihat.</p>'}`
      :`<p class="muted">Dikirim oleh ${esc(nameOf(m.sender_id))}. Hanya pengirim yang bisa melihat daftar pembaca.</p>`}
  else{const r=reads[0];const st=r||m.status==='read'?'Dibaca':m.status==='delivered'?'Terkirim':'Terkirim ke server';
    body=mine?`<div class="row" style="padding:6px 0"><span class="sp">Status</span><b>${st}</b></div>${r?`<div class="row" style="padding:6px 0"><span class="sp">Dibaca</span><span class="muted">${dmy(r.read_at)} ${hhmm(r.read_at)}</span></div>`:''}`:`<p class="muted">Pesan dari ${esc(nameOf(m.sender_id))}.</p>`}
  modal(`<h3 style="margin-top:0">Info pesan</h3><div class="mpv">${esc(preview(m))}</div><div class="row" style="padding:6px 0"><span class="sp">Dikirim</span><span class="muted">${dmy(m.created_at)} ${hhmm(m.created_at)}</span></div>${m.expires_at?`<div class="row" style="padding:6px 0"><span class="sp">Hilang pada</span><span class="muted">${dmy(m.expires_at)} ${hhmm(m.expires_at)}</span></div>`:''}${body}<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" id="miX">Tutup</button></div>`);$('#miX').onclick=closeModal}
function forwardMsg(id){
  const m=S.msgs.find(x=>x.id===id);const L=chatList().map(c=>({key:c.key,name:c.type==='u'?nameOf(c.id):S.groups[c.id].name,pr:c.type==='u'?P[c.id]:{username:S.groups[c.id].name,avatar_url:S.groups[c.id].avatar_url}}));
  S.contacts.forEach(x=>{const k='u:'+x.contact_id;if(P[x.contact_id]&&!L.some(l=>l.key===k))L.push({key:k,name:nameOf(x.contact_id),pr:P[x.contact_id]})});
  modal(`<h3 style="margin-top:0">Bagikan ke…</h3><div style="max-height:55dvh;overflow:auto">${L.map((l,i)=>`<button class="si" data-i="${i}">${av(l.pr,'s')}<span class="sp ell">${esc(l.name)}</span></button>`).join('')||'<p class="muted">Belum ada chat atau kontak.</p>'}</div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" id="fwX">Batal</button></div>`);
  $('#fwX').onclick=closeModal;$$('#mbox [data-i]').forEach(b=>b.onclick=async()=>{const t=L[+b.dataset.i];closeModal();
    const ok=await send({kind:m.kind,body:m.body,media_url:m.media_url,media_name:m.media_name},t.key);if(ok)toast('Dibagikan ke '+t.name)})}

/* ---- pesan terjadwal ---- */
function schedModal(){
  const k=S.cur.key,L=S.sched.filter(x=>x.chat_id===k).sort((a,b)=>new Date(a.send_at)-new Date(b.send_at));
  modal(`<h3 style="margin-top:0">Pesan terjadwal</h3><p class="muted" style="margin-top:0">Pesan terkirim saat aplikasi ini terbuka di perangkatmu pada waktunya. Jika aplikasi tertutup, pesan terkirim saat kamu membukanya lagi.</p>${L.map(x=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="sp"><div class="ell">${esc(x.payload.body||'['+(x.payload.kind||'pesan')+']')}</div><small class="muted">${dmy(x.send_at)} ${hhmm(x.send_at)}</small></span><button class="btn sm red" data-id="${x.id}">Batal</button></div>`).join('')||'<p class="muted">Tidak ada.</p>'}<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" id="scdX">Tutup</button></div>`);
  $('#scdX').onclick=closeModal;$$('#mbox [data-id]').forEach(b=>b.onclick=async()=>{await sb.from('scheduled').delete().eq('id',b.dataset.id);S.sched=S.sched.filter(x=>x.id!==b.dataset.id);toast('Jadwal dibatalkan');S.sched.some(x=>x.chat_id===k)?schedModal():closeModal()})}
function scheduleDialog(){
  const t=$('#txt').value.replace(/\s+$/,'');if(!t.trim())return toast('Ketik pesan dulu, lalu tahan tombol kirim untuk menjadwalkan');
  const pad=n=>String(n).padStart(2,'0'),loc=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const add=ms=>loc(new Date(Date.now()+ms)),tm=new Date();tm.setDate(tm.getDate()+1);tm.setHours(8,0,0,0);
  modal(`<h3 style="margin-top:0">Jadwalkan pesan</h3><div class="mpv">${esc(t.slice(0,160))}</div><label class="muted">Kirim pada</label><input id="scT" type="datetime-local" min="${add(60e3)}" value="${add(3600e3)}">
  <div class="row" style="flex-wrap:wrap;margin-top:8px"><button class="btn sm ghost" data-v="${add(600e3)}">10 menit</button><button class="btn sm ghost" data-v="${add(3600e3)}">1 jam</button><button class="btn sm ghost" data-v="${loc(tm)}">Besok 08.00</button></div><div id="scE" class="err"></div>
  <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" id="scNo">Batal</button><button class="btn" id="scOk">Jadwalkan</button></div>`);
  $$('#mbox [data-v]').forEach(b=>b.onclick=()=>$('#scT').value=b.dataset.v);$('#scNo').onclick=closeModal;
  $('#scOk').onclick=async()=>{const d=new Date($('#scT').value);if(isNaN(d)||d<=Date.now()+30e3){$('#scE').textContent='Pilih waktu di masa depan';return}
    const row={user_id:me.id,chat_id:S.cur.key,payload:{body:t,kind:'text',reply_to:S.reply||null},send_at:d.toISOString()};
    const {data,error}=await sb.from('scheduled').insert(row).select().single();if(error)return $('#scE').textContent=error.message;
    S.sched.push(data);$('#txt').value='';autoh();syncSend();S.reply=null;$('#rep').hidden=true;closeModal();toast('Dijadwalkan: '+dmy(d)+' '+hhmm(d))}}
let schedBusy=false;
async function tickSched(){
  if(schedBusy||!me)return;schedBusy=true;
  try{const due=S.sched.filter(x=>new Date(x.send_at)<=Date.now());
    for(const x of due){const {data}=await sb.from('scheduled').delete().eq('id',x.id).select();S.sched=S.sched.filter(y=>y.id!==x.id);
      if(!data||!data.length)continue;const p=x.payload||{};const ok=await send({body:p.body||'',kind:p.kind||'text',media_url:p.media_url||null,reply_to:p.reply_to||null},x.chat_id,true);
      if(!ok)toast('Pesan terjadwal gagal dikirim')}
    if(S.msgs.some(m=>m.expires_at&&!liveMsg(m))){S.msgs=S.msgs.filter(liveMsg);if(S.cur)renderMsgs();renderSide()}
  }finally{schedBusy=false}}
setInterval(tickSched,15000);

/* ---- caption lampiran ---- */
function attachDialog(f){
  const kind=f.type.startsWith('image/')?(f.type==='image/gif'?'gif':'image'):f.type.startsWith('video/')?'video':'file';const u=kind==='file'?null:URL.createObjectURL(f);
  const pv=kind==='video'?`<video src="${u}" controls style="max-width:100%;max-height:45dvh;border-radius:10px;display:block;margin:auto"></video>`:u?`<img src="${u}" alt="" style="max-width:100%;max-height:45dvh;border-radius:10px;display:block;margin:auto">`:`<div class="mpv">📄 ${esc(f.name)} · ${(f.size/1024).toFixed(0)} KB</div>`;
  modal(`<h3 style="margin-top:0">Kirim ${kind==='image'?'foto':kind==='video'?'video':kind==='gif'?'GIF':'dokumen'}</h3>${pv}<textarea id="caT" rows="2" style="margin-top:10px" placeholder="Tambahkan keterangan…" ${kind==='file'?'hidden':''}></textarea><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" id="caNo">Batal</button><button class="btn" id="caOk">Kirim</button></div>`);
  const done=()=>{if(u)URL.revokeObjectURL(u)};$('#caNo').onclick=()=>{done();closeModal()};
  $('#caOk').onclick=async()=>{const cap=$('#caT').value.trim();$('#caOk').disabled=true;
    try{toast('Mengunggah…');const file=kind==='image'?await compress(f):f;const url=await upload(file,me.id);closeModal();await send({kind,media_url:url,media_name:f.name,body:kind==='file'?'':cap})}catch(x){toast(x.message||'Gagal mengunggah');$('#caOk').disabled=false;return}done()}}

/* ---- pesan suara ---- */
const VA=new Map();
function voiceHtml(m){return `<div class="vc" data-v="${m.id}"><button class="vp" aria-label="Putar">▶</button><input class="vr" type="range" min="0" max="1000" value="0" aria-label="Posisi"><span class="vt">${dur(+m.body||0)}</span></div>`}
function bindVoice(box){
  $$('.vc',box).forEach(el=>{const id=el.dataset.v,m=S.msgs.find(x=>x.id===id);if(!m)return;let a=VA.get(id);
    const ui=()=>{const e=document.querySelector(`.vc[data-v="${id}"]`);if(!e)return;const a=VA.get(id);const tot=isFinite(a?.duration)&&a.duration>0?a.duration:(+m.body||0);
      e.querySelector('.vp').textContent=a&&!a.paused?'⏸':'▶';e.querySelector('.vr').value=a&&tot?Math.round(a.currentTime/tot*1000):0;e.querySelector('.vt').textContent=a&&!a.paused?dur(a.currentTime):dur(tot)};
    const mk=()=>{const x=new Audio(m.media_url);x.preload='metadata';x.ontimeupdate=ui;x.onended=()=>{x.currentTime=0;ui()};x.onpause=ui;x.onplay=ui;VA.set(id,x);return x};
    el.querySelector('.vp').onclick=()=>{a=VA.get(id)||mk();if(a.paused){VA.forEach((o,k)=>{if(k!==id)o.pause()});a.play().catch(()=>toast('Tidak bisa memutar suara'))}else a.pause()};
    el.querySelector('.vr').oninput=e=>{a=VA.get(id)||mk();const tot=isFinite(a.duration)&&a.duration>0?a.duration:(+m.body||0);a.currentTime=e.target.value/1000*tot;ui()};
    if(VA.get(id))ui()})}
const REC={on:false};const maxRec=()=>LIVE?60:300;
function syncSend(){const b=$('#bSend');if(!b)return;const has=$('#txt').value.trim().length>0;b.textContent=has?'➤':'🎤';b.title=has?'Kirim (tahan untuk menjadwalkan)':'Tahan untuk merekam suara';b.dataset.mode=has?'send':'mic'}
function recBar(on){$('#recBar').hidden=!on;if(on){$('#recBar').classList.remove('cancel');$('#recT').textContent='0:00'}}
async function recStart(e){
  if(REC.on)return;if(!S.cur||$('#txt').disabled)return;REC.on=true;REC.released=false;REC.cancel=false;REC.x0=e.clientX;REC.chat=S.cur.key;
  try{
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==='undefined')throw new Error('nomic');
    const st=await navigator.mediaDevices.getUserMedia({audio:true});
    if(REC.released){st.getTracks().forEach(t=>t.stop());REC.on=false;return toast('Tahan tombol mikrofon untuk merekam')}
    const mt=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
    const mr=new MediaRecorder(st,mt?{mimeType:mt,audioBitsPerSecond:LIVE?16000:32000}:{audioBitsPerSecond:LIVE?16000:32000});
    REC.chunks=[];mr.ondataavailable=ev=>{if(ev.data&&ev.data.size)REC.chunks.push(ev.data)};REC.st=st;REC.mr=mr;REC.t0=Date.now();REC.mt=mr.mimeType||mt||'audio/webm';
    mr.start(250);recBar(true);
    REC.iv=setInterval(()=>{const s=(Date.now()-REC.t0)/1000;$('#recT').textContent=dur(s);if(s>=maxRec())recEnd(true)},200);
  }catch(x){REC.on=false;toast(LIVE?'Mikrofon diblokir di halaman artefak. Rekam suara berfungsi di versi yang di-hosting (index.html).':'Mikrofon tidak bisa diakses. Izinkan akses mikrofon di browser.')}}
function recMove(e){if(!REC.on||!REC.mr)return;const dx=e.clientX-REC.x0;REC.cancel=dx<-90;$('#recBar').classList.toggle('cancel',REC.cancel);$('#recHint').textContent=REC.cancel?'Lepaskan untuk membatalkan':'‹ Geser ke kiri untuk batal'}
function recEnd(send){
  if(!REC.on)return;if(!REC.mr){REC.released=true;return}
  const mr=REC.mr,st=REC.st,secs=(Date.now()-REC.t0)/1000,cancel=REC.cancel||!send,chunks=REC.chunks,mt=REC.mt,key=REC.chat;clearInterval(REC.iv);REC.on=false;REC.mr=null;
  mr.onstop=async()=>{st.getTracks().forEach(t=>t.stop());recBar(false);
    if(cancel)return toast('Rekaman dibatalkan');if(secs<1)return toast('Tahan tombol mikrofon untuk merekam');
    try{const ext=/ogg/.test(mt)?'ogg':/mp4/.test(mt)?'m4a':'webm';const file=new File(chunks,'suara.'+ext,{type:mt.split(';')[0]});toast('Mengirim suara…');const url=await upload(file,me.id);await send({kind:'voice',body:String(Math.round(secs)),media_url:url,media_name:'suara.'+ext},key)}catch(x){toast(x.message||'Gagal mengirim suara')}};
  try{mr.stop()}catch{recBar(false)}}
(function(){const b=$('#bSend');let lp=false,tm=null,sx=0;b.style.touchAction='none';
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('pointerdown',e=>{lp=false;sx=e.clientX;try{b.setPointerCapture(e.pointerId)}catch{}
    if(b.dataset.mode==='mic'){e.preventDefault();recStart(e)}else{tm=setTimeout(()=>{lp=true;scheduleDialog()},550)}});
  b.addEventListener('pointermove',e=>recMove(e));
  b.addEventListener('pointerup',e=>{clearTimeout(tm);if(b.dataset.mode==='mic'){recEnd(true);return}if(lp){lp=false;return}sendText()});
  b.addEventListener('pointercancel',()=>{clearTimeout(tm);if(REC.on)recEnd(false)});
  $('#recX').onclick=()=>recEnd(false)})();

/* ---- tanda dilihat (untuk "Info pesan") ---- */
async function markSeen(){
  const c=S.cur;if(!c||document.visibilityState!=='visible'||!me)return;
  const todo=S.msgs.filter(m=>keyOf(m)===c.key&&m.sender_id!==me.id&&!m.deleted&&liveMsg(m)&&!S.seen.has(m.id)).slice(-100);if(!todo.length)return;
  todo.forEach(m=>S.seen.add(m.id));
  const {error}=await sb.from('message_reads').upsert(todo.map(m=>({message_id:m.id,user_id:me.id})),{onConflict:'message_id,user_id',ignoreDuplicates:true});
  if(error)todo.forEach(m=>S.seen.delete(m.id))}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')markSeen()});
