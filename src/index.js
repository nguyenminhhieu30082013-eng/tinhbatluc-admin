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
      return json({ status: "ok", worker: "tinhbatluc-admin", tblAdminBinding: Boolean(env.TBL_ADMIN), adminTokenConfigured: Boolean(env.ADMIN_TOKEN) });
    }

    if (url.pathname === "/" || url.pathname === "/admin") {
      return html(String.raw`<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>TinhBatLuc · Key Control Center</title>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800;900&family=Kaushan+Script&display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark;--bg:#090a10;--panel:#11131c;--panel2:#171923;--ink:#f5f3fa;--mut:#9296a8;--line:#292d3b;--purple:#a72df0;--pink:#d34cff;--green:#79d8ae}
*{box-sizing:border-box}html{background:var(--bg)}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 10% 20%,#25123a66,transparent 45%),radial-gradient(ellipse at 85% 55%,#101c3566,transparent 48%),var(--bg);color:var(--ink);font:16px/1.55 'Be Vietnam Pro',system-ui,sans-serif;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);overflow-x:hidden}
body:before{content:"";position:fixed;inset:0;pointer-events:none;opacity:.22;background-image:linear-gradient(#25263555 1px,transparent 1px),linear-gradient(90deg,#25263555 1px,transparent 1px);background-size:58px 58px;mask-image:linear-gradient(#000,transparent 88%)}
main{position:relative;max-width:860px;margin:auto;padding:24px 22px 48px}
.hero{display:flex;align-items:center;justify-content:space-between;gap:15px;padding:24px 25px;border:2px solid #272a38;border-radius:34px;background:linear-gradient(115deg,#11131dF2,#0c0e17F5);box-shadow:0 12px 40px #0007;margin-bottom:48px}
.brandline{display:flex;align-items:center;gap:24px;min-width:0}.brand-icon{width:90px;height:90px;flex:0 0 90px;display:grid;place-items:center;border:2px solid #45495d;border-radius:30px;background:linear-gradient(145deg,#272b3a,#11131d);font-size:42px;box-shadow:inset 0 0 25px #a45cff16}
.brand{font: bold 29px 'Kaushan Script',cursive;color:#f5efff;white-space:nowrap}.sub{font-size:16px;letter-spacing:6px;color:#9298ac;margin-top:8px;line-height:1.5}
.status{display:flex;align-items:center;gap:12px;border:2px solid #2c493f;border-radius:999px;padding:15px 21px;color:#b8e5d0;font-size:14px;font-weight:700;letter-spacing:3px;line-height:1.35;min-width:220px;justify-content:center}.status:before{content:"";width:12px;height:12px;border-radius:50%;background:#78d8ad;box-shadow:0 0 15px #78d8ad}
.eyebrow{font-size:15px;font-weight:700;letter-spacing:7px;color:#a4a8ba;margin-bottom:16px}.heading{font-size:clamp(35px,7vw,54px);font-weight:900;letter-spacing:-2.5px;line-height:1.16;margin:0 0 14px}.intro{font-size:clamp(17px,3vw,23px);font-weight:500;color:#989cac;line-height:1.45;margin:0 0 40px}
.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:42px}.stat{min-height:190px;padding:24px 22px;border:2px solid #292d3a;border-radius:34px;background:linear-gradient(145deg,#151720,#10121a);position:relative;overflow:hidden}.stat-top{display:flex;align-items:center;justify-content:space-between;gap:6px;color:#999eaf;font-size:19px;font-weight:700;letter-spacing:1px;line-height:1.4}.stat-icon{width:49px;height:49px;display:grid;place-items:center;border:2px solid #373d50;border-radius:19px;color:#c5c8d4;font-size:22px;flex:0 0 49px}.stat b{display:block;font-size:43px;line-height:1;margin:26px 0 16px;font-weight:800}.stat small{color:#858b9f;font-size:14px;font-weight:600}
.tabs{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:18px;border:2px solid #292d3a;border-radius:36px;background:#11131c;margin-bottom:22px}.tabs button{min-height:135px;border:2px solid #9141c7;border-radius:20px;background:linear-gradient(135deg,#a82df0,#7924c7);color:white;font:700 25px 'Kaushan Script','Be Vietnam Pro',sans-serif;letter-spacing:1px;box-shadow:inset 0 0 18px #ed9bff55,0 0 20px #9d28dc22;cursor:pointer;padding:16px}.tabs button.secondary{background:repeating-linear-gradient(0deg,#25152f,#25152f 3px,#21142a 4px,#21142a 7px);color:#d8b4e9}.tabs button.on{filter:brightness(1.12);box-shadow:inset 0 0 18px #f5b5ff66,0 0 20px #ad3be755}.tabs button:active{transform:scale(.98)}
.panel{border:2px solid #292d3a;border-radius:34px;background:linear-gradient(145deg,#141620f7,#10121af7);padding:34px 38px;margin-bottom:18px;box-shadow:0 14px 36px #0005}
.panel h2{font-size:clamp(27px,5vw,38px);font-weight:900;letter-spacing:-1px;margin:0 0 10px}.panel .desc{font-size:19px;font-weight:500;color:#999eaf;margin:0 0 36px}
.formgrid{display:grid;grid-template-columns:1fr 1fr;gap:24px 20px}.field label{display:block;font-size:23px;font-weight:800;margin:0 0 18px;color:#d5d7e1}.field input,.field select{width:100%;height:112px;border:2px solid #42475b;border-radius:30px;padding:0 30px;background:#090b12;color:#fff;font:600 29px 'Be Vietnam Pro',sans-serif;outline:none}.field input:focus,.field select:focus{border-color:#bd55f2;box-shadow:0 0 0 4px #a72df033}.hint{font-size:17px;color:#858b9e;font-weight:500;margin:16px 3px 0;line-height:1.55}.field.qty{grid-column:1 / 2}
.go{width:100%;min-height:84px;margin-top:34px;border:0;border-radius:18px;background:linear-gradient(105deg,#a52be9,#7e28d4);color:white;font-size:23px;font-weight:800;letter-spacing:.5px;box-shadow:0 8px 28px #9b29d84d;cursor:pointer}.go:disabled{opacity:.6}.view{display:none}.view.on{display:block;animation:fade .3s ease}
.search{width:100%;height:58px;border:2px solid #3a3e50;border-radius:17px;padding:0 18px;background:#090b12;color:white;font:inherit}.row{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}.row button{border:1px solid #55406e;border-radius:12px;padding:12px 16px;background:#251a35;color:#e8d9f5;font-weight:700}
.keylist{list-style:none;padding:0;margin:16px 0 0}.keyitem{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:15px;border:1px solid #393047;background:#171421;border-radius:16px;margin-bottom:9px}.keyitem code{font-size:14px;font-weight:800;overflow-wrap:anywhere;color:#ead8ff}.keyitem small{display:block;color:#a99abb;font-size:12px;margin-top:4px}.keyitem.dead code{text-decoration:line-through;color:#ff829f}.keyactions{display:flex;gap:7px;flex-shrink:0}.keyactions button{border:1px solid #59416d;border-radius:10px;padding:8px 11px;background:#30203f;color:#fff;font-size:12px}.keyactions button.danger{background:#4a1e39;border-color:#8a365d}
#connection{font-size:12px;color:#a8adbf;margin:8px 2px 0}.connectbox{margin-top:-28px;margin-bottom:20px}.connectbox details{color:#8d93a7;font-size:12px}.connectbox summary{cursor:pointer}.connectbox input{width:100%;margin-top:9px;border:1px solid #41465a;border-radius:12px;padding:12px;background:#090b12;color:#fff}.connectbox button{margin-top:8px;padding:9px 14px;border:1px solid #514064;border-radius:10px;background:#282039;color:#fff;font-weight:700}
#toast{position:fixed;z-index:5;bottom:calc(18px + env(safe-area-inset-bottom));left:50%;transform:translate(-50%,150px);background:#eee5ff;color:#211432;border-radius:99px;padding:11px 18px;box-shadow:0 8px 30px #0008;transition:transform .3s;max-width:90%;text-align:center}#toast.on{transform:translate(-50%,0)}
@keyframes fade{from{opacity:0;transform:translateY(12px)}}
@media(max-width:620px){main{padding:18px 12px 35px}.hero{padding:15px 14px;border-radius:28px;margin-bottom:36px}.brandline{gap:14px}.brand-icon{width:68px;height:68px;flex-basis:68px;border-radius:22px;font-size:34px}.brand{font-size:23px}.sub{font-size:11px;letter-spacing:3.5px}.status{min-width:0;padding:10px 12px;font-size:10px;letter-spacing:2px;gap:8px}.status:before{width:9px;height:9px}.eyebrow{font-size:11px;letter-spacing:4px;margin-bottom:13px}.intro{margin-bottom:30px}.stats{gap:8px;margin-bottom:28px}.stat{min-height:160px;padding:16px 12px;border-radius:25px}.stat-top{font-size:13px;letter-spacing:.5px}.stat-icon{width:40px;height:40px;flex-basis:40px;border-radius:15px;font-size:18px}.stat b{font-size:34px;margin:23px 0 12px}.stat small{font-size:11px}.tabs{gap:9px;padding:12px;border-radius:28px;margin-bottom:18px}.tabs button{min-height:105px;font-size:20px;padding:10px;border-radius:16px}.panel{padding:26px 22px;border-radius:28px}.panel .desc{font-size:16px;margin-bottom:28px}.formgrid{gap:20px 14px}.field label{font-size:17px;margin-bottom:13px}.field input,.field select{height:82px;border-radius:24px;padding:0 20px;font-size:23px}.hint{font-size:14px;margin-top:13px}.go{min-height:72px;font-size:19px;margin-top:28px}.keyitem{align-items:flex-start;flex-direction:column}.keyactions{width:100%}.keyactions button{flex:1}}
@media(max-width:390px){.hero{gap:7px}.brandline{gap:9px}.brand-icon{width:58px;height:58px;flex-basis:58px;font-size:28px}.brand{font-size:19px}.sub{font-size:9px;letter-spacing:2.6px}.status{padding:9px;font-size:9px}.stat{padding:13px 9px}.stat-top{font-size:11px}.stat-icon{width:34px;height:34px;flex-basis:34px}.stat b{font-size:29px}.stat small{font-size:10px}.field input,.field select{font-size:20px}}
</style>
</head>
<body><main>
<header class="hero"><div class="brandline"><div class="brand-icon">🪽</div><div><div class="brand">TinhBatLuc</div><div class="sub">TBL · KEY CONTROL<br>CENTER</div></div></div><div class="status">ADMIN<br>SYSTEM</div></header>
<div class="eyebrow">PRIVATE MANAGEMENT CONSOLE</div>
<h1 class="heading">Quản lý kho Key</h1>
<p class="intro">Tạo mã truy cập, theo dõi trạng thái và quản lý Key của hệ thống.</p>
<section class="stats"><div class="stat"><div class="stat-top"><span>TỔNG SỐ<br>KEY</span><span class="stat-icon">▤</span></div><b id="sAll">—</b><small>Tất cả mã trong kho</small></div><div class="stat"><div class="stat-top"><span>ĐANG HOẠT<br>ĐỘNG</span><span class="stat-icon">✓</span></div><b id="sOn">—</b><small>Key có thể xác thực</small></div><div class="stat"><div class="stat-top"><span>ĐÃ THU HỒI</span><span class="stat-icon">⌁</span></div><b id="sOff">—</b><small>Key đã bị vô hiệu hóa</small></div></section>
<nav class="tabs"><button class="on" data-t="0">⚡　Tạo Key Mới</button><button class="secondary" data-t="1">⚡　Kho Lưu Trữ<br>Key</button></nav>
<section class="view on panel"><h2>Tạo mã truy cập</h2><p class="desc">Thiết lập thời hạn và số lượng Key cần phát hành.</p><div class="formgrid"><div class="field"><label for="dur">Thời hạn</label><input id="dur" type="number" min="0" value="1"><p class="hint">Nhập 0 để tạo Key không giới hạn.</p></div><div class="field"><label for="unit">Đơn vị thời hạn</label><select id="unit"><option value="minutes">Phút</option><option value="hours">Giờ</option><option value="days" selected>Ngày</option><option value="weeks">Tuần</option><option value="months">Tháng</option></select><p class="hint">Chọn phút, giờ, ngày, tuần hoặc tháng.</p></div><div class="field qty"><label for="qty">Số lượng cần tạo</label><input id="qty" type="number" min="1" max="100" value="1"><p class="hint">Tối đa 100 Key mỗi lần tạo.</p></div></div><button class="go" id="make">⚡　TẠO KEY TRUY CẬP</button></section>
<section class="view panel"><input class="search" id="find" placeholder="Tìm KEY hoặc người dùng"><div class="row"><button id="copyAll">Sao chép tất cả</button><button id="save">Tải danh sách .txt</button><button id="refresh">Làm mới</button></div><ul class="keylist" id="list"></ul></section>
<section class="connectbox"><details><summary>Cấu hình kết nối quản trị</summary><input id="adminToken" type="password" autocomplete="current-password" placeholder="Nhập ADMIN_TOKEN"><div class="row"><button id="connect">Kết nối kho KEY</button><button id="disconnect">Ngắt kết nối</button></div><p id="connection">Chưa kết nối máy chủ.</p></details></section>
</main><div id="toast" role="status"></div>
<script>
const $=s=>document.querySelector(s);let keys=[],connected=false,toastTimer;
function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),2300)}
const auth=()=>({'Content-Type':'application/json','Authorization':'Bearer '+$('#adminToken').value.trim()});
async function api(path,data={}){const r=await fetch(path,{method:'POST',headers:auth(),body:JSON.stringify(data)});const d=await r.json().catch(()=>({error:'Dữ liệu máy chủ không hợp lệ.'}));if(!r.ok)throw Error(d.error||'Yêu cầu thất bại ('+r.status+')');return d}
function active(k){return !k.revoked&&!(k.expiresAt&&k.expiresAt<=Date.now())}
function remain(k){if(k.revoked)return 'Đã thu hồi';if(k.expiresAt){const ms=k.expiresAt-Date.now();if(ms<=0)return 'Đã hết hạn';const m=Math.ceil(ms/60000);if(m<60)return 'Còn '+m+' phút';const h=Math.ceil(m/60);return h<24?'Còn '+h+' giờ':'Còn '+Math.ceil(h/24)+' ngày'}return k.durationMs===0?'Không giới hạn':!k.activatedAt?'Bắt đầu tính hạn khi kích hoạt':'Đang hoạt động'}
function stats(){const n=keys.filter(active).length;$('#sAll').textContent=keys.length;$('#sOn').textContent=n;$('#sOff').textContent=keys.filter(k=>k.revoked).length}
function copy(s){if(!s)return toast('Không có KEY để sao chép');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(()=>toast('Đã sao chép'),()=>toast('Không thể sao chép trên trình duyệt này'));else toast('Trình duyệt không hỗ trợ sao chép')}
function button(s,fn,cls='secondary'){const b=document.createElement('button');b.textContent=s;b.className=cls;b.onclick=fn;return b}
function render(){const q=$('#find').value.trim().toLowerCase(),ul=$('#list');ul.textContent='';const shown=keys.filter(k=>(k.key||'').toLowerCase().includes(q)||(k.user||'').toLowerCase().includes(q));shown.forEach(k=>{const li=document.createElement('li'),left=document.createElement('div'),right=document.createElement('div'),code=document.createElement('code'),sm=document.createElement('small');li.className='keyitem'+(active(k)?'':' dead');code.textContent=k.key;sm.textContent=(k.user||'Người dùng')+' · '+remain(k)+(k.activatedAt?' · Đã kích hoạt':' · Chưa kích hoạt');left.append(code,sm);right.className='keyactions';right.append(button('Chép',()=>copy(k.key)));if(!k.revoked)right.append(button('Thu hồi',()=>revoke(k.id,k.key),'danger'));li.append(left,right);ul.append(li)});if(!shown.length)ul.textContent='Không có KEY phù hợp.';stats()}
function setConnection(s,ok=false){$('#connection').textContent=s;$('#connection').style.color=ok?'#42e6a4':'#ff829f'}
async function refresh(){if(!connected)return;const d=await api('/api/admin/list');keys=Array.isArray(d.keys)?d.keys:[];render();setConnection('Đã kết nối máy chủ · '+keys.length+' KEY trong kho.',true)}
async function connect(){if(!$('#adminToken').value.trim())return setConnection('Vui lòng nhập ADMIN_TOKEN.');connected=true;try{await refresh();toast('Đã kết nối kho KEY')}catch(e){connected=false;setConnection(e.message);throw e}}
$('#connect').onclick=()=>connect().catch(()=>{});$('#disconnect').onclick=()=>{connected=false;keys=[];render();setConnection('Đã ngắt kết nối.');toast('Đã ngắt kết nối')};
async function issueOne(duration,unit){return api('/api/admin/create',{user:'Tịnh Bất Lực',duration,unit})}
$('#make').onclick=async()=>{if(!connected)return toast('Hãy kết nối kho KEY trước');const d=Number($('#dur').value),qty=Number($('#qty').value),unit=$('#unit').value;if(!Number.isInteger(d)||d<0)return toast('Thời hạn không hợp lệ');if(!Number.isInteger(qty)||qty<1||qty>100)return toast('Số lượng phải từ 1 đến 100');const b=$('#make');b.disabled=true;try{const made=[];for(let i=0;i<qty;i++){const x=await issueOne(d,unit);made.push(x.key)}await refresh();tab(1);render();toast('Đã phát hành '+made.length+' KEY');copy(made.join('\n'))}catch(e){toast('Lỗi: '+e.message)}finally{b.disabled=false}};
async function revoke(id,key){if(!confirm('Thu hồi KEY '+key+' trên máy chủ?'))return;try{await api('/api/admin/revoke',{id});await refresh();toast('Đã thu hồi KEY')}catch(e){toast('Không thu hồi được: '+e.message)}}
$('#find').oninput=render;$('#refresh').onclick=()=>refresh().then(()=>toast('Đã làm mới')).catch(e=>toast(e.message));$('#copyAll').onclick=()=>copy(keys.filter(active).map(k=>k.key).join('\n'));
$('#save').onclick=()=>{const rows=keys.map(k=>k.key+' | '+(k.revoked?'Đã thu hồi':active(k)?'Đang hoạt động':'Đã hết hạn')+' | '+(k.expiresAt?new Date(k.expiresAt).toLocaleString('vi-VN'):'Không giới hạn'));const blob=new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/plain;charset=utf-8'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='tinhbatluc-keys.txt';a.click();URL.revokeObjectURL(u);toast('Đã tải danh sách KEY')};
function tab(n){document.querySelectorAll('.tabs button').forEach((b,i)=>{b.classList.toggle('on',i===n);b.classList.toggle('secondary',i!==n)});document.querySelectorAll('.view').forEach((v,i)=>v.classList.toggle('on',i===n))}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{tab(Number(b.dataset.t));render()});
</script></body></html>`);

    }

    if (!url.pathname.startsWith("/api/admin/")) return new Response("Not found", { status: 404 });
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    if (!env.TBL_ADMIN || !env.ADMIN_TOKEN) return json({ error: "Thiếu binding TBL_ADMIN hoặc secret ADMIN_TOKEN." }, 503);
    if (request.headers.get("Authorization") !== "Bearer " + env.ADMIN_TOKEN) return json({ error: "Không có quyền quản trị." }, 401);
    const body = await request.json().catch(() => ({}));

    if (url.pathname === "/api/admin/create") {
      const user = String(body.user || "").trim().slice(0, 80);
      const duration = Number(body.duration);
      const unit = String(body.unit || "days");
      const factors = { minutes: 60 * 1000, hours: 60 * 60 * 1000, days: 24 * 60 * 60 * 1000, weeks: 7 * 24 * 60 * 60 * 1000, months: 30 * 24 * 60 * 60 * 1000 };
      const limits = { minutes: 52560000, hours: 876000, days: 36500, weeks: 5200, months: 1200 };
      if (!user || !Object.prototype.hasOwnProperty.call(factors, unit) || !Number.isInteger(duration) || duration < 0 || duration > limits[unit]) return json({ error: "Tên người dùng hoặc thời hạn không hợp lệ." }, 400);
      const durationMs = duration * factors[unit];
      const durationDays = durationMs / 86400000;
      // Generate the required KEY - APP - XXX-XXX - VIP format.
      // Check KV before writing so a random collision never overwrites an existing key.
      // Canonical key format used by the admin page: KEY - APP - XXX-XXX - VIP.
      // Generate each group independently and check KV before issuing the key.
      const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const makePart = () => {
        const bytes = crypto.getRandomValues(new Uint8Array(3));
        return Array.from(bytes, byte => alphabet[byte % alphabet.length]).join("");
      };
      let key = "";
      for (let attempt = 0; attempt < 20; attempt++) {
        key = "KEY - APP - " + makePart() + "-" + makePart() + " - VIP";
        if (!(await env.TBL_ADMIN.get("key:" + key))) break;
        key = "";
      }
      if (!key) return json({ error: "Không thể tạo mã KEY duy nhất, vui lòng thử lại." }, 503);
      const id = crypto.randomUUID();
      const item = { id, key, user, revoked: false, createdAt: Date.now(), duration, durationUnit: unit, durationMs, durationDays, activatedAt: null, expiresAt: null, deviceId: null };
      await env.TBL_ADMIN.put("key:" + key, JSON.stringify(item));
      await env.TBL_ADMIN.put("id:" + id, JSON.stringify(item));
      return json({ ok: true, key });
    }

    if (url.pathname === "/api/admin/list") {
      // Read both canonical id: records and older key: records from the same KV.
      // This keeps existing KEY data visible after switching to the new admin UI.
      const records = new Map();
      for (const prefix of ["id:", "key:"]) {
        let cursor;
        do {
          const page = await env.TBL_ADMIN.list({ prefix, cursor, limit: 1000 });
          for (const entry of page.keys) {
            const raw = await env.TBL_ADMIN.get(entry.name);
            if (!raw) continue;
            let item;
            try { item = JSON.parse(raw); } catch { continue; }
            if (!item || typeof item !== "object") continue;
            const key = String(item.key || (prefix === "key:" ? entry.name.slice(4) : ""));
            if (!key) continue;
            const id = String(item.id || key);
            const normalized = {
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
            records.set(key, normalized);
          }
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
