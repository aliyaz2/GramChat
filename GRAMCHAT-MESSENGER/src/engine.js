/* ===================== MODE DEMO LOKAL (pengganti Supabase) =====================
   Data disimpan di localStorage browser ini; sinkron antar-tab lewat BroadcastChannel.
   Hanya untuk mencoba aplikasi. Bukan database online dan tidak lintas perangkat. */
const TABLES=['users','profiles','wa_numbers','contacts','blocks','groups','group_members','group_invites','messages','reactions','hidden_chats','statuses','status_views','calls','notifications','chat_settings','message_reads','hidden_msgs','scheduled'];
const PK={wa_numbers:['user_id'],group_members:['group_id','user_id'],group_invites:['code'],contacts:['owner','contact_id'],hidden_chats:['user_id','chat_key'],status_views:['status_id','viewer_id'],blocks:['blocker','blocked'],reactions:['message_id','user_id','emoji'],chat_settings:['chat_id'],message_reads:['message_id','user_id'],hidden_msgs:['user_id','message_id']};
const encId=s=>String(s).replace(/[^A-Za-z0-9_.:+-]/g,c=>'@'+c.codePointAt(0).toString(16)+'@');
const docId=(t,r)=>PK[t]?PK[t].map(k=>encId(r[k])).join('~'):r.id;
const canon=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1)):v);
const ADMIN_USER='aliyazgochat.id',ADMIN_CODE='ALYGOAT',ADMIN_ID='adm-aliyazgochat-id';
function makeEngine(S){
const rnd=()=>crypto.randomUUID(),now=()=>new Date().toISOString();
let EV=[];const L=[];
const ev=(t,type,n,o)=>EV.push({table:t,eventType:type,new:n||{},old:o||{}});
const uid=()=>S.uid();
const code8=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%56]).join('');
const load=()=>S.load(),save=d=>S.save(d);
function mkProfile(d,id,username,silent,country){
  const adm=id===ADMIN_ID;
  const p={id,username,user_code:adm?ADMIN_CODE:S.userCode(d),country:adm?'ID':(country||'ID'),verified:adm,bio:'',avatar_url:null,online:false,last_seen:now(),privacy:{},created_at:now()};
  d.profiles.push(p);
  const m={group_id:'GRP000001',user_id:id,role:adm?'owner':'member',joined_at:now()};d.group_members.push(m);
  const G=d.groups.find(g=>g.id==='GRP000001');if(adm&&G)G.owner_id=id;if(!silent)ev('group_members','INSERT',m);return p}
const mem=(d,g,u)=>d.group_members.some(m=>m.group_id===g&&m.user_id===u&&m.role!=='pending');
const adm=(d,g,u)=>d.group_members.some(m=>m.group_id===g&&m.user_id===u&&(m.role==='owner'||m.role==='admin'));
const roleOf=(d,g,u)=>d.group_members.find(m=>m.group_id===g&&m.user_id===u)?.role;
const prof=(d,id)=>d.profiles.find(p=>p.id===id);
function canDm(d,r,u){if(!u||!r||u===r)return false;
  if(d.blocks.some(b=>(b.blocker===r&&b.blocked===u)||(b.blocker===u&&b.blocked===r)))return false;
  return (prof(d,r)?.privacy?.msg||'everyone')!=='contacts'||d.contacts.some(c=>c.owner===r&&c.contact_id===u)}
function canSeeStatus(d,o,u){if(o===u)return true;if(d.blocks.some(b=>b.blocker===o&&b.blocked===u))return false;
  const p=prof(d,o)?.privacy?.status||'everyone';return p==='everyone'||(p==='contacts'&&d.contacts.some(c=>c.owner===o&&c.contact_id===u))}
