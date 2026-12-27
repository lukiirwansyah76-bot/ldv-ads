const corsHeaders = (origin) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
});
const allowedOrigin = "https://lukiirwansyah76-bot.github.io";
const json = (data, status=200, origin=allowedOrigin) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store", ...corsHeaders(origin) }
});
const enc = new TextEncoder();
const b64u = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-s.length%4)%4)), c=>c.charCodeAt(0));
async function signToken(payload, secret) {
  const head=b64u(enc.encode(JSON.stringify({alg:"HS256",typ:"JWT"})));
  const body=b64u(enc.encode(JSON.stringify(payload)));
  const input=head+"."+body;
  const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const sig=await crypto.subtle.sign("HMAC",key,enc.encode(input));
  return input+"."+b64u(sig);
}
async function verifyToken(token, secret) {
  try {
    const [head,body,sig]=token.split(".");
    if(!head||!body||!sig) return false;
    const input=head+"."+body;
    const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
    const ok=await crypto.subtle.verify("HMAC",key,fromB64u(sig),enc.encode(input));
    if(!ok) return false;
    const p=JSON.parse(new TextDecoder().decode(fromB64u(body)));
    return p.role==="admin" && p.exp>Date.now()/1000;
  } catch { return false; }
}
async function hash(value) {
  return b64u(await crypto.subtle.digest("SHA-256",enc.encode(value)));
}
function clean(value,max=500) { return String(value??"").trim().replace(/[\u0000-\u001f\u007f]/g," ").slice(0,max); }
function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length<=254; }
async function admin(request,env) {
  const auth=request.headers.get("Authorization")||"";
  const token=auth.startsWith("Bearer ")?auth.slice(7):"";
  return !!(token && env.SESSION_SECRET && await verifyToken(token,env.SESSION_SECRET));
}
export default {
 async fetch(request,env) {
  const origin=request.headers.get("Origin")||"";
  if(origin && origin!==allowedOrigin) return new Response("Forbidden origin",{status:403});
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:corsHeaders(origin)});
  const url=new URL(request.url), path=url.pathname;
  if(path==="/api/health" && request.method==="GET") return json({ok:true,service:"LDV Ads Studio API"},200,origin);
  if(path==="/api/admin/login" && request.method==="POST") {
    if(!env.ADMIN_PASSWORD||!env.SESSION_SECRET||!env.DB) return json({error:"Admin atau database belum dikonfigurasi."},503,origin);
    const loginIp=request.headers.get("CF-Connecting-IP")||"unknown";
    const loginBucket=Math.floor(Date.now()/600000);
    if(loginBucket%6===0) await env.DB.prepare("DELETE FROM request_limits WHERE bucket < ?").bind(loginBucket-144).run();
    const loginKey=await hash("login:"+loginIp+env.SESSION_SECRET);
    const loginRate=await env.DB.prepare("INSERT INTO request_limits (ip_hash, bucket, hits) VALUES (?, ?, 1) ON CONFLICT(ip_hash,bucket) DO UPDATE SET hits=hits+1 WHERE hits<5 RETURNING hits").bind(loginKey,loginBucket).all();
    if(!loginRate.results?.length) return json({error:"Terlalu banyak percobaan login. Coba lagi sekitar 10 menit."},429,origin);
    const body=await request.json().catch(()=>null);
    if(!body||typeof body.password!=="string"||body.password.length>256) return json({error:"Permintaan tidak valid."},400,origin);
    const a=await hash(body.password), b=await hash(env.ADMIN_PASSWORD);
    if(a!==b) return json({error:"Kata sandi salah."},401,origin);
    const token=await signToken({role:"admin",exp:Math.floor(Date.now()/1000)+28800},env.SESSION_SECRET);
    return json({token,expires_in:28800},200,origin);
  }
  if(path==="/api/submissions" && request.method==="POST") {
    if(!env.DB) return json({error:"Binding D1 DB belum terbaca oleh Worker. Periksa konfigurasi binding pada environment aktif."},503,origin);
    if(!env.SESSION_SECRET) return json({error:"Secret SESSION_SECRET belum terbaca oleh Worker. Periksa Variables and Secrets pada environment aktif."},503,origin);
    const length=Number(request.headers.get("Content-Length")||0);
    if(length>12000) return json({error:"Data terlalu besar."},413,origin);
    const body=await request.json().catch(()=>null);
    if(!body||typeof body!=="object") return json({error:"Format data tidak valid."},400,origin);
    if(clean(body.website,200)) return json({ok:true,message:"Permintaan diterima."},201,origin);
    const name=clean(body.name,120), business=clean(body.business,160), email=clean(body.email,254);
    if(name.length<2||business.length<2||!validEmail(email)) return json({error:"Nama, bisnis, dan email yang valid wajib diisi."},422,origin);
    const ip=request.headers.get("CF-Connecting-IP")||"unknown";
    const ipHash=await hash(ip+env.SESSION_SECRET);
    const bucket=Math.floor(Date.now()/600000);
    if(bucket%6===0) await env.DB.prepare("DELETE FROM request_limits WHERE bucket < ?").bind(bucket-144).run();
    const rate=await env.DB.prepare("INSERT INTO request_limits (ip_hash, bucket, hits) VALUES (?, ?, 1) ON CONFLICT(ip_hash,bucket) DO UPDATE SET hits=hits+1 WHERE hits<5 RETURNING hits").bind(ipHash,bucket).all();
    if(!rate.results?.length) return json({error:"Batas pengiriman sementara tercapai. Coba lagi sekitar 10 menit."},429,origin);
    const item={
      id:crypto.randomUUID(), name, business, email, contact:clean(body.contact,80),
      location:clean(body.location,120), platform:clean(body.platform,80),
      package_name:clean(body.package_name,100), budget:clean(body.budget,100),
      goal:clean(body.goal,2000), links:clean(body.links,500),
      status:"new", internal_note:"", created_at:new Date().toISOString(), updated_at:new Date().toISOString()
    };
    await env.DB.prepare("INSERT INTO submissions (id,name,business,email,contact,location,platform,package_name,budget,goal,links,status,internal_note,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(item.id,item.name,item.business,item.email,item.contact,item.location,item.platform,item.package_name,item.budget,item.goal,item.links,item.status,item.internal_note,item.created_at,item.updated_at).run();
    return json({ok:true,id:item.id,message:"Brief berhasil disimpan. Tim Ads Studio akan meninjau permintaan Anda."},201,origin);
  }
  if(path.startsWith("/api/admin/")) {
    if(!(await admin(request,env))) return json({error:"Akses admin diperlukan atau sesi telah berakhir."},401,origin);
    if(path==="/api/admin/submissions" && request.method==="GET") {
      const status=clean(url.searchParams.get("status"),20);
      const limit=Math.min(100,Math.max(1,Number(url.searchParams.get("limit")||50)));
      const query=status && ["new","contacted","qualified","closed"].includes(status)
        ? env.DB.prepare("SELECT * FROM submissions WHERE status=? ORDER BY created_at DESC LIMIT ?").bind(status,limit)
        : env.DB.prepare("SELECT * FROM submissions ORDER BY created_at DESC LIMIT ?").bind(limit);
      const result=await query.all();
      return json({items:result.results||[]},200,origin);
    }
    const match=path.match(/^\/api\/admin\/submissions\/([0-9a-f-]{36})$/i);
    if(match && request.method==="PATCH") {
      const body=await request.json().catch(()=>null);
      if(!body||!["new","contacted","qualified","closed"].includes(body.status)) return json({error:"Status tidak valid."},422,origin);
      const note=clean(body.internal_note,2000), updated=new Date().toISOString();
      const result=await env.DB.prepare("UPDATE submissions SET status=?, internal_note=?, updated_at=? WHERE id=?").bind(body.status,note,updated,match[1]).run();
      if(!result.meta?.changes) return json({error:"Brief tidak ditemukan."},404,origin);
      return json({ok:true},200,origin);
    }
  }
  return json({error:"Endpoint tidak ditemukan."},404,origin);
 }
};