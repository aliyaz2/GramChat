import re
S='/tmp/claude-0/-home-claude/eff43659-1751-5aef-834e-f0c37f33ecce/scratchpad/'
page=open('src/page.html').read()
page=page.replace('/*@@CHAT2@@*/',open('src/chat2.js').read())
eng=open('src/engine.js').read()
page=page.replace("sb=makeDemoClient();","sb=await makeDemoClient();")
# ---- standalone (Supabase + demo) ----
idx=page.replace('/*@@ENGINE@@*/',eng+'\n'+open('src/demo.js').read())
open('index.html','w').write(idx)
# ---- artifact (live shared db) ----
a=page.replace('/*@@ENGINE@@*/',eng+'\n'+open('src/live.js').read())
a=a.replace('<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>\n','')
a=a.replace('<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon.svg">','')
def rep(x,y):
    global a
    assert x in a,x[:80]
    a=a.replace(x,y,1)
i=a.index("  const sv=ls.get('gc_cfg',null);");j=a.index("  authInit();",i)
a=a[:i]+"""  LIVE=true;try{sb=await makeLiveClient(window.claude)}catch(e){console.warn(e);sb=null}
  if(!sb){$('#setup').hidden=false;$('#setup .box').innerHTML='<div class="logo">GramChat Messenger</div><h3>Halaman ini butuh akun claude.ai</h3><p>Buka lewat link yang dibagikan sambil masuk ke claude.ai. Pemilik halaman perlu memberi akses <b>Contributor</b> agar kamu bisa menulis pesan.</p>';return}
  $('#demoBanner').hidden=false;
"""+a[j:]
a=re.sub(r"function setupWizard\(\)\{.*?\n\}\n\n","",a,count=1,flags=re.S)
a=a.replace("let sb,me=null,DEMO=false;","let sb,me=null,DEMO=false,LIVE=false;")
a=a.replace("${DEMO?'Mode demo (lokal)':'Supabase · Realtime · Storage'}","Database bersama (Artifact) · Realtime")
rep("closeModal();if(CALL)return toast('Sedang dalam panggilan');","closeModal();if(LIVE)return toast('Panggilan suara/video tidak bisa dijalankan di halaman ini: mikrofon, kamera, dan WebRTC diblokir. Pakai versi hosting sendiri.');if(CALL)return toast('Sedang dalam panggilan');")
a=re.sub(r'<div id="demoBanner".*?</div>','<div id="demoBanner" hidden style="background:var(--out);border-radius:10px;padding:8px 10px;font-size:12px;margin-top:10px">🌐 <b>Mode langsung</b>: buat akun sebanyak yang kamu mau; semua akun memakai database bersama. Panggilan suara/video belum tersedia di halaman ini.</div>',a,count=1,flags=re.S)
a=a.replace('<div class="sw"><span>Ganti backend</span><button class="btn sm ghost" id="rstB">Atur ulang</button></div>\n  ','')
a=a.replace("$('#rstB').onclick=async()=>{if(!(await confirmX('Hapus pengaturan backend di browser ini dan keluar?','Hapus')))return;try{localStorage.removeItem('gc_cfg');localStorage.removeItem('gc_mode')}catch{}await logout()};\n  ","")
a=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Aplikasi chat bergaya WhatsApp bernama GramChat Messenger. Daftar akun dengan username, password, dan pilihan negara; chat pribadi dan grup, kunci chat, sematkan chat, kontak, status 24 jam, centang biru untuk admin. Semua akun memakai database bersama.">',a)
open('live_full.html','w').write(a)
w=a.replace('<!doctype html>\n','').replace('<html lang="id">\n','').replace('<head>\n','').replace('<meta charset="utf-8">\n','')
w=re.sub(r'<meta name="viewport"[^>]*>\n','',w).replace('</head>\n<body>\n','').replace('</body>\n</html>\n','').replace('<meta name="claude:viewport-fit-sides" content="cover">\n','')
open('artifact.html','w').write(w)
for n,t in (('idx',idx),('art',w)):
    open(S+n+'.js','w').write('\n'.join(re.findall(r'<script>(.*?)</script>',t,re.S)))