function canSend(d,g,u){const G=d.groups.find(x=>x.id===g);return !!G&&mem(d,g,u)&&(G.send_perm==='all'||adm(d,g,u))}
function vis(d,t,r,u){if(!u)return t==='profiles';
  switch(t){
   case'profiles':return true;
   case'messages':if(r.expires_at&&new Date(r.expires_at)<=new Date())return false;return r.sender_id===u||r.recipient_id===u||(!!r.group_id&&mem(d,r.group_id,u));
   case'reactions':{const m=d.messages.find(x=>x.id===r.message_id);return !!m&&vis(d,'messages',m,u)}
   case'groups':return mem(d,r.id,u);
   case'group_members':return r.user_id===u||mem(d,r.group_id,u)||adm(d,r.group_id,u);
   case'group_invites':return adm(d,r.group_id,u);
   case'wa_numbers':return r.user_id===u||r.public===true;case'contacts':return r.owner===u;case'blocks':return r.blocker===u;case'hidden_chats':case'notifications':return r.user_id===u;
   case'calls':return r.caller===u||r.callee===u;
   case'chat_settings':return canChat(d,r.chat_id,u);
   case'message_reads':{const m=d.messages.find(x=>x.id===r.message_id);return r.user_id===u||(!!m&&m.sender_id===u)}
   case'hidden_msgs':case'scheduled':return r.user_id===u;
   case'statuses':return new Date(r.expires_at)>new Date()&&canSeeStatus(d,r.user_id,u);
   case'status_views':{const s=d.statuses.find(x=>x.id===r.status_id);return r.viewer_id===u||(!!s&&s.user_id===u)}
  }return false}
function canChat(d,cid,u){cid=String(cid||'');if(cid.startsWith('g:'))return mem(d,cid.slice(2),u);
  if(cid.startsWith('d:')){const [a,b]=cid.slice(2).split('_');return !!u&&(u===a||u===b)}return false}
function pinOk(d,r,u,old){if(!r.pinned||(old&&old.pinned===r.pinned))return true;const m=d.messages.find(x=>x.id===r.pinned);if(!m)return false;
  const k=m.group_id?'g:'+m.group_id:'d:'+[m.sender_id,m.recipient_id].sort().join('_');if(k!==r.chat_id)return false;
  return m.sender_id===u||(!!m.group_id&&adm(d,m.group_id,u))}
const canIns=(d,t,r,u)=>{switch(t){
  case'chat_settings':return canChat(d,r.chat_id,u)&&r.updated_by===u&&pinOk(d,r,u,null);
  case'message_reads':{const m=d.messages.find(x=>x.id===r.message_id);return r.user_id===u&&!!m&&vis(d,'messages',m,u)}
  case'hidden_msgs':case'scheduled':return r.user_id===u;
  case'messages':return r.sender_id===u&&((!r.group_id&&!!r.recipient_id&&canDm(d,r.recipient_id,u))||(!!r.group_id&&!r.recipient_id&&canSend(d,r.group_id,u)));
  case'reactions':return r.user_id===u&&vis(d,'reactions',r,u);
  case'wa_numbers':return r.user_id===u;case'contacts':return r.owner===u;case'blocks':return r.blocker===u;case'hidden_chats':return r.user_id===u;
  case'statuses':return r.user_id===u;case'status_views':return r.viewer_id===u;case'calls':return r.caller===u&&canDm(d,r.callee,u)}return false};
const canWr=(t,r,u,d)=>{switch(t){
  case'chat_settings':return !!d&&canChat(d,r.chat_id,u);
  case'message_reads':case'hidden_msgs':case'scheduled':return r.user_id===u}
  return ({wa_numbers:r.user_id===u,profiles:r.id===u,contacts:r.owner===u,hidden_chats:r.user_id===u,notifications:r.user_id===u,calls:r.caller===u||r.callee===u,blocks:r.blocker===u,statuses:r.user_id===u,reactions:r.user_id===u,status_views:r.viewer_id===u})[t]||false};
const DEF={messages:()=>({id:rnd(),expires_at:null,edited:false,body:'',kind:'text',media_url:null,media_name:null,reply_to:null,status:'sent',deleted:false,recipient_id:null,group_id:null,created_at:now()}),
  statuses:()=>({id:rnd(),kind:'text',body:null,bg:null,media_url:null,created_at:now(),expires_at:new Date(Date.now()+864e5).toISOString()}),
  calls:()=>({id:rnd(),kind:'voice',status:'calling',duration:0,created_at:now()}),notifications:()=>({id:rnd(),read:false,created_at:now()}),
  scheduled:()=>({id:rnd(),created_at:now()}),message_reads:()=>({read_at:now()}),chat_settings:()=>({updated_at:now()}),contacts:()=>({alias:null}),hidden_chats:()=>({hidden_at:now()}),status_views:()=>({viewed_at:now()})};
