const html = (body) => new Response(body, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: { "Access-Control-Allow-Origin": url.origin, "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" } });

    if (url.pathname === "/health" && request.method === "GET") {
      return json({ status: "ok", worker: "tinhbatluc-admin", tblAdminBinding: Boolean(env.TBL_ADMIN), adminTokenConfigured: Boolean(env.ADMIN_TOKEN) });
    }

    if (url.pathname === "/" || url.pathname === "/admin") {
      return html(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#090a0d"><title>Kho TBL-ADMIN</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% -10%,#29263b 0%,#090a0d 58%);color:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}.shell{width:min(100% - 28px,760px);margin:auto;padding:30px 0 48px}.brand{text-align:center;margin:8px 0 28px}.mark{font-size:35px}.brand h1{font-size:26px;margin:5px 0}.brand p{font-size:10px;letter-spacing:3px;color:#a5a8b3;margin:0}.panel{border:1px solid #393b49;border-radius:20px;padding:20px;margin:14px 0;background:linear-gradient(145deg,rgba(29,30,41,.96),rgba(13,14,19,.96));box-shadow:0 18px 50px #0005}.panel h2{font-size:16px;margin:0 0 16px}.field{width:100%;padding:14px;border:1px solid #414351;border-radius:12px;background:#090a0f;color:white;font:inherit;outline:none}.row{display:grid;grid-template-columns:1fr 150px;gap:12px}.btn{border:0;border-radius:12px;padding:13px 16px;font-weight:750;cursor:pointer}.primary{background:linear-gradient(110deg,#eeeef2,#b9bac5);color:#111}.secondary{background:#242631;border:1px solid #55596a;color:#fff}.danger{background:#351b22;border:1px solid #784852;color:#ffc3ca}.notice{font-size:12px;margin-top:12px;overflow-wrap:anywhere;color:#cfd0da}.notice.ok{color:#a8e2bd}.notice.err{color:#ffb7bd}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:14px 0}.stat{border:1px solid #383b48;border-radius:14px;padding:13px}.stat b{display:block;font-size:22px}.stat span{font-size:9px;color:#a5a8b3;letter-spacing:1px}.key{border:1px solid #383b48;border-radius:14px;padding:14px;margin:9px 0;display:flex;justify-content:space-between;gap:12px;align-items:center}.keycode{font-size:13px;font-weight:750;overflow-wrap:anywhere}.meta{font-size:11px;color:#a5a8b3;margin-top:5px}.tag{display:inline-block;font-size:9px;padding:4px 8px;border:1px solid #596071;border-radius:99px;margin-top:7px}.tag.bad{color:#ffc0c5;border-color:#784852}.keyactions{display:flex;gap:7px;flex-wrap:wrap}.keyactions button{font-size:10px;padding:9px 11px}.muted{font-size:11px;color:#9295a3}.empty{text-align:center;color:#999dac;padding:24px}.toprow{display:flex;justify-content:space-between;gap:10px;align-items:center}.toprow h2{margin:0}.search{max-width:220px}@media(max-width:520px){.row{grid-template-columns:1fr}.key{align-items:flex-start;flex-direction:column}.keyactions{width:100%}.keyactions button{flex:1}.toprow{align-items:stretch;flex-direction:column}.search{max-width:none}.panel{padding:16px}}
</style></head><body><main class="shell"><header class="brand"><div class="mark">🪽</div><h1>𝑻𝒊𝒏𝒉𝑩𝒂𝒕𝑳𝒖𝒄</h1><p>PRIVATE KEY CONTROL CENTER</p></header>
<section class="panel"><h2>🔐 Kết nối quản trị</h2><input id="token" class="field" type="password" placeholder="Nhập ADMIN_TOKEN"><button class="btn secondary" style="width:100%;margin-top:10px" onclick="loadKeys()">KẾT NỐI KHO KEY</button><div id="notice" class="notice"></div></section>
<section class="panel"><h2>＋ Tạo KEY mới</h2><div class="row"><div><label class="muted">Tên người dùng</label><input id="user" class="field" maxlength="80" placeholder="Tên người dùng"></div><div><label class="muted">Thời hạn</label><input id="duration" class="field" type="number" min="0" max="52560000" value="30"></div></div><div style="margin-top:10px"><label class="muted">Đơn vị thời hạn</label><select id="durationUnit" class="field"><option value="minutes">Phút</option><option value="hours" selected>Giờ</option><option value="days">Ngày</option><option value="months">Tháng (30 ngày)</option></select></div><p class="muted">Đếm ngược bắt đầu khi KEY được kích hoạt lần đầu. Nhập 0 nếu không giới hạn.</p><button class="btn primary" style="width:100%" onclick="createKey()">TẠO KEY MỚI</button><div id="created" class="notice"></div></section>
<section class="panel"><div class="toprow"><h2>▤ Kho lưu trữ KEY</h2><input id="search" class="field search" placeholder="Tìm KEY / tên..." oninput="render()"></div><div class="stats"><div class="stat"><b id="total">—</b><span>TỔNG KEY</span></div><div class="stat"><b id="active">—</b><span>ĐANG DÙNG</span></div><div class="stat"><b id="revoked">—</b><span>THU HỒI</span></div></div><div id="list" class="empty">Kết nối để tải kho KEY.</div></section><footer class="muted" style="text-align:center">© 2026 Tịnh Bất Lực</footer></main>
<script>
let keys=[];
const $=id=>document.getElementById(id);
function auth(){return {'Content-Type':'application/json','Authorization':'Bearer '+$('token').value.trim()}}
async function api(path,data={}){const r=await fetch(path,{method:'POST',headers:auth(),body:JSON.stringify(data)});const d=await r.json().catch(()=>({error:'Phản hồi máy chủ không hợp lệ.'}));if(!r.ok)throw Error(d.error||'Yêu cầu thất bại');return d}
function notice(id,msg,type=''){ $(id).textContent=msg;$(id).className='notice '+type}
function fmt(ms){if(ms===null)return 'Không giới hạn';if(ms<=0)return 'Đã hết hạn';const d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000);return d+' ngày '+h+' giờ còn lại'}
async function createKey(){const user=$('user').value.trim(),duration=Number($('duration').value),unit=$('durationUnit').value;const limits={minutes:52560000,hours:876000,days:36500,months:1200};if(!user)return notice('created','Nhập tên người dùng.','err');if(!Number.isInteger(duration)||duration<0||duration>limits[unit])return notice('created','Thời hạn không hợp lệ. Giới hạn: 52560000 phút, 876000 giờ, 36500 ngày hoặc 1200 tháng.','err');try{const d=await api('/api/admin/create',{user,duration,unit});notice('created','ĐÃ TẠO KEY: '+d.key+' — đã sao chép nếu trình duyệt cho phép.','ok');try{await navigator.clipboard.writeText(d.key)}catch{}$('user').value='';await loadKeys()}catch(e){notice('created',e.message,'err')}}
async function loadKeys(){ $('list').textContent='Đang tải...';try{const d=await api('/api/admin/list');keys=d.keys||[];render();notice('notice','Đã kết nối kho KEY.','ok')}catch(e){$('list').textContent=e.message;notice('notice',e.message,'err')}}
function render(){const term=$('search').value.trim().toLowerCase();$('total').textContent=keys.length;$('active').textContent=keys.filter(k=>!k.revoked&&(!k.expiresAt||k.expiresAt>Date.now())).length;$('revoked').textContent=keys.filter(k=>k.revoked).length;const box=$('list');box.replaceChildren();const shown=keys.filter(k=>(k.user+' '+k.key).toLowerCase().includes(term));if(!shown.length){box.className='empty';box.textContent='Không có KEY phù hợp.';return}box.className='';for(const k of shown){const card=document.createElement('article');card.className='key';const info=document.createElement('div');info.style.minWidth='0';const code=document.createElement('div');code.className='keycode';code.textContent=k.key;const meta=document.createElement('div');meta.className='meta';meta.textContent=(k.user||'Người dùng')+' · '+(k.activatedAt?'Đã kích hoạt':'Chưa kích hoạt')+' · '+(k.deviceBound?'Đã khóa thiết bị':'Chưa khóa thiết bị');const remain=document.createElement('div');remain.className='meta';remain.textContent=k.revoked?'Đã thu hồi':(k.expiresAt?fmt(k.expiresAt-Date.now()):(k.durationMs>0?(k.activatedAt?'Đang tính hạn':'Chưa kích hoạt · '+(k.duration||k.durationDays)+' '+({minutes:'phút',hours:'giờ',days:'ngày',months:'tháng'}[k.durationUnit||'days'])):'Không thời hạn'));const tag=document.createElement('span');tag.className='tag'+(k.revoked?' bad':'');tag.textContent=k.revoked?'ĐÃ THU HỒI':(k.expiresAt&&k.expiresAt<=Date.now()?'ĐÃ HẾT HẠN':(k.activatedAt?'ĐÃ KÍCH HOẠT':'CHỜ KÍCH HOẠT'));info.append(code,meta,remain,tag);card.append(info);const actions=document.createElement('div');actions.className='keyactions';const copy=document.createElement('button');copy.className='btn secondary';copy.textContent='SAO CHÉP';copy.onclick=()=>navigator.clipboard.writeText(k.key);actions.append(copy);if(!k.revoked){const revoke=document.createElement('button');revoke.className='btn danger';revoke.textContent='THU HỒI';revoke.onclick=()=>revokeKey(k.id);actions.append(revoke)}card.append(actions);box.append(card)}}
async function revokeKey(id){if(!confirm('Thu hồi KEY này?'))return;try{await api('/api/admin/revoke',{id});await loadKeys()}catch(e){alert(e.message)}}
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
      const factors = { minutes: 60 * 1000, hours: 60 * 60 * 1000, days: 24 * 60 * 60 * 1000, months: 30 * 24 * 60 * 60 * 1000 };
      const limits = { minutes: 52560000, hours: 876000, days: 36500, months: 1200 };
      if (!user || !Object.prototype.hasOwnProperty.call(factors, unit) || !Number.isInteger(duration) || duration < 0 || duration > limits[unit]) return json({ error: "Tên người dùng hoặc thời hạn không hợp lệ." }, 400);
      const durationMs = duration * factors[unit];
      const durationDays = durationMs / 86400000;
      const bytes = crypto.getRandomValues(new Uint8Array(20));
      const key = "TinhBatLuc-App-" + Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("").slice(0, 5).toLowerCase();
      const id = crypto.randomUUID();
      const item = { id, key, user, revoked: false, createdAt: Date.now(), duration, durationUnit: unit, durationMs, durationDays, activatedAt: null, expiresAt: null, deviceId: null };
      await env.TBL_ADMIN.put("key:" + key, JSON.stringify(item));
      await env.TBL_ADMIN.put("id:" + id, JSON.stringify(item));
      return json({ ok: true, key });
    }

    if (url.pathname === "/api/admin/list") {
      const keys = [];
      let cursor;
      do {
        const page = await env.TBL_ADMIN.list({ prefix: "id:", cursor, limit: 1000 });
        for (const entry of page.keys) {
          const raw = await env.TBL_ADMIN.get(entry.name);
          if (!raw) continue;
          const item = JSON.parse(raw);
          keys.push({ id: item.id, key: item.key, user: item.user, revoked: Boolean(item.revoked), createdAt: item.createdAt || null, durationDays: Number(item.durationDays) || 0, duration: Number(item.duration) || 0, durationUnit: item.durationUnit || "days", durationMs: Number(item.durationMs) || 0, activatedAt: item.activatedAt || null, expiresAt: item.expiresAt || null, deviceBound: Boolean(item.deviceId) });
        }
        cursor = page.list_complete ? undefined : page.cursor;
      } while (cursor);
      return json({ keys });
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
