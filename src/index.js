async function verifyCloudflareAccess(request, env) {
  const team = String(env.ACCESS_TEAM_DOMAIN || "").trim().replace("https://", "").replace("http://", "").replace(/\/+$/, "");
  const audience = String(env.ACCESS_AUD || "").trim();
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!team || !audience || !token) return false;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const decode = (value) => JSON.parse(atob(value.replace(/-/g, "+").replace(/_/g, "/")));
    const header = decode(parts[0]);
    const payload = decode(parts[1]);
    if (header.alg !== "RS256" || !header.kid) return false;
    const issuer = "https://" + team;
    const now = Math.floor(Date.now() / 1000);
    if (payload.iss !== issuer || !Array.isArray(payload.aud) || !payload.aud.includes(audience)) return false;
    if (typeof payload.exp !== "number" || payload.exp <= now || (payload.nbf && payload.nbf > now)) return false;
    const certResponse = await fetch(issuer + "/cdn-cgi/access/certs", { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!certResponse.ok) return false;
    const certs = await certResponse.json();
    const jwk = (certs.keys || []).find((key) => key.kid === header.kid);
    if (!jwk) return false;
    const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const signature = Uint8Array.from(atob(parts[2].replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
    const data = new TextEncoder().encode(parts[0] + "." + parts[1]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, signature, data);
  } catch {
    return false;
  }
}

const html = (body) => new Response(body, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Enforce HTTPS for every Admin/API request; never serve the panel over plaintext HTTP.
    if (url.protocol !== "https:") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }
    if (request.method === "OPTIONS") return new Response(null, { headers: { "Access-Control-Allow-Origin": url.origin, "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" } });

    if (url.pathname === "/health" && request.method === "GET") {
      return json({ status: "ok", worker: "tinhbatluc-admin", tblAdminBinding: Boolean(env.TBL_ADMIN), cloudflareAccessConfigured: Boolean(env.ACCESS_TEAM_DOMAIN && env.ACCESS_AUD) });
    }

    if (url.pathname === "/" || url.pathname === "/admin") {
      return html("<!doctype html>\n<html lang=\"vi\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<title>SEVER KEY ⚜️ · Kho Key</title>\n<link href=\"https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;800&display=swap\" rel=\"stylesheet\">\n<style>\n:root{color-scheme:dark;--bg:#090817;--card:#17132b;--ink:#f5efff;--mut:#b5a8d2;--line:#49366d;--a:#a855f7;--b:#6d5dfc;--gold:#c7a2ff;--bad:#ff668b}\n*{box-sizing:border-box;margin:0}\nbody{font:15px/1.6 'Be Vietnam Pro',system-ui,sans-serif;background:var(--bg);color:var(--ink);padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);overflow-x:hidden}\ncanvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}\nmain{position:relative;z-index:1;max-width:760px;margin:auto;padding:28px 16px}\nheader{display:flex;gap:14px;align-items:center;margin-bottom:24px}\nh1{font-size:clamp(28px,8vw,44px);font-weight:800;line-height:1.15;background:linear-gradient(90deg,var(--a),var(--b),var(--gold),var(--a));background-size:300%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:flow 7s linear infinite}\np{color:var(--mut)}\n.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px}\n.box{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;animation:rise .6s both}\n.stats .box:nth-child(2){animation-delay:.1s}.stats .box:nth-child(3){animation-delay:.2s}\n.stats b{display:block;font-size:30px;font-variant-numeric:tabular-nums}\n.stats span{font-size:12px;color:var(--mut)}\nnav{display:grid;grid-template-columns:1fr 1fr;position:relative;background:var(--card);border-radius:14px;padding:4px;margin-bottom:14px}\nnav i{position:absolute;inset:4px auto 4px 4px;width:calc(50% - 4px);background:var(--a);border-radius:11px;transition:transform .45s cubic-bezier(.3,1.5,.5,1)}\nnav button{position:relative;background:none;color:var(--ink)}\nnav button.on{color:var(--card)}\nbutton,input,select{font:inherit;border-radius:11px;border:1px solid transparent;padding:11px 14px}\nbutton{cursor:pointer;font-weight:700;background:var(--line);color:var(--ink);overflow:hidden;position:relative;transition:transform .15s}\nbutton:active{transform:scale(.95)}\nbutton:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid var(--gold)}\ninput,select{width:100%;background:var(--bg);color:var(--ink);border-color:var(--line)}\nlabel{display:block;font-weight:500;margin-top:12px}\n.go{width:100%;margin-top:18px}\n.ripple{position:absolute;width:20px;height:20px;border-radius:50%;background:#fff8;transform:translate(-50%,-50%);animation:rip .6s forwards;pointer-events:none}\n.view{display:none}.view.on{display:block;animation:rise .4s both}\nul{list-style:none;padding:0;margin-top:12px}\nli{display:flex;gap:8px;align-items:center;justify-content:space-between;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin-bottom:8px;animation:drop .45s both}\nli code{font-size:13px;word-break:break-all;font-weight:700}\nli small{display:block;color:var(--mut)}\nli.dead code{text-decoration:line-through;color:var(--bad)}\nli.out{animation:out .4s forwards}\nli div:last-child{display:flex;gap:6px;flex-shrink:0}\nli button{padding:6px 10px;font-size:13px}\n.row{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}\n#toast{position:fixed;z-index:3;left:50%;bottom:0;margin-bottom:calc(20px + env(safe-area-inset-bottom));background:var(--ink);color:var(--bg);padding:10px 18px;border-radius:99px;transform:translate(-50%,200px);transition:transform .4s cubic-bezier(.3,1.5,.5,1);white-space:nowrap}\n#toast.on{transform:translate(-50%,0)}\n@keyframes flow{to{background-position:300%}}\n.created-keys{display:none;margin-top:14px;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--bg)}.created-keys.on{display:block}.created-keys strong{display:block;margin-bottom:8px;color:var(--gold)}.created-key{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid var(--line)}.created-key code{font-size:14px;overflow-wrap:anywhere}.created-key button{flex-shrink:0;padding:6px 12px;font-size:13px}\n@keyframes rise{from{opacity:0;transform:translateY(24px)}}\n@keyframes drop{from{opacity:0;transform:translateX(-30px) scale(.96)}}\n@keyframes out{to{opacity:0;transform:translateX(80px)}}\n@keyframes shine{60%,100%{left:120%}}\n@keyframes rip{to{width:500px;height:500px;opacity:0}}\nheader{display:block;text-align:center}\n.brand{display:flex;justify-content:center;align-items:center;gap:8px;padding:12px 0}\n.wing{font-size:clamp(30px,9vw,46px);line-height:1}\nbutton,nav,nav i{border-radius:999px}\nbutton{border:0;padding:11px 20px;background:color-mix(in srgb,var(--a) 13%,var(--card));color:var(--ink);font-weight:500;transition:transform .15s,filter .2s}\nbutton:hover{filter:brightness(1.08)}\nbutton:active{transform:scale(.96)}\nli button{padding:5px 14px}\nnav button{background:none}\n.go{padding:15px;background:var(--a);color:var(--card);font-weight:700}\n.go::after{display:none}\nbody{font-size:17px}\nlabel,input,select,button{font-size:17px}\nli code{font-size:15px}\nli small,.stats span{font-size:14px}\nli button{font-size:15px}\nbutton::before{content:\"\";position:absolute;top:0;bottom:0;left:-50px;width:30px;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--b) 55%,transparent),transparent);transform:skewX(-20deg);animation:sweep 3.2s ease-in-out infinite;pointer-events:none}\nbutton:hover{transform:translateY(-3px);box-shadow:0 8px 20px color-mix(in srgb,var(--a) 35%,transparent)}\nbutton:active{transform:scale(.93)}\n.ripple{background:currentColor;opacity:.35}\n.go{font-size:19px;animation:breathe 2.2s ease-in-out infinite}\nnav button:hover{box-shadow:none}\n@keyframes sweep{55%,100%{left:calc(100% + 50px)}}\n@keyframes breathe{50%{transform:scale(1.025);box-shadow:0 0 24px var(--a)}}\nh1 .ch{display:inline-block}\n.brand h1{animation:flow 7s linear infinite,pop .8s cubic-bezier(.2,1.6,.4,1) both}\n.stats .box{transition:transform .2s}\n.stats b.bump{animation:bump .6s}\n.spark{position:fixed;z-index:4;width:8px;height:8px;border-radius:50%;pointer-events:none}\n.go.busy{pointer-events:none;filter:saturate(1.6)}\n.go.busy::after{display:inline-block;position:static;content:\"\";width:16px;height:16px;margin-left:10px;vertical-align:-3px;border:3px solid currentColor;border-right-color:transparent;border-radius:50%;background:none;transform:none;animation:spin .6s linear infinite}\n@keyframes pop{from{opacity:0;transform:scale(.6)}}\n@keyframes bump{40%{transform:scale(1.35);color:var(--a)}}\n@keyframes spin{to{transform:rotate(360deg)}}\n.dot{display:inline-block;margin-right:6px;border-radius:50%;animation:ping 1.4s infinite}\n@keyframes ping{0%{transform:scale(.85);box-shadow:0 0 0 0 #3ddc84}60%{transform:scale(1.2)}100%{transform:scale(.85);box-shadow:0 0 0 14px #3ddc8400}}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}canvas{display:none}}\nbody::before,body::after{content:\"\";position:fixed;width:75vmax;height:75vmax;border-radius:50%;pointer-events:none;background:radial-gradient(circle,color-mix(in srgb,var(--a) 40%,transparent),transparent 68%);top:-30vmax;left:-25vmax;animation:aurora 9s ease-in-out infinite alternate}\nbody::after{background:radial-gradient(circle,color-mix(in srgb,var(--b) 40%,transparent),transparent 68%);top:auto;left:auto;bottom:-30vmax;right:-25vmax;animation-delay:-5s}\n@keyframes aurora{to{transform:translate(18vw,14vh) scale(1.3)}}\n@property --ang{syntax:'<angle>';initial-value:0deg;inherits:false}\n.box{border:2px solid transparent;background:linear-gradient(var(--card),var(--card)) padding-box,conic-gradient(from var(--ang),var(--line) 60%,var(--a),var(--b),var(--gold),var(--line)) border-box}\n.stats .box,.view.on{animation:rise .6s backwards,orbit 4s linear infinite}\n@keyframes orbit{to{--ang:360deg}}\ninput,select{transition:transform .25s,box-shadow .25s}\ninput:focus,select:focus{transform:scale(1.02);box-shadow:0 0 22px color-mix(in srgb,var(--b) 70%,transparent)}\nlabel{animation:drop .6s backwards}\nlabel:nth-of-type(2){animation-delay:.12s}label:nth-of-type(3){animation-delay:.24s}\n@media(prefers-reduced-motion:reduce){body::before,body::after{display:none}}\n</style>\n</head>\n<body>\n<canvas id=\"sky\"></canvas>\n<main>\n<header><div class=\"brand\"><h1>SEVER KEY</h1><span class=\"wing\" aria-hidden=\"true\">⚜️</span></div><p>Trung tâm quản lý Key · SEVER KEY ⚜️</p></header>\n<section class=\"stats\">\n<div class=\"box\"><b id=\"sAll\">0</b><span>Tổng số Key</span></div>\n<div class=\"box\"><b id=\"sOn\">0</b><span>Đang hoạt động</span></div>\n<div class=\"box\"><b id=\"sOff\">0</b><span>Đã thu hồi</span></div>\n</section>\n<nav><i id=\"pill\"></i><button class=\"on\" data-t=\"0\">Tạo Key mới</button><button data-t=\"1\">Kho Key</button></nav>\n<section class=\"view on box\">\n<label>Thời hạn (0 = không giới hạn)<input id=\"dur\" type=\"number\" min=\"0\" value=\"1\"></label>\n<label>Đơn vị<select id=\"unit\"><option>Phút</option><option>Giờ</option><option selected>Ngày</option><option>Tuần</option><option>Tháng</option></select></label>\n<label>Số lượng (tối đa 100)<input id=\"qty\" type=\"number\" min=\"1\" max=\"100\" value=\"3\"></label>\n<button class=\"go\" id=\"make\"><span class=\"dot\" aria-hidden=\"true\">🟢</span> Phát hành Key</button>\n<div id=\"created\" class=\"created-keys\" aria-live=\"polite\"></div>\n</section>\n<section class=\"view\">\n<input id=\"find\" placeholder=\"Tìm Key\" aria-label=\"Tìm Key\">\n<div class=\"row\"><button id=\"copyAll\">Sao chép KEY hoạt động</button><button id=\"save\">Tải danh sách .txt</button><button id=\"refresh\">Làm mới</button></div>\n<ul id=\"list\"></ul>\n</section>\n</main>\n<div id=\"toast\" role=\"status\"></div>\n<script>\nconst CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';\nconst $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;\nlet keys=[],tm;\nconst toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>t.classList.remove('on'),2200)};\nconst auth=()=>({'Content-Type':'application/json'});\nasync function api(path,data={}){const r=await fetch(path,{method:'POST',headers:auth(),body:JSON.stringify(data)});const d=await r.json().catch(()=>({error:'Máy chủ trả dữ liệu không hợp lệ.'}));if(!r.ok)throw Error(d.error||'Yêu cầu thất bại ('+r.status+')');return d}\n\nfunction isActive(k){return !k.revoked&&!(k.expiresAt&&k.expiresAt<=Date.now())}\nfunction remaining(k){if(k.revoked)return 'Đã thu hồi';if(k.expiresAt){const ms=k.expiresAt-Date.now();if(ms<=0)return 'Đã hết hạn';const min=Math.ceil(ms/60000);if(min<60)return 'Còn '+min+' phút';const h=Math.ceil(min/60);if(h<24)return 'Còn '+h+' giờ';return 'Còn '+Math.ceil(h/24)+' ngày'}if(!k.durationMs)return 'Không giới hạn';if(!k.activatedAt)return 'Bắt đầu tính hạn khi kích hoạt';return 'Đang hoạt động'}\nfunction stats(){const active=keys.filter(isActive).length;[['#sAll',keys.length],['#sOn',active],['#sOff',keys.filter(k=>k.revoked).length]].forEach(([sel,n])=>{const el=$(sel);el.textContent=n;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')})}\nfunction copy(t){if(!t)return toast('Không có KEY để sao chép');navigator.clipboard.writeText(t).then(()=>toast('Đã sao chép'),()=>toast('Trình duyệt không cho phép sao chép'))}\nfunction btn(txt,fn){const b=document.createElement('button');b.textContent=txt;b.onclick=fn;return b}\nfunction render(fresh=0){const q=$('#find').value.trim().toLowerCase(),ul=$('#list');ul.textContent='';const shown=keys.filter(k=>(k.key||'').toLowerCase().includes(q)||(k.user||'').toLowerCase().includes(q));shown.forEach((k,i)=>{const li=document.createElement('li'),a=document.createElement('div'),b=document.createElement('div'),c=document.createElement('code'),sm=document.createElement('small');li.className=isActive(k)?'':'dead';li.style.animationDelay=Math.min(i*45,500)+'ms';c.textContent=k.key;sm.textContent=(k.user||'Người dùng')+' · '+remaining(k)+(k.activatedAt?' · Đã kích hoạt':' · Chưa kích hoạt');a.append(c,sm);b.append(btn('Chép',()=>copy(k.key)));if(!k.revoked){b.append(btn('Thu hồi',()=>revoke(k.id,k.key)))}li.append(a,b);ul.append(li);if(i<fresh)scramble(c,k.key)});if(!ul.children.length)ul.textContent='Không có KEY phù hợp.';stats()}\nfunction scramble(el,text){if(calm){el.textContent=text;return}let i=0;const id=setInterval(()=>{el.textContent=[...text].map((c,j)=>j<i||c==='-'?c:CH[Math.random()*CH.length|0]).join('');if(i++>text.length){clearInterval(id);el.textContent=text}},28)}\nasync function refresh(){const d=await api('/api/admin/list');keys=Array.isArray(d.keys)?d.keys:[];render()}\nasync function issueMany(duration,unit,quantity){return api('/api/admin/create',{user:'Tịnh Bất Lực',duration,unit,quantity})}\nfunction showCreated(items){const box=$('#created');box.textContent='';const heading=document.createElement('strong');heading.textContent='KEY VỪA PHÁT HÀNH';box.append(heading);items.forEach(item=>{const row=document.createElement('div');row.className='created-key';const code=document.createElement('code');code.textContent=item.key;const button=document.createElement('button');button.type='button';button.textContent='Chép';button.onclick=()=>copy(item.key);row.append(code,button);box.append(row)});box.classList.add('on')}\n$('#make').onclick=async()=>{const d=Number($('#dur').value),qty=Number($('#qty').value),unitMap={'Phút':'minutes','Giờ':'hours','Ngày':'days','Tuần':'weeks','Tháng':'months'},unit=unitMap[$('#unit').value];if(!Number.isInteger(d)||d<0||d>52560000)return toast('Thời hạn không hợp lệ');if(!Number.isInteger(qty)||qty<1||qty>100)return toast('Số lượng phải từ 1 đến 100');const go=$('#make');go.classList.add('busy');try{const result=await issueMany(d,unit,qty);if(!result||result.ok!==true||!Array.isArray(result.keys)||result.keys.length!==qty)throw Error('Máy chủ chưa xác nhận đủ KEY đã lưu.');const created=result.keys;const known=new Set(keys.map(k=>k.key));for(const item of created){if(!known.has(item.key))keys.unshift(item)}render(created.length);showCreated(created);toast('Đã tạo '+created.length+' KEY.');copy(created.map(k=>k.key).join('\\n'));burst(go)}catch(e){toast('Lỗi: '+e.message)}finally{go.classList.remove('busy')}};\nasync function revoke(id,key){if(!confirm('Thu hồi KEY '+key+' trên máy chủ?'))return;try{await api('/api/admin/revoke',{id});await refresh();toast('Đã thu hồi KEY trên máy chủ')}catch(e){toast('Không thu hồi được: '+e.message)}}\n$('#find').oninput=()=>render();$('#refresh').onclick=async()=>{try{await refresh();toast('Đã tải lại kho KEY')}catch(e){toast(e.message)}};\n$('#copyAll').onclick=()=>copy(keys.filter(isActive).map(k=>k.key).join('\\n'));\n$('#save').onclick=()=>{const rows=keys.map(k=>`${k.key} | ${k.revoked?'Đã thu hồi':isActive(k)?'Đang hoạt động':'Đã hết hạn'} | ${k.expiresAt?new Date(k.expiresAt).toLocaleString('vi-VN'):'Không giới hạn'}`);const blob=new Blob(['\\ufeff'+rows.join('\\r\\n')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='tinhbatluc-keys.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Đã tải danh sách KEY')};\nfunction tab(n){$('#pill').style.transform=`translateX(${n*100}%)`;document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('on',i===n));document.querySelectorAll('.view').forEach((v,i)=>v.classList.toggle('on',i===n))}\ndocument.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{const n=+b.dataset.t;tab(n);if(n===1){refresh().catch(e=>toast('Không tải được kho KEY: '+e.message));}else render()});\naddEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';b.append(s);setTimeout(()=>s.remove(),600)});\nconst cv=$('#sky'),g=cv.getContext('2d'),dots=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),r:Math.random()*3+1,v:Math.random()*.0008+.0003}));\nfunction sky(){cv.width=innerWidth;cv.height=innerHeight;g.fillStyle=getComputedStyle(document.body).getPropertyValue('--a');g.globalAlpha=.3;dots.forEach(d=>{d.y=(d.y-d.v+1)%1;g.beginPath();g.arc(d.x*cv.width+Math.sin(d.y*20)*12,d.y*cv.height,d.r,0,7);g.fill()});if(!calm)requestAnimationFrame(sky)}sky();\nfunction burst(el){if(calm)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;for(let i=0;i<36;i++){const d=document.createElement('i'),a=i/36*Math.PI*2,l=60+Math.random()*130;d.className='spark';d.style.left=x+'px';d.style.top=y+'px';d.style.background=['var(--a)','var(--b)','var(--gold)'][i%3];document.body.append(d);d.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*l}px,${Math.sin(a)*l+40}px) scale(0)`,opacity:0}],{duration:900,easing:'cubic-bezier(.1,.8,.3,1)'}).onfinish=()=>d.remove()}}\nlet last=0;function fx(x,y,size,time){if(calm)return;const d=document.createElement('i');d.className='spark';d.style.left=x-4+'px';d.style.top=y-4+'px';d.style.background=['var(--a)','var(--b)','var(--gold)'][Math.random()*3|0];document.body.append(d);d.animate([{opacity:.9,transform:'none'},{opacity:0,transform:`translateY(24px) scale(${size})`}],{duration:time,easing:'ease-out'}).onfinish=()=>d.remove()}\naddEventListener('pointermove',e=>{if(e.timeStamp-last>35){last=e.timeStamp;fx(e.clientX,e.clientY,.1,600)}});addEventListener('pointerdown',e=>fx(e.clientX,e.clientY,9,500));\ndocument.querySelectorAll('.stats .box').forEach(c=>{c.onpointermove=e=>{if(calm)return;const r=c.getBoundingClientRect();c.style.transform=`perspective(400px) rotateY(${(e.clientX-r.left-r.width/2)/4}deg) rotateX(${(r.height/2-e.clientY+r.top)/4}deg)`};c.onpointerleave=c.onpointerup=()=>c.style.transform=''});\n</script>\n</body>\n</html>");
    }

    if (!url.pathname.startsWith("/api/admin/")) return new Response("Not found", { status: 404 });
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    if (!env.TBL_ADMIN) return json({ error: "Thiếu binding TBL_ADMIN." }, 503);
    const body = await request.json().catch(() => ({}));

    if (url.pathname === "/api/admin/create") {
      const user = String(body.user || "").trim().slice(0, 80);
      const duration = Number(body.duration);
      const unit = String(body.unit || "days");
      const factors = { minutes: 60 * 1000, hours: 60 * 60 * 1000, days: 24 * 60 * 60 * 1000, weeks: 7 * 24 * 60 * 60 * 1000, months: 30 * 24 * 60 * 60 * 1000 };
      const limits = { minutes: 52560000, hours: 876000, days: 36500, weeks: 5200, months: 1200 };
      if (!user || !Object.prototype.hasOwnProperty.call(factors, unit) || !Number.isInteger(duration) || duration < 0 || duration > limits[unit]) return json({ error: "Tên người dùng hoặc thời hạn không hợp lệ." }, 400);
      const quantity = Number(body.quantity ?? 1);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) return json({ error: "Số lượng phải từ 1 đến 100." }, 400);
      const durationMs = duration * factors[unit];
      const durationDays = durationMs / 86400000;

      const created = [];
      const reserved = new Set();
      // Check candidate keys concurrently in small batches to avoid slow serial KV reads.
      for (let offset = 0; offset < quantity; offset += 10) {
        const batchSize = Math.min(10, quantity - offset);
        let pending = Array.from({ length: batchSize }, () => null);
        for (let attempt = 0; attempt < 30 && pending.some(value => value === null); attempt++) {
          const slots = pending.map((value, index) => value === null ? index : -1).filter(index => index >= 0);
          const candidates = slots.map(() => {
            const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
            const makePart = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => alphabet[b % alphabet.length]).join("");
            return "KEY - APP - " + makePart() + " - " + makePart() + " - VIP";
          });
          const exists = await Promise.all(candidates.map(candidate =>
            reserved.has(candidate) ? Promise.resolve(true) : env.TBL_ADMIN.get("key:" + candidate).then(Boolean)
          ));
          slots.forEach((slot, index) => {
            const candidate = candidates[index];
            if (!exists[index] && !reserved.has(candidate)) {
              pending[slot] = candidate;
              reserved.add(candidate);
            }
          });
        }
        if (pending.some(value => value === null)) {
          return json({ ok: false, error: "Không tạo đủ KEY duy nhất sau nhiều lần thử. Vui lòng bấm tạo lại." }, 503);
        }
        for (const key of pending) {
          const id = crypto.randomUUID();
          created.push({ id, key, user, revoked: false, createdAt: Date.now(), duration, durationUnit: unit, durationMs, durationDays, activatedAt: null, expiresAt: null, deviceId: null });
        }
      }
      try {
        await Promise.all(created.flatMap(item => [
          env.TBL_ADMIN.put("key:" + item.key, JSON.stringify(item)),
          env.TBL_ADMIN.put("id:" + item.id, JSON.stringify(item))
        ]));
      } catch (error) {
        return json({ ok: false, error: "Không lưu được KEY vào kho dữ liệu. Kiểm tra KV TBL_ADMIN rồi thử lại.", detail: String(error && error.message || error) }, 503);
      }
      return json({ ok: true, key: created[0].key, keys: created, count: created.length });
    }

    if (url.pathname === "/api/admin/list") {
      // Read both canonical id: records and older key: records from the same KV.
      // This keeps existing KEY data visible after switching to the new admin UI.
      const records = new Map();
      for (const prefix of ["id:", "key:"]) {
        let cursor;
        do {
          const page = await env.TBL_ADMIN.list({ prefix, cursor, limit: 1000 });
          const loaded = await Promise.all(page.keys.map(async (entry) => {
            const raw = await env.TBL_ADMIN.get(entry.name);
            if (!raw) return null;
            let item;
            try { item = JSON.parse(raw); } catch { return null; }
            if (!item || typeof item !== "object") return null;
            const key = String(item.key || (prefix === "key:" ? entry.name.slice(4) : ""));
            if (!key) return null;
            const id = String(item.id || key);
            return {
              id, key,
              user: String(item.user || item.username || item.owner || "Người dùng"),
              revoked: Boolean(item.revoked),
              createdAt: item.createdAt || item.created_at || null,
              durationDays: Number(item.durationDays ?? item.duration_days) || 0,
              duration: Number(item.duration) || 0,
              durationUnit: item.durationUnit || item.duration_unit || "days",
              durationMs: Number(item.durationMs ?? item.duration_ms) || 0,
              activatedAt: item.activatedAt || item.activated_at || null,
              expiresAt: item.expiresAt || item.expires_at || null,
              deviceBound: Boolean(item.deviceId || item.device_id)
            };
          }));
          for (const item of loaded) if (item) records.set(item.key, item);
          cursor = page.list_complete ? undefined : page.cursor;
        } while (cursor);
      }
      return json({ keys: Array.from(records.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) });
    }

    if (url.pathname === "/api/admin/revoke") {
      const id = String(body.id || "");
      const raw = await env.TBL_ADMIN.get("id:" + id);
      if (!raw) return json({ error: "Không tìm thấy KEY." }, 404);
      const item = JSON.parse(raw);
      item.revoked = true;
      await env.TBL_ADMIN.put("id:" + id, JSON.stringify(item));
      if (item.key) await env.TBL_ADMIN.put("key:" + item.key, JSON.stringify(item));
      return json({ ok: true });
    }
    return json({ error: "Không tìm thấy API." }, 404);
  }
};