const RLS=()=>new Error('new row violates row-level security policy');
function local(x){const d=load(),me=uid();
  L.filter(l=>l.live&&l.pg&&l.table===x.table&&(l.event==='*'||l.event===x.eventType)).forEach(l=>{
    const row=x.eventType==='DELETE'?x.old:x.new;if(vis(d,x.table,row,me))setTimeout(()=>l.cb({eventType:x.eventType,new:x.new,old:x.old,table:x.table}),0)})}
function flush(){const e=EV;EV=[];e.forEach(x=>{local(x);S.post({k:'pg',e:x})})}
S.recv=o=>{if(o.k==='pg')local(o.e);else if(o.k==='b')L.filter(l=>l.live&&l.bcast&&l.name===o.name&&l.event===o.event).forEach(l=>l.cb({payload:o.payload}))};

class B{
  constructor(t){this.t=t;this.op='select';this.f=[];this.ord=null;this.lim=null;this.mode=null;this.ret=false;this.cols='*'}
  select(c){this.cols=c||'*';if(this.op!=='select')this.ret=true;return this}
  insert(r){this.op='insert';this.rows=Array.isArray(r)?r:[r];return this}
  upsert(r){this.op='upsert';this.rows=Array.isArray(r)?r:[r];return this}
  update(o){this.op='update';this.obj=o;return this}
  delete(){this.op='delete';return this}
  eq(k,v){this.f.push(r=>r[k]===v);return this}
  neq(k,v){this.f.push(r=>r[k]!==v);return this}
  gt(k,v){this.f.push(r=>new Date(r[k])>new Date(v));return this}
  in(k,a){this.f.push(r=>a.includes(r[k]));return this}
  ilike(k,p){const s=String(p).replace(/%/g,'').toLowerCase();this.f.push(r=>String(r[k]??'').toLowerCase().includes(s));return this}
  or(str){const gs=[...str.matchAll(/and\(([^)]*)\)/g)].map(m=>m[1].split(',').map(c=>{const [k,,...v]=c.split('.');return [k,v.join('.')]}));
    this.f.push(r=>gs.some(g=>g.every(([k,v])=>String(r[k])===v)));return this}
  order(c,o){this.ord=[c,!(o&&o.ascending===false)];return this}
  limit(n){this.lim=n;return this}
  single(){this.mode='single';return this}
  maybeSingle(){this.mode='maybe';return this}
  then(a,b){return Promise.resolve().then(async()=>{try{const r=this._run();flush();const er=S.settle&&await S.settle();if(er)return {data:null,error:{message:er}};return r}catch(e){EV=[];return {data:null,error:{message:e.message}}}}).then(a,b)}
  _run(){
    const d=load(),me=uid(),t=this.t,T=d[t];if(!T||t==='users')throw new Error('Tabel tidak tersedia');
    const pass=r=>this.f.every(f=>f(r));let out;
    if(this.op==='insert'||this.op==='upsert'){out=[];
      for(const r0 of this.rows){let row={...r0};const pk=PK[t];
        if(this.op==='upsert'&&pk){const ex=T.find(r=>pk.every(k=>r[k]===row[k]));
          if(ex){if(!canWr(t,ex,me,d)||(t==='chat_settings'&&!pinOk(d,{...ex,...row},me,ex)))throw RLS();const o={...ex};Object.assign(ex,row);ev(t,'UPDATE',ex,o);out.push(ex);continue}}
        row={...(DEF[t]?DEF[t]():{}),...row};if(!canIns(d,t,row,me))throw RLS();T.push(row);ev(t,'INSERT',row);out.push(row)}
      save(d)}
    else if(this.op==='update'){out=T.filter(r=>vis(d,t,r,me)&&canWr(t,r,me,d)&&pass(r));
      const obj=t==='profiles'?(({user_code,verified,country,id,...x})=>x)(this.obj):this.obj;
      out.forEach(r=>{if(t==='chat_settings'&&!pinOk(d,{...r,...obj},me,r))throw RLS();const o={...r};Object.assign(r,obj);
        if(t==='profiles'){if(!/^[a-z0-9_.]{3,20}$/.test(r.username)||T.some(x=>x.id!==r.id&&x.username===r.username)){Object.assign(r,o);throw new Error('duplicate key value violates unique constraint')}}
        ev(t,'UPDATE',r,o)});save(d)}
    else if(this.op==='delete'){out=T.filter(r=>vis(d,t,r,me)&&canWr(t,r,me,d)&&pass(r));d[t]=T.filter(r=>!out.includes(r));out.forEach(r=>ev(t,'DELETE',null,r));save(d)}
    else{out=T.filter(r=>vis(d,t,r,me)&&pass(r));
      if(this.ord){const [c,asc]=this.ord;out=[...out].sort((a,b)=>(a[c]>b[c]?1:a[c]<b[c]?-1:0)*(asc?1:-1))}
      if(this.lim!=null)out=out.slice(0,this.lim);
      if(this.cols.includes('groups(')){out=out.map(r=>{const g=d.groups.find(x=>x.id===r.group_id);return {...r,groups:g&&mem(d,g.id,me)?g:null}})}}
    if(!(this.op==='select'||this.ret))return {data:null,error:null};
    if(this.mode==='single'){if(out.length!==1)return {data:null,error:{message:'JSON object requested, multiple (or no) rows returned'}};return {data:out[0],error:null}}
    if(this.mode==='maybe')return {data:out[0]||null,error:null};
    return {data:out,error:null}}
}

