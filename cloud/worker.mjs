// Hosts the unchanged StarterShop UI and an authenticated, per-user workspace API.
// Sites supplies the authenticated identity headers. Never use client-submitted IDs.
const MAX_BYTES = 1_000_000;
const security = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{...security,'Content-Type':'application/json; charset=utf-8'}})}
function withinLimits(state){
 const string=(s,n=200)=>typeof s==='string'&&s.length<=n;
 const money=n=>Number.isSafeInteger(n)&&n>=0&&n<=10_000_000_000;
 const quantity=n=>Number.isSafeInteger(n)&&n>=0&&n<=10_000_000;
 const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 const item=i=>string(i.id,128)&&string(i.name)&&string(i.sku||'',80)&&quantity(i.qty)&&i.qty>0&&money(i.cost)&&money(i.price);
 const items=r=>Array.isArray(r.items)&&r.items.length>0&&r.items.length<=1000&&r.items.every(item);
 return string(state.business.name)&&string(state.business.email,320)&&[state.products,state.sales,state.invoices,state.expenses].every(a=>a.length<=10000&&a.every(r=>string(r.id,128)))&&
 state.products.every(p=>string(p.name)&&string(p.sku,80)&&money(p.cost)&&money(p.price)&&quantity(p.stock)&&quantity(p.threshold))&&
 state.sales.every(r=>date(r.date)&&string(r.method,80)&&items(r)&&(!r.invoiceId||string(r.invoiceId,128)))&&
 state.invoices.every(r=>date(r.date)&&date(r.due)&&r.due>=r.date&&string(r.customer)&&string(r.number,80)&&items(r)&&(r.status!=='paid'||date(r.paidDate)))&&
 state.expenses.every(r=>date(r.date)&&string(r.description)&&string(r.category)&&money(r.amount));
}
export function createWorker({HTML,validate}){
 return {async fetch(request,env){
   const url=new URL(request.url);
   if(url.pathname==='/'){
    if(request.method!=='GET'&&request.method!=='HEAD')return json({error:'Method not allowed'},405);
    return new Response(request.method==='HEAD'?null:HTML,{headers:{...security,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com"}});
   }
   if(url.pathname!=='/api/workspace')return json({error:'Not found'},404);
   const userId=request.headers.get('oai-authenticated-user-id');
   if(!userId||userId.length>256)return json({error:'Sign in required'},401);
   if(!env.DB)return json({error:'Cloud storage unavailable'},503);
   try{
    if(request.method==='GET'){
      const row=await env.DB.prepare('SELECT revision, state_json, updated_at FROM workspaces WHERE user_id = ?').bind(userId).first();
      return json(row?{revision:row.revision,state:JSON.parse(row.state_json),updatedAt:row.updated_at}:{revision:0,state:null});
    }
    if(request.method!=='PUT')return json({error:'Method not allowed'},405);
    // JSON + non-simple custom header and same-origin checks protect against cross-site write requests.
    if(request.headers.get('origin')!==url.origin||request.headers.get('X-StarterShop-Write')!=='1')return json({error:'Forbidden origin'},403);
    if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return json({error:'JSON required'},415);
    const contentLength=Number(request.headers.get('Content-Length'));
    if(contentLength>MAX_BYTES)return json({error:'Workspace too large'},413);
    if(!request.body)return json({error:'Invalid request'},400);
    const reader=request.body.getReader();let size=0;const chunks=[];
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES){await reader.cancel();return json({error:'Workspace too large'},413)}chunks.push(value)}
    const buffer=new Uint8Array(size);let offset=0;for(const chunk of chunks){buffer.set(chunk,offset);offset+=chunk.byteLength}
    let body;try{body=JSON.parse(new TextDecoder().decode(buffer))}catch{return json({error:'Invalid JSON'},400)}
    const revision=body?.revision,state=body?.state;
    if(!Number.isSafeInteger(revision)||revision<0||revision>=Number.MAX_SAFE_INTEGER||!validate(state)||!withinLimits(state))return json({error:'Invalid workspace records'},400);
    const payload=JSON.stringify(state),now=new Date().toISOString();
    // Compare-and-swap prevents lost updates across devices. No row exists at revision zero.
    const result=revision===0?
      await env.DB.prepare('INSERT INTO workspaces (user_id, revision, state_json, updated_at) VALUES (?, 1, ?, ?) ON CONFLICT(user_id) DO NOTHING').bind(userId,payload,now).run():
      await env.DB.prepare('UPDATE workspaces SET revision = revision + 1, state_json = ?, updated_at = ? WHERE user_id = ? AND revision = ?').bind(payload,now,userId,revision).run();
    if(result.meta.changes!==1)return json({error:'Workspace changed on another device'},409);
    return json({revision:revision+1,updatedAt:now});
   }catch{return json({error:'Cloud storage temporarily unavailable'},503)}
  }};
}
