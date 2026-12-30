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
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>TBL-ADMIN · Kho Key</title>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;800&display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark;--bg:#090817;--panel:#17132b;--panel2:#211a3c;--ink:#f5efff;--mut:#b5a8d2;--line:#49366d;--a:#a855f7;--b:#6d5dfc;--good:#42e6a4;--bad:#ff668b}
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 15% 0%,#38205c 0,transparent 42%),radial-gradient(ellipse at 90% 70%,#171b51 0,transparent 40%),var(--bg);color:var(--ink);font:15px/1.55 'Be Vietnam Pro',system-ui;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);overflow-x:hidden}
body:before{content:"";position:fixed;inset:0;pointer-events:none;opacity:.28;background-image:radial-gradient(#c7a2ff 1px,transparent 1px);background-size:38px 38px;mask-image:linear-gradient(#000,transparent 85%)}
main{position:relative;max-width:760px;margin:auto;padding:25px 15px 45px}.hero{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:19px 20px;border:1px solid #7652a5;border-radius:23px;background:linear-gradient(125deg,#24163eeb,#111027f2);box-shadow:0 15px 45px #0008,0 0 28px #9b5de533;margin-bottom:17px}
.brand{font-weight:800;font-size:clamp(23px,7vw,34px);letter-spacing:1px;background:linear-gradient(90deg,#fff,#c9a5ff,#8e7bff);color:transparent;background-clip:text}.sub{font-size:12px;color:#c5b5e3;letter-spacing:1.2px}.wing{font-size:34px;filter:drop-shadow(0 0 12px #ad76ff)}
.status{font-size:11px;border:1px solid #77569a;background:#281c40;padding:7px 11px;border-radius:99px;color:#d9c4ff;white-space:nowrap}
.panel{border:1px solid #45315f;border-radius:20px;background:linear-gradient(145deg,#1a1530f5,#100e20f5);padding:17px;margin-bottom:14px;box-shadow:0 12px 34px #0005}
label{display:block;color:#d8c9ef;font-size:13px;font-weight:600;margin:11px 0 7px}input,select,button{font:inherit}input,select{width:100%;border:1px solid #594477;border-radius:12px;padding:12px 13px;background:#0e0b1c;color:#fff;outline:none}input:focus,select:focus{border-color:#bd83ff;box-shadow:0 0 0 3px #a855f733}
button{border:0;border-radius:12px;padding:11px 15px;color:white;background:linear-gradient(110deg,#7c3aed,#5b4bea);font-weight:700;cursor:pointer;transition:transform .18s,filter .2s;box-shadow:0 5px 18px #7c3aed35}button:active{transform:scale(.96)}button:disabled{opacity:.55;cursor:wait}.secondary{background:#302449;border:1px solid #5b4775;box-shadow:none}.danger{background:#4a1e39;border:1px solid #8a365d;box-shadow:none}
.row{display:flex;gap:9px;flex-wrap:wrap;margin-top:12px}.row button{flex:1}.connect{width:100%;margin-top:12px}
.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-bottom:14px}.stat{padding:14px 10px;text-align:center;border:1px solid #493566;border-radius:17px;background:linear-gradient(145deg,#21183b,#131024)}.stat b{display:block;font-size:27px;color:#e5caff;font-variant-numeric:tabular-nums}.stat span{font-size:11px;color:#b9a9d3}
.tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:5px;background:#100d20;border:1px solid #3e2d59;border-radius:15px;margin-bottom:13px}.tabs button{background:transparent;box-shadow:none;color:#bbaed0}.tabs button.on{background:linear-gradient(110deg,#7c3aed,#5b4bea);color:white}
.view{display:none}.view.on{display:block;animation:appear .3s ease}.keylist{list-style:none;margin:12px 0 0;padding:0}.keyitem{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px;border:1px solid #403052;background:#171329;border-radius:13px;margin-bottom:8px}.keyitem code{font-size:13px;font-weight:700;overflow-wrap:anywhere;color:#e9d7ff}.keyitem small{display:block;color:#a99abb;font-size:11px;margin-top:4px}.keyitem.dead code{text-decoration:line-through;color:#ff829f}.keyactions{display:flex;gap:5px;flex-shrink:0}.keyactions button{padding:7px 10px;font-size:12px}.hint{color:#a99abb;font-size:12px;margin-top:8px}#connection{font-size:12px;color:#c4b3d8;margin-top:9px}#toast{position:fixed;z-index:5;bottom:calc(18px + env(safe-area-inset-bottom));left:50%;transform:translate(-50%,150px);background:#eee5ff;color:#211432;border-radius:99px;padding:10px 17px;box-shadow:0 8px 30px #0008;transition:transform .3s;max-width:90%;text-align:center}#toast.on{transform:translate(-50%,0)}
@keyframes appear{from{opacity:0;transform:translateY(12px)}}@media(max-width:420px){main{padding:16px 11px 35px}.hero{padding:15px}.panel{padding:14px}.keyitem{align-items:flex-start;flex-direction:column}.keyactions{width:100%}.keyactions button{flex:1}.stat b{font-size:23px}}
</style></head><body><main>
<header class="hero"><div><div class="brand">TBL-ADMIN</div><div class="sub">𝑻𝒊𝒏𝒉𝑩𝒂𝒕𝑳𝒖𝒄 · TRUNG TÂM QUẢN LÝ KEY</div></div><div class="wing">🪽</div></header>
<section class="panel"><label for="adminToken">Mã quản trị ADMIN_TOKEN</label><input id="adminToken" type="password" autocomplete="current-password" placeholder="Nhập ADMIN_TOKEN"><div class="row"><button id="connect">Kết nối kho KEY</button><button id="disconnect" class="secondary">Ngắt kết nối</button></div><p id="connection">Chưa kết nối máy chủ.</p></section>
<section class="stats"><div class="stat"><b id="sAll">0</b><span>Tổng số Key</span></div><div class="stat"><b id="sOn">0</b><span>Đang hoạt động</span></div><div class="stat"><b id="sOff">0</b><span>Đã thu hồi</span></div></section>
<nav class="tabs"><button class="on" data-t="0">Tạo Key mới</button><button data-t="1">Kho Key</button></nav>
<section class="view on panel"><label for="dur">Thời hạn (0 = không giới hạn)</label><input id="dur" type="number" min="0" value="1"><label for="unit">Đơn vị</label><select id="unit"><option value="minutes">Phút</option><option value="hours">Giờ</option><option value="days" selected>Ngày</option><option value="weeks">Tuần</option><option value="months">Tháng</option></select><label for="qty">Số lượng (tối đa 100)</label><input id="qty" type="number" min="1" max="100" value="3"><button class="connect" id="make">✦ Phát hành Key</button><p class="hint">KEY được tạo và lưu trực tiếp trong kho dữ liệu máy chủ.</p></section>
<section class="view panel"><input id="find" placeholder="Tìm KEY hoặc người dùng"><div class="row"><button id="copyAll" class="secondary">Sao chép tất cả</button><button id="save" class="secondary">Tải danh sách .txt</button><button id="refresh" class="secondary">Làm mới</button></div><ul class="keylist" id="list"></ul></section>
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
function tab(n){document.querySelectorAll('.tabs button').forEach((b,i)=>b.classList.toggle('on',i===n));document.querySelectorAll('.view').forEach((v,i)=>v.classList.toggle('on',i===n))}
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
      const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let key = "";
      for (let attempt = 0; attempt < 10; attempt++) {
        const bytes = crypto.getRandomValues(new Uint8Array(6));
        const part = start => Array.from(bytes.slice(start, start + 3), b => alphabet[b % alphabet.length]).join("");
        key = "KEY - APP - " + part(0) + "-" + part(3) + " - VIP";
        if (!(await env.TBL_ADMIN.get("key:" + key))) break;
        key = "";
      }
      if (!key) return json({ error: "Không tạo được mã Key duy nhất. Vui lòng thử lại." }, 503);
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