/* ---- RPC (padanan fungsi SQL di schema.sql) ---- */
function notify(d,u,kind,body){const n={id:rnd(),user_id:u,kind,body,read:false,created_at:now()};d.notifications.push(n);ev('notifications','INSERT',n)}
function addM(d,g,u,role){const m={group_id:g,user_id:u,role:role||'member',joined_at:now()};d.group_members.push(m);ev('group_members','INSERT',m)}
function setM(d,g,u,role){const m=d.group_members.find(x=>x.group_id===g&&x.user_id===u);const o={...m};m.role=role;ev('group_members','UPDATE',m,o)}
function delM(d,g,u){const m=d.group_members.find(x=>x.group_id===g&&x.user_id===u);d.group_members=d.group_members.filter(x=>x!==m);ev('group_members','DELETE',null,m)}
function resolveG(d,q){const s=String(q).trim();let g=d.groups.find(x=>x.id===s.toUpperCase());
  if(!g){const i=d.group_invites.find(i=>i.code===s&&i.active);if(i)g=d.groups.find(x=>x.id===i.group_id)}return g}
function needAdm(d,g,u){if(!adm(d,g,u))throw new Error('Hanya admin')}
const RPC={
 username_available:(d,u,a)=>String(a.u).toLowerCase()!==ADMIN_USER&&!d.profiles.some(p=>p.username===String(a.u).toLowerCase()),
 group_create(d,u,a){if(!u)throw new Error('Belum login');if(!String(a.p_name||'').trim())throw new Error('Nama grup wajib diisi');
   const id=S.groupId(d);const g={id,name:a.p_name.trim(),description:a.p_desc||'',avatar_url:null,owner_id:u,is_global:false,send_perm:'all',edit_perm:'admins',add_perm:'admins',approval:false,created_at:now()};
   d.groups.push(g);ev('groups','INSERT',g);addM(d,id,u,'owner');
   (a.p_members||[]).forEach(m=>{if(m!==u&&!mem(d,id,m)){addM(d,id,m);notify(d,m,'group_invite','Kamu ditambahkan ke grup '+g.name)}});
   d.group_invites.push({code:code8(),group_id:id,active:true,created_by:u,created_at:now()});return id},
 group_preview(d,u,a){const g=resolveG(d,a.q);if(!g)return [];return [{id:g.id,name:g.name,description:g.description,avatar_url:g.avatar_url,members:d.group_members.filter(m=>m.group_id===g.id&&m.role!=='pending').length,approval:g.approval,my_role:roleOf(d,g.id,u)||null}]},
 group_join(d,u,a){const g=resolveG(d,a.q);if(!g)throw new Error('Grup tidak ditemukan atau link tidak aktif');const cur=roleOf(d,g.id,u);
   if(cur&&cur!=='pending')return 'already:'+g.id;if(cur==='pending')return 'pending:'+g.id;
   const admins=d.group_members.filter(m=>m.group_id===g.id&&(m.role==='owner'||m.role==='admin')&&m.user_id!==u);
   if(g.approval){addM(d,g.id,u,'pending');admins.forEach(m=>notify(d,m.user_id,'join_request','Ada permintaan bergabung di '+g.name));return 'pending:'+g.id}
   addM(d,g.id,u);admins.forEach(m=>notify(d,m.user_id,'member_joined','Anggota baru di '+g.name));return 'joined:'+g.id},
 group_approve(d,u,a){needAdm(d,a.g,u);if(a.ok){if(roleOf(d,a.g,a.u)==='pending'){setM(d,a.g,a.u,'member');notify(d,a.u,'approved','Permintaan bergabung disetujui')}}else if(roleOf(d,a.g,a.u)==='pending')delM(d,a.g,a.u)},
 group_set_role(d,u,a){needAdm(d,a.g,u);if(!['admin','member'].includes(a.r))throw new Error('Peran tidak valid');const tr=roleOf(d,a.g,a.u),mr=roleOf(d,a.g,u);
   if(!tr||tr==='owner'||tr==='pending')throw new Error('Target tidak valid');if(a.r==='member'&&tr==='admin'&&mr!=='owner')throw new Error('Hanya admin utama yang dapat mencabut admin');
   setM(d,a.g,a.u,a.r);notify(d,a.u,'role',a.r==='admin'?'Kamu diangkat menjadi admin':'Status admin dicabut')},
 group_kick(d,u,a){needAdm(d,a.g,u);const tr=roleOf(d,a.g,a.u),mr=roleOf(d,a.g,u);if(!tr||tr==='owner')throw new Error('Tidak dapat mengeluarkan admin utama');
   if(tr==='admin'&&mr!=='owner')throw new Error('Hanya admin utama yang dapat mengeluarkan admin');delM(d,a.g,a.u);notify(d,a.u,'kicked','Kamu dikeluarkan dari sebuah grup')},
 group_add(d,u,a){const g=d.groups.find(x=>x.id===a.g);if(!g||!(adm(d,a.g,u)||(mem(d,a.g,u)&&g.add_perm==='all')))throw new Error('Tidak diizinkan menambah anggota');
   if(d.blocks.some(b=>b.blocker===a.u&&b.blocked===u))throw new Error('Pengguna tidak dapat ditambahkan');if(!roleOf(d,a.g,a.u)){addM(d,a.g,a.u);notify(d,a.u,'group_invite','Kamu ditambahkan ke grup')}},
 group_update_info(d,u,a){const g=d.groups.find(x=>x.id===a.g);if(!g||!(adm(d,a.g,u)||(mem(d,a.g,u)&&g.edit_perm==='all')))throw new Error('Tidak diizinkan mengubah info grup');
   const o={...g};if(String(a.p_name||'').trim())g.name=a.p_name.trim();if(a.p_desc!=null)g.description=a.p_desc;if(a.p_avatar)g.avatar_url=a.p_avatar;ev('groups','UPDATE',g,o)},
 group_update_settings(d,u,a){needAdm(d,a.g,u);const g=d.groups.find(x=>x.id===a.g),o={...g};Object.assign(g,{send_perm:a.p_send,edit_perm:a.p_edit,add_perm:a.p_add,approval:!!a.p_approval});ev('groups','UPDATE',g,o)},
 group_leave(d,u,a){if(a.g==='GRP000001')throw new Error('Grup Global tidak dapat ditinggalkan');const mr=roleOf(d,a.g,u);
   if(mr==='owner'&&d.group_members.some(m=>m.group_id===a.g&&m.user_id!==u&&m.role!=='pending'))throw new Error('Alihkan kepemilikan terlebih dahulu');
   delM(d,a.g,u);if(!d.group_members.some(m=>m.group_id===a.g))RPC._rm(d,a.g)},
 _rm(d,g){const G=d.groups.find(x=>x.id===g);if(!G)return;d.group_members.filter(m=>m.group_id===g).forEach(m=>ev('group_members','DELETE',null,m));
   d.group_members=d.group_members.filter(m=>m.group_id!==g);d.group_invites=d.group_invites.filter(i=>i.group_id!==g);d.messages=d.messages.filter(m=>m.group_id!==g);d.groups=d.groups.filter(x=>x.id!==g);ev('groups','DELETE',null,G)},
 group_transfer(d,u,a){if(roleOf(d,a.g,u)!=='owner')throw new Error('Hanya admin utama');const tr=roleOf(d,a.g,a.u);if(tr!=='admin'&&tr!=='member')throw new Error('Target bukan anggota');
   setM(d,a.g,u,'admin');setM(d,a.g,a.u,'owner');const g=d.groups.find(x=>x.id===a.g),o={...g};g.owner_id=a.u;ev('groups','UPDATE',g,o);notify(d,a.u,'role','Kamu menjadi admin utama grup')},
 group_delete(d,u,a){if(roleOf(d,a.g,u)!=='owner')throw new Error('Hanya admin utama');if(d.groups.find(x=>x.id===a.g)?.is_global)throw new Error('Grup Global tidak dapat dihapus');RPC._rm(d,a.g)},
 group_invite_new(d,u,a){needAdm(d,a.g,u);d.group_invites.forEach(i=>{if(i.group_id===a.g)i.active=false});const c=code8();d.group_invites.push({code:c,group_id:a.g,active:true,created_by:u,created_at:now()});return c},
 group_invite_revoke(d,u,a){needAdm(d,a.g,u);d.group_invites.forEach(i=>{if(i.group_id===a.g)i.active=false})},
 mark_delivered(d,u){d.messages.forEach(m=>{if(m.recipient_id===u&&m.status==='sent'){const o={...m};m.status='delivered';ev('messages','UPDATE',m,o)}})},
 mark_read(d,u,a){d.messages.forEach(m=>{if(m.recipient_id===u&&m.sender_id===a.other&&m.status!=='read'){const o={...m};m.status='read';ev('messages','UPDATE',m,o)}})},
 edit_message(d,u,a){const m=d.messages.find(x=>x.id===a.mid&&x.sender_id===u&&x.kind==='text'&&!x.deleted);const b=String(a.newbody||'');if(m&&b.length<=4000){const o={...m};m.body=b;m.edited=true;ev('messages','UPDATE',m,o)}},
 purge_expired(d,u){const n=Date.now();const gone=d.messages.filter(m=>m.expires_at&&new Date(m.expires_at)<=n&&vis({...d,messages:[]},'messages',{...m,expires_at:null},u));d.messages=d.messages.filter(m=>!gone.includes(m));gone.forEach(m=>ev('messages','DELETE',null,m))},
 delete_message(d,u,a){const m=d.messages.find(x=>x.id===a.mid&&(x.sender_id===u||(x.group_id&&adm(d,x.group_id,u))));if(m){const o={...m};m.deleted=true;m.body='';m.media_url=null;ev('messages','UPDATE',m,o)}}
};
const rpc=(fn,args)=>({then(a,b){return Promise.resolve().then(async()=>{try{if(!RPC[fn]||fn[0]==='_')throw new Error('Fungsi tidak ada');const d=load();const r=RPC[fn](d,uid(),args||{});save(d);flush();const er=S.settle&&await S.settle();if(er)return {data:null,error:{message:er}};return {data:r===undefined?null:r,error:null}}catch(e){EV=[];return {data:null,error:{message:e.message}}}}).then(a,b)}});


function channel(name){const ch={name,_l:[],
  on(type,cfg,cb){const l={name,cb,live:false,event:cfg.event};if(type==='postgres_changes'){l.pg=true;l.table=cfg.table}else l.bcast=true;ch._l.push(l);L.push(l);return ch},
  subscribe(cb){ch._l.forEach(l=>l.live=true);setTimeout(()=>cb&&cb('SUBSCRIBED'),0);return ch},
  send(m){S.post({k:'b',name,event:m.event,payload:m.payload});return Promise.resolve('ok')},
  _x(){ch._l.forEach(l=>{l.live=false;const i=L.indexOf(l);if(i>=0)L.splice(i,1)})}};return ch}

return {from:t=>new B(t),rpc,channel,removeChannel:c=>c&&c._x(),mkProfile,flush,ev,remote:x=>local(x),RPC};
}

const hexs=u8=>[...new Uint8Array(u8)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function hashPw(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
  return hexs(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256))}
function makeAccounts(env){
  const S=env.S,eng=env.eng,SKEY=env.key;
  const unOf=email=>String(email||'').split('@')[0].toLowerCase();
  const sess=()=>({user:{id:S.cur,email:'live'}});
  const persist=u=>{try{(env.store||localStorage).setItem(SKEY,JSON.stringify({id:u.id,h:u.hash.slice(0,24)}))}catch{}};
  const me=()=>S.cur?env.D().profiles.find(p=>p.id===S.cur)||null:null;
  async function seedAdmin(){const D=env.D();if(D.users.some(u=>u.username===ADMIN_USER))return;
    const salt=hexs(crypto.getRandomValues(new Uint8Array(16))),hash=await hashPw('admin123',salt);
    D.users.push({id:ADMIN_ID,username:ADMIN_USER,salt,hash,created_at:new Date().toISOString()});
    if(!D.profiles.some(p=>p.id===ADMIN_ID))eng.mkProfile(D,ADMIN_ID,ADMIN_USER,true,'ID');
    env.save(D);if(env.settle)await env.settle()}
  const auth={
    async signUp({email,password,options}){const D=env.D();const un=String(options?.data?.username||unOf(email)).toLowerCase();const ct=String(options?.data?.country||'ID').toUpperCase().slice(0,2);
      if(!/^[a-z0-9_.]{3,20}$/.test(un)||un===ADMIN_USER||D.users.some(u=>u.username===un)||D.profiles.some(p=>p.username===un))return {data:{user:null,session:null},error:{message:'User already registered'}};
      const salt=hexs(crypto.getRandomValues(new Uint8Array(16))),hash=await hashPw(password,salt);
      const D2=env.D();if(D2.users.some(u=>u.username===un))return {data:{user:null,session:null},error:{message:'User already registered'}};
      const id=crypto.randomUUID(),u={id,username:un,salt,hash,created_at:new Date().toISOString()};
      D2.users.push(u);S.cur=id;eng.mkProfile(D2,id,un,false,ct);env.save(D2);eng.flush();const er=env.settle?await env.settle():null;
      if(er){S.cur=null;return {data:{user:null,session:null},error:{message:er}}}
      persist(u);return {data:{user:sess().user,session:sess()},error:null}},
    async signInWithPassword({email,password}){const D=env.D();const u=D.users.find(x=>x.username===unOf(email));
      if(!u||await hashPw(password,u.salt)!==u.hash)return {data:{user:null,session:null},error:{message:'Invalid login credentials'}};
      S.cur=u.id;persist(u);return {data:{user:sess().user,session:sess()},error:null}},
    async getSession(){let s=null;try{s=JSON.parse((env.store||localStorage).getItem(SKEY))}catch{}
      const D=env.D();const u=s&&D.users.find(x=>x.id===s.id);if(u&&u.hash.slice(0,24)===s.h&&D.profiles.some(p=>p.id===u.id)){S.cur=u.id;return {data:{session:sess()}}}return {data:{session:null}}},
    async signOut(){S.cur=null;try{(env.store||localStorage).removeItem(SKEY)}catch{}return {error:null}},
    async updateUser(o){const D=env.D();const u=D.users.find(x=>x.id===S.cur);if(!u)return {error:{message:'Belum login'}};
      if(o.email){const un=unOf(o.email);if(un===ADMIN_USER&&u.id!==ADMIN_ID||D.users.some(x=>x.id!==u.id&&x.username===un))return {error:{message:'Username sudah digunakan'}};u.username=un}
      if(o.password){u.salt=hexs(crypto.getRandomValues(new Uint8Array(16)));u.hash=await hashPw(o.password,u.salt)}
      env.save(D);const er=env.settle?await env.settle():null;if(er)return {error:{message:er}};persist(u);return {data:{user:{id:u.id}},error:null}}};
  return {auth,seedAdmin,me};
}
