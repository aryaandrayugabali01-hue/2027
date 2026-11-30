const ADMIN_ID = "kukuruyuk";
const PASSWORD_ITERATIONS = 120000;
const SESSION_TTL_MS = 30 * 60 * 1000;
let accessJwksCache = { expires: 0, keys: [] };

const USER_PAGE = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#080a0a"><title>Global Distribution 2027</title>
<style>
:root{color-scheme:dark;--bg:#080a0a;--panel:#121615;--panel2:#171d1a;--line:#4b412b;--gold:#d9b96e;--gold2:#f5dfa0;--white:#f5f3ed;--muted:#a9aaa4;--red:#d87972;--green:#8bc9a2}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 50% -10%,#282316 0%,#101311 38%,var(--bg) 72%);color:var(--white);font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;min-height:100vh;padding-bottom:94px}.shell{width:min(100%,760px);margin:auto;padding:16px 14px 28px}.hero{text-align:center;padding:22px 8px 18px;position:relative;overflow:hidden}.eyebrow{font-size:11px;letter-spacing:.22em;color:var(--gold2);font-weight:700}.hero h1{font-size:clamp(30px,8vw,44px);line-height:1.02;letter-spacing:.06em;margin:9px 0;color:#fff}.hero h1 span{color:var(--gold2)}.hero p{font-size:12px;color:var(--muted);letter-spacing:.14em;margin:10px 0 0}.fire{position:absolute;width:5px;height:5px;border-radius:50%;background:var(--gold2);box-shadow:0 0 13px 4px #b98d43;animation:rise 3.4s infinite ease-out;opacity:0}.fire:nth-child(1){left:14%;bottom:3px;animation-delay:.2s}.fire:nth-child(2){left:80%;bottom:0;animation-delay:1.1s}.fire:nth-child(3){left:52%;bottom:0;animation-delay:2s}@keyframes rise{0%{transform:translateY(24px) scale(.2);opacity:0}25%{opacity:1}100%{transform:translateY(-95px) scale(1.8);opacity:0}}.panel{background:linear-gradient(145deg,rgba(26,30,27,.97),rgba(13,16,15,.98));border:1px solid var(--line);border-radius:20px;padding:18px;margin:12px 0;box-shadow:0 12px 34px #0005}.hidden{display:none!important}h2{font-size:20px;margin:0 0 8px}h3{font-size:17px;margin:0 0 7px}.muted{color:var(--muted);font-size:12px}.gold{color:var(--gold2)}.field{display:block;margin:14px 0 5px;color:#e9dfc7;font-size:13px}.input{width:100%;background:#090c0b;border:1px solid #5f543c;border-radius:12px;padding:14px;color:#fff;font-size:16px;outline:none}.input:focus{border-color:var(--gold);box-shadow:0 0 0 3px #d9b96e22}.btn{border:0;border-radius:12px;padding:13px 16px;background:linear-gradient(110deg,#a77d38,#f0d895);color:#18130a;font-weight:800;font-size:14px;cursor:pointer;min-height:46px}.btn:disabled{opacity:.45;cursor:not-allowed}.btn.secondary{background:#242923;color:#f1dfaa;border:1px solid #65583b}.btn.ghost{background:transparent;color:#ead79f;border:1px solid #65583b}.full{width:100%;margin-top:14px}.message{margin-top:10px;color:var(--gold2);font-size:13px;min-height:18px}.toolbar{display:flex;gap:8px;margin:14px 0}.toolbar>*{min-width:0}.toolbar .input{flex:1}.select{background:#090c0b;color:white;border:1px solid #5f543c;border-radius:11px;padding:11px;max-width:46%}.product-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.product{border:1px solid #3a382f;border-radius:15px;background:#0d1110;padding:9px;min-width:0;cursor:pointer;transition:.18s}.product:active{transform:scale(.985)}.product img{width:100%;height:116px;object-fit:contain;background:#f4f1e8;border-radius:10px}.product .name{font-size:13px;font-weight:700;line-height:1.35;margin:8px 0 5px;min-height:35px}.product .price{font-size:11px;color:var(--muted)}.product .fee{font-size:13px;color:var(--gold2);font-weight:800;margin-top:5px}.tag{display:inline-block;font-size:10px;padding:3px 7px;border:1px solid #6b5a37;border-radius:999px;color:#e8d59b;margin-top:5px}.detail-image{width:100%;height:210px;object-fit:contain;background:#f4f1e8;border-radius:14px;margin:12px 0}.detail-row{border-top:1px solid #ffffff13;padding:9px 0}.detail-row b{display:block;font-size:12px;color:#ead79f;margin-bottom:3px}.detail-row span{color:#d5d4cc;font-size:13px}.spec-list{padding-left:18px;margin:8px 0}.spec-list li{margin:6px 0;color:#d9d8d1;font-size:13px}.price-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.price-box{background:#0b0e0d;border:1px solid #37382f;border-radius:12px;padding:10px}.price-box small{display:block;color:var(--muted);font-size:10px}.price-box strong{font-size:14px;color:#f0dfb0}.invoice-total{font-size:31px;font-weight:850;color:var(--gold2);margin:8px 0}.qris-box{border:1px dashed #8e7849;border-radius:16px;padding:14px;text-align:center;background:#090c0b}.qris-box img{display:block;width:min(100%,280px);height:auto;aspect-ratio:1;margin:12px auto;border-radius:10px;background:#f5f2e9}.warning{border:1px solid #936a3d;background:#2a2012;color:#f5dca5;border-radius:12px;padding:11px;font-size:12px}.success{color:var(--green)}.status{display:inline-block;border:1px solid #62553b;border-radius:999px;padding:5px 10px;color:#f0d99b;font-size:11px}.list-item{padding:12px 0;border-bottom:1px solid #ffffff16}.modal{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:#000b;padding:16px;z-index:20}.modal.open{display:flex}.modal-card{width:min(100%,420px);border:1px solid var(--gold);border-radius:20px;background:#111513;padding:20px;box-shadow:0 22px 70px #000}.bottom{position:fixed;bottom:0;left:0;right:0;z-index:10;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:#090c0bed;border-top:1px solid #5c4e31;display:flex;justify-content:center;gap:8px;backdrop-filter:blur(14px)}.bottom button{flex:1;max-width:240px;border:0;border-radius:12px;background:transparent;color:#a8a69d;padding:8px 4px;font-size:11px}.bottom button.active{background:#252319;color:var(--gold2)}.bottom .ico{display:block;font-size:19px;margin-bottom:2px}.footer{text-align:center;color:#777c74;font-size:10px;padding:14px 0 2px}@media(min-width:580px){.product-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.product img{height:140px}.shell{padding-left:20px;padding-right:20px}}@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;transition-duration:.01ms!important}}
.boot-screen{position:fixed;inset:0;z-index:100;background:radial-gradient(ellipse at 50% 35%,#2c2515,#080a0a 68%);display:flex;align-items:center;justify-content:center;text-align:center;padding:28px;transition:opacity .35s ease,visibility .35s ease}.boot-screen.fade-out{opacity:0;visibility:hidden}.boot-inner{width:min(100%,360px)}.boot-mark{width:74px;height:74px;margin:0 auto 18px;border:1px solid #9b7b42;border-radius:22px;display:grid;place-items:center;color:#f5dfa0;font-size:30px;box-shadow:0 0 32px #c39b4a33;animation:bootPulse 1.5s infinite}.boot-spinner{width:28px;height:28px;border:3px solid #594a2d;border-top-color:#f5dfa0;border-radius:50%;margin:22px auto 12px;animation:bootSpin .8s linear infinite}.boot-status{color:#c9b987;font-size:12px;letter-spacing:.08em}@keyframes bootSpin{to{transform:rotate(360deg)}}@keyframes bootPulse{50%{transform:scale(1.06);box-shadow:0 0 45px #c39b4a66}}.gate-card{border:1px solid #655437;background:#0c100e;border-radius:14px;padding:18px;margin:12px 0}.gate-card h3{color:var(--gold2)}.gate-card .btn{margin-top:12px}
</style></head><body><div id="bootScreen" class="boot-screen" role="status" aria-live="polite"><div class="boot-inner"><div class="boot-mark">✦</div><div class="eyebrow">CENTRAL DISTRIBUTION HUB</div><h2 style="margin:8px 0;color:#fff;letter-spacing:.08em">GLOBAL DISTRIBUTION 2027</h2><div class="boot-spinner"></div><div id="bootStatus" class="boot-status">Menyiapkan aplikasi…</div></div></div><main class="shell"><header class="hero"><i class="fire"></i><i class="fire"></i><i class="fire"></i><div class="eyebrow">✦ CENTRAL DISTRIBUTION HUB ✦</div><h1>GLOBAL DISTRIBUTION<br><span>2027</span></h1><p>NEW YEAR MEMBER APPRECIATION</p></header>
<section id="home" class="panel"><h2>Selamat datang</h2><p class="muted">Masukkan nomor WhatsApp yang telah didaftarkan oleh admin untuk membuka 27 pilihan hadiah.</p><label class="field" for="wa">Nomor WhatsApp terdaftar</label><input class="input" id="wa" inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" maxlength="18"><label class="field" for="reference">Reference ID</label><input class="input" id="reference" placeholder="Masukkan Reference ID" maxlength="80"><p class="muted">Reference ID hanya isian formulir dan tidak digunakan untuk validasi akun.</p><button id="validate" class="btn full">Cek WhatsApp saya</button><div id="homeMsg" class="message" role="status"></div></section>
<section id="gifts" class="panel hidden"><div id="giftGate" class="gate-card"><h3>Menu Hadiah</h3><p class="muted">Validasi nomor WhatsApp terdaftar terlebih dahulu untuk membuka katalog 27 pilihan hadiah.</p><button id="giftToHome" class="btn full">Validasi WhatsApp di Home</button></div><div id="giftContent" class="hidden"><div class="eyebrow">MEMBER GIFT COLLECTION</div><h2>27 Pilihan Hadiah</h2><p class="muted">Pilih hadiah untuk melihat spesifikasi, harga referensi, dan biaya administrasi.</p><div class="toolbar"><input id="search" class="input" placeholder="Cari hadiah atau merek"><select id="category" class="select"><option value="">Semua kategori</option></select></div><div id="productGrid" class="product-grid"></div><div id="detail" class="hidden"></div></div></section>
<section id="invoice" class="panel hidden"><div class="eyebrow">INVOICE PEMESANAN</div><h2>Invoice biaya administrasi</h2><div id="invoiceInfo"></div><div class="qris-box"><b class="gold">ILUSTRASI QRIS</b><img id="qrisImage" alt="Ilustrasi QRIS yang belum dapat digunakan"><div id="qrisCaption" class="warning">ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN</div></div><p id="paymentHint" class="muted"></p><button id="confirmPayment" class="btn full" disabled>Konfirmasi pembayaran belum tersedia</button><button id="backToGifts" class="btn secondary full">Kembali ke pilihan hadiah</button></section>
<section id="profile" class="panel hidden"><div id="profileGate" class="gate-card"><h3>Menu Profile</h3><p class="muted">Validasi nomor WhatsApp terlebih dahulu. Setelah itu, gunakan password akun untuk melihat status invoice dan pembayaran.</p><button id="profileToHome" class="btn full">Validasi WhatsApp di Home</button></div><div id="profileContent" class="hidden"><div class="eyebrow">MEMBER ACCOUNT</div><h2>Profile & Status Pembayaran</h2><div id="profileInfo" class="muted">Validasi nomor WhatsApp terlebih dahulu.</div><button id="refreshProfile" class="btn secondary full">Perbarui status</button></div></section>
<div class="footer">GLOBAL DISTRIBUTION 2027 · Harga produk merupakan referensi. Tagihan invoice hanya biaya administrasi.</div></main>
<nav class="bottom" aria-label="Navigasi utama"><button data-tab="home" class="active"><span class="ico">⌂</span>Home</button><button data-tab="gifts"><span class="ico">✧</span>Hadiah</button><button data-tab="profile"><span class="ico">◉</span>Profile</button></nav>
<div id="passwordModal" class="modal" role="dialog" aria-modal="true" aria-labelledby="passTitle"><div class="modal-card"><div class="eyebrow">SECURE MEMBER ACCESS</div><h2 id="passTitle">Buat password akun</h2><p id="passHelp" class="muted">Buat password untuk melindungi akses invoice dan status pembayaran Anda.</p><label class="field" for="pass1">Password</label><input id="pass1" class="input" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="Minimal 8 karakter"><div id="passConfirmWrap"><label class="field" for="pass2">Ulangi password</label><input id="pass2" class="input" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="Ulangi password"></div><div id="passMsg" class="message"></div><button id="continueInvoice" class="btn full">Lanjutkan ke invoice</button><button id="cancelPassword" class="btn ghost full">Batal</button></div></div>
<script>
(function(){
const $=id=>document.getElementById(id);let token="",phone="",products=[],selected=null,payment=null,hasPassword=false,profileUnlocked=false,passwordTarget="invoice";
const money=n=>"Rp "+Number(n||0).toLocaleString("id-ID");
async function api(path,body){const options={method:body?"POST":"GET",headers:{}};if(body instanceof FormData){options.body=body}else if(body){options.headers["Content-Type"]="application/json";options.body=JSON.stringify(body)}const response=await fetch(path,options);let data={};try{data=await response.json()}catch(e){throw new Error("Respons server tidak valid")};if(!response.ok)throw new Error(data.error||"Permintaan gagal");return data}
function show(name){["home","gifts","invoice","profile"].forEach(id=>$(id).classList.toggle("hidden",id!==name));document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));if(name==="gifts"){const ready=!!token;$("giftGate").classList.toggle("hidden",ready);$("giftContent").classList.toggle("hidden",!ready)}if(name==="profile"){const ready=!!token;$("profileGate").classList.toggle("hidden",ready);$("profileContent").classList.toggle("hidden",!ready);if(!ready)return;if(!profileUnlocked){openPasswordModal("profile");return}loadProfile()}}
function escapeText(value){return String(value==null?"":value)}
function imgFallback(img){img.onerror=function(){img.onerror=null;img.src="data:image/svg+xml;charset=UTF-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="500" height="320"><rect width="100%" height="100%" fill="#eee9dc"/><text x="50%" y="50%" text-anchor="middle" font-family="Arial" font-size="22" fill="#62583c">GAMBAR PRODUK</text></svg>')}}
async function loadProducts(){const result=await api("/api/rewards");products=result.rewards||[];const cats=[...new Set(products.map(x=>x.category).filter(Boolean))].sort();$("category").innerHTML='<option value="">Semua kategori</option>'+cats.map(c=>'<option></option>').join("");Array.from($("category").options).forEach((o,i)=>{if(i>0)o.value=o.textContent=cats[i-1]});renderProducts()}
function renderProducts(){const search=$("search").value.toLowerCase().trim(),category=$("category").value;const list=products.filter(x=>(!category||x.category===category)&&(!search||(x.name+" "+x.brand+" "+x.category).toLowerCase().includes(search)));const grid=$("productGrid");grid.innerHTML="";list.forEach(x=>{const card=document.createElement("article");card.className="product";const img=document.createElement("img");img.src=x.image_url||"";img.alt=x.name;img.loading="lazy";imgFallback(img);const name=document.createElement("div");name.className="name";name.textContent=x.name;const cat=document.createElement("div");cat.className="muted";cat.textContent=x.category||"";const target=document.createElement("div");target.className="price";target.textContent="Nilai acuan hadiah: "+money(x.target_value);const fee=document.createElement("div");fee.className="fee";fee.textContent="Admin "+money(x.admin_fee);const brand=document.createElement("div");brand.className="tag";brand.textContent=x.brand||"Produk";card.append(img,brand,name,cat,target,fee);card.addEventListener("click",()=>openDetail(x.no));grid.append(card)});if(!list.length)grid.textContent="Tidak ada produk yang sesuai."}
function openDetail(no){selected=products.find(x=>x.no===no);if(!selected)return;$("productGrid").classList.add("hidden");$("detail").classList.remove("hidden");$("detail").innerHTML="";const back=document.createElement("button");back.className="btn ghost full";back.textContent="← Kembali ke daftar hadiah";back.addEventListener("click",()=>{$("detail").classList.add("hidden");$("productGrid").classList.remove("hidden")});const img=document.createElement("img");img.className="detail-image";img.src=selected.image_url||"";img.alt=selected.name;imgFallback(img);const title=document.createElement("h2");title.textContent=selected.name;const category=document.createElement("p");category.className="muted";category.textContent=selected.category+" · "+selected.brand;const prices=document.createElement("div");prices.className="price-pair";prices.innerHTML='<div class="price-box"><small>Harga referensi sebelumnya</small><strong>'+(selected.old_price!=null?money(selected.old_price):"Belum diketahui")+'</strong></div><div class="price-box"><small>Harga terpantau terbaru</small><strong>'+(selected.checked_price!=null?money(selected.checked_price):"Belum diketahui")+'</strong></div>';
const addRow=(label,value)=>{const row=document.createElement("div");row.className="detail-row";const b=document.createElement("b");b.textContent=label;const span=document.createElement("span");span.textContent=value||"Belum diketahui";row.append(b,span);return row};const specs=document.createElement("ul");specs.className="spec-list";let detailSpecs=[];try{detailSpecs=Array.isArray(selected.specs)?selected.specs:JSON.parse(selected.specs_json||"[]")}catch(e){detailSpecs=[]}(detailSpecs||[]).forEach(s=>{const li=document.createElement("li");li.textContent=s;specs.append(li)});const fee=document.createElement("div");fee.className="panel";fee.innerHTML='<small class="muted">TAGIHAN INVOICE HANYA BIAYA ADMINISTRASI</small><div class="invoice-total">'+money(selected.admin_fee)+'</div><small class="muted">Biaya admin pilihan nomor '+selected.no+'</small>';
const note=document.createElement("p");note.className="muted";note.textContent=selected.checked_note||"Harga produk merupakan referensi dan bukan jaminan harga checkout.";const btn=document.createElement("button");btn.className="btn full";btn.textContent="Lanjut · Buat invoice";btn.addEventListener("click",openPasswordModal);$("detail").append(back,img,title,category,prices,specs,addRow("Cocok untuk",selected.fit),addRow("Isi paket",selected.package_info),addRow("Ketersediaan",selected.availability),addRow("Garansi",selected.warranty),addRow("Catatan harga",note.textContent),addRow("Status sumber",selected.status),fee,btn)}
function openPasswordModal(target="invoice"){passwordTarget=target;$("pass1").value="";$("pass2").value="";$("passMsg").textContent="";$("passTitle").textContent=target==="profile"?(hasPassword?"Masuk ke Profile":"Amankan akses Profile"):(hasPassword?"Masukkan password":"Buat password akun");$("passHelp").textContent=hasPassword?(target==="profile"?"Masukkan password akun untuk melihat status pembayaran.":"Masukkan password yang sudah Anda buat untuk melanjutkan ke invoice."):(target==="profile"?"Buat password minimal 8 karakter untuk mengamankan status pembayaran.":"Buat password minimal 8 karakter untuk melindungi akses invoice dan status pembayaran.");$("passConfirmWrap").classList.toggle("hidden",hasPassword);$("pass1").autocomplete=hasPassword?"current-password":"new-password";$("passwordModal").classList.add("open");$("pass1").focus()}
async function createInvoiceAfterPassword(){const pass=$("pass1").value;if(pass.length<8||pass.length>128){$("passMsg").textContent="Password harus 8–128 karakter.";return}if(!hasPassword&&pass!==$("pass2").value){$("passMsg").textContent="Konfirmasi password tidak sama.";return}const btn=$("continueInvoice");btn.disabled=true;btn.textContent="Memproses…";try{await api("/api/auth/password",{token,password:pass});hasPassword=true;profileUnlocked=true;if(passwordTarget==="profile"){$("passwordModal").classList.remove("open");await loadProfile();return}const result=await api("/api/payments/create",{token,reward_no:selected.no});payment=result.payment;$("invoiceInfo").innerHTML="";const name=document.createElement("p");name.textContent=selected.name;const n=document.createElement("p");n.className="muted";n.textContent="Nomor hadiah "+selected.no+" · Invoice "+payment.id;const total=document.createElement("div");total.className="invoice-total";total.textContent=money(payment.fee);const desc=document.createElement("p");desc.className="muted";desc.textContent="Tagihan ini hanya biaya administrasi. Harga hadiah merupakan referensi katalog.";$("invoiceInfo").append(name,n,total,desc);$("qrisImage").src="/qris/"+String(selected.no).padStart(2,"0");$("qrisCaption").textContent="ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN";$("qrisCaption").className="warning";$("confirmPayment").disabled=false;$("confirmPayment").textContent="Saya sudah melakukan pembayaran";$("paymentHint").textContent="Gambar QRIS hanya ilustrasi dan tidak untuk dipindai sebagai alat pembayaran. Konfirmasi pembayaran diproses terpisah melalui pemeriksaan admin.";$("passwordModal").classList.remove("open");show("invoice")}catch(e){$("passMsg").textContent=e.message}finally{btn.disabled=false;btn.textContent="Lanjutkan ke invoice"}}
async function validate(){const btn=$("validate");btn.disabled=true;btn.textContent="Memeriksa…";$("homeMsg").textContent="";try{const result=await api("/api/validate",{phone:$("wa").value});token=result.token;phone=result.phone;hasPassword=!!result.has_password;profileUnlocked=false;await loadProducts();$("homeMsg").textContent="Nomor WhatsApp terdaftar dan aktif.";show("gifts")}catch(e){$("homeMsg").textContent=e.message}finally{btn.disabled=false;btn.textContent="Cek WhatsApp saya"}}
async function loadProfile(){if(!token){$("profileInfo").textContent="Validasi nomor WhatsApp terlebih dahulu.";return}try{const data=await api("/api/profile",{token});const box=$("profileInfo");box.innerHTML="";const phoneLine=document.createElement("p");phoneLine.textContent="Nomor WhatsApp: "+phone;box.append(phoneLine);if(!(data.payments||[]).length){const p=document.createElement("p");p.className="muted";p.textContent="Belum ada invoice.";box.append(p)}(data.payments||[]).forEach(p=>{const item=document.createElement("div");item.className="list-item";const h=document.createElement("b");h.textContent=p.reward_name||"Invoice";const status=document.createElement("span");status.className="status";status.textContent=p.status_label;const amount=document.createElement("p");amount.className="gold";amount.textContent=money(p.fee);const meta=document.createElement("p");meta.className="muted";meta.textContent="Invoice "+p.id+" · "+(p.invoice_at||p.created_at);item.append(h,status,amount,meta);if(p.admin_note){const note=document.createElement("p");note.className="muted";note.textContent="Catatan admin: "+p.admin_note;item.append(note)}box.append(item)})}catch(e){$("profileInfo").textContent=e.message}}
async function confirmPayment(){if(!payment||!token)return;const btn=$("confirmPayment");btn.disabled=true;try{await api("/api/payments/confirm",{token,payment_id:payment.id});alert("Konfirmasi diterima. Admin akan memeriksa pembayaran.");show("profile")}catch(e){alert(e.message)}finally{btn.disabled=false}}
$("giftToHome").addEventListener("click",()=>show("home"));$("profileToHome").addEventListener("click",()=>show("home"));$("validate").addEventListener("click",validate);$("pass1").addEventListener("keydown",e=>{if(e.key==="Enter")createInvoiceAfterPassword()});$("continueInvoice").addEventListener("click",createInvoiceAfterPassword);$("cancelPassword").addEventListener("click",()=>$("passwordModal").classList.remove("open"));$("confirmPayment").addEventListener("click",confirmPayment);$("backToGifts").addEventListener("click",()=>show("gifts"));$("refreshProfile").addEventListener("click",loadProfile);$("search").addEventListener("input",renderProducts);$("category").addEventListener("change",renderProducts);document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.tab)));async function startApp(){const screen=$("bootScreen");try{const health=await Promise.race([api("/api/health"),new Promise(resolve=>setTimeout(()=>resolve(null),5000))]);$("bootStatus").textContent=health&&health.db==="connected"?"Menyiapkan katalog hadiah…":"Server masih memuat. Menampilkan aplikasi…"}catch(e){$("bootStatus").textContent="Menghubungkan ke server…"}await new Promise(resolve=>setTimeout(resolve,450));screen.classList.add("fade-out");await new Promise(resolve=>setTimeout(resolve,380));screen.remove()}startApp();
})();
</script></body></html>`;

const ADMIN_PAGE = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#080a0a"><title>Admin · Global Distribution 2027</title><style>
:root{color-scheme:dark;--bg:#090b0a;--panel:#151917;--gold:#e5c77e;--line:#51452e;--muted:#aaa}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#f7f4eb;font:14px/1.5 system-ui;padding:16px}.wrap{max-width:1100px;margin:auto}.top{padding:18px 4px}.gold{color:var(--gold)}.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;margin:12px 0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.field{width:100%;background:#090c0b;color:white;border:1px solid #62563d;border-radius:9px;padding:11px;margin:5px 0}.btn{border:0;border-radius:9px;padding:10px 13px;background:var(--gold);color:#201a0b;font-weight:800;margin:4px;cursor:pointer}.btn.secondary{background:#30342e;color:#eee}.btn.danger{background:#7b3f3b;color:#fff}.muted{color:var(--muted);font-size:12px}.row{border-top:1px solid #ffffff16;padding:11px 0;display:flex;gap:10px;align-items:center;justify-content:space-between}.item{border:1px solid #393a31;border-radius:11px;padding:12px;margin:9px 0}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;min-width:620px}td,th{padding:9px;text-align:left;border-bottom:1px solid #ffffff18;font-size:12px}th{color:var(--gold)}.tabs{display:flex;gap:6px;overflow:auto;padding:6px 0}.tabs button{white-space:nowrap}.hidden{display:none!important}.qris-row{display:grid;grid-template-columns:54px 1fr auto;gap:10px;align-items:center;border-bottom:1px solid #ffffff18;padding:10px 0}.qris-row img{width:54px;height:54px;object-fit:contain;background:#eee;border-radius:7px}.pill{display:inline-block;border:1px solid #675a3a;border-radius:30px;padding:3px 8px;color:var(--gold);font-size:11px}.login-card{max-width:440px;margin:10vh auto}.login-card .field{font-size:17px;padding:14px}@media(max-width:600px){.grid{grid-template-columns:1fr}.qris-row{grid-template-columns:44px 1fr}.qris-row button{grid-column:2}.qris-row img{width:44px;height:44px}}
</style></head><body><div class="wrap"><header class="top"><div class="gold">✦ CENTRAL DISTRIBUTION HUB</div><h1>GLOBAL DISTRIBUTION 2027 <span class="gold">· ADMIN</span></h1><p class="muted">Kelola peserta, invoice, verifikasi pembayaran, dan gambar QRIS ilustratif (opsional).</p></header>
<section id="adminLogin" class="card login-card"><h2>Masuk ke Panel Admin</h2><p class="muted">Masukkan Admin ID untuk membuka seluruh fungsi pengelolaan.</p><label class="muted" for="adminId">Admin ID</label><input id="adminId" class="field" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Masukkan Admin ID"><button id="adminLoginBtn" class="btn" style="width:100%;margin:10px 0">Masuk ke Panel Admin</button><div id="loginMsg" class="muted" role="status"></div></section><div id="adminDashboard" class="hidden"><div id="accessNotice" class="card">Cloudflare Access telah memverifikasi sesi.</div><section class="card"><div class="tabs"><button class="btn" data-view="participants">Nomor WhatsApp</button><button class="btn secondary" data-view="payments">Pembayaran</button><button class="btn secondary" data-view="qris">Gambar QRIS</button><button class="btn secondary" data-view="audit">Riwayat keputusan</button></div></section>
<section id="participants" class="card"><h2>Kelola nomor WhatsApp</h2><div class="grid"><div><input id="newPhone" class="field" placeholder="Nomor WhatsApp peserta" inputmode="tel"><button id="addPhone" class="btn">Tambah nomor</button><div id="phoneMsg" class="muted"></div></div><div><input id="phoneSearch" class="field" placeholder="Cari nomor WhatsApp"><p class="muted">Status aktif/nonaktif dapat diubah langsung dari daftar.</p></div></div><div id="phoneList"></div></section>
<section id="payments" class="card hidden"><h2>Verifikasi pembayaran</h2><h3>Menunggu pemeriksaan</h3><div id="pendingList" class="muted">Memuat…</div><h3 style="margin-top:22px">Riwayat pembayaran</h3><div id="historyList" class="table-wrap"></div><div id="paymentDetail" class="item hidden" aria-live="polite"></div></section>
<section id="qris" class="card hidden"><h2>Gambar QRIS ilustratif (opsional)</h2><p class="muted">Gambar ini hanya untuk tampilan invoice. Pengunggahan bersifat opsional dan tidak memengaruhi pembuatan invoice, konfirmasi, pemeriksaan admin, atau status Profile.</p><div id="qrisSummary" class="warning muted"></div><div id="qrisList"></div></section>
<section id="audit" class="card hidden"><h2>Riwayat keputusan admin</h2><div id="auditList" class="muted">Memuat…</div></section></div></div>
<script>
(function(){const $=id=>document.getElementById(id);let adminId="";const money=n=>"Rp "+Number(n||0).toLocaleString("id-ID");function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}async function call(path,body,method){const opts={method:method||(body?"POST":"GET"),headers:{"X-Admin-ID":adminId}};if(body instanceof FormData){opts.body=body}else if(body){opts.headers["Content-Type"]="application/json";opts.body=JSON.stringify(body)}const r=await fetch(path,opts);let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.error||"Akses ditolak");return j}
function message(el,text){$(el).textContent=text}
function setView(name){["participants","payments","qris","audit"].forEach(x=>$(x).classList.toggle("hidden",x!==name));document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("secondary",b.dataset.view!==name))}
async function unlockAdmin(){const entered=$("adminId").value.trim();if(!entered){message("loginMsg","Admin ID wajib diisi.");return}adminId=entered;const btn=$("adminLoginBtn");btn.disabled=true;btn.textContent="Memeriksa ID…";try{const r=await call("/api/admin/health");if(r.admin_id!==adminId)throw new Error("Admin ID tidak sesuai.");$("adminLogin").classList.add("hidden");$("adminDashboard").classList.remove("hidden");message("accessNotice","Akses admin tervalidasi · "+r.admin_id);await refreshAll()}catch(e){adminId="";message("loginMsg",e.message||"Admin ID tidak sesuai.")}finally{btn.disabled=false;btn.textContent="Masuk ke Panel Admin"}}
async function loadPhones(){try{const q=encodeURIComponent($("phoneSearch").value||"");const r=await call("/api/admin/whatsapp?search="+q);$("phoneList").innerHTML=(r.items||[]).map(x=>'<div class="row"><div><b>'+esc(x.phone)+'</b><div class="muted">Ditambahkan '+esc(x.created_at)+'</div></div><div><span class="pill">'+(x.active?"Aktif":"Nonaktif")+'</span><button class="btn '+(x.active?"danger":"secondary")+'" data-toggle="'+x.id+'" data-active="'+(x.active?"0":"1")+'">'+(x.active?"Nonaktifkan":"Aktifkan")+'</button></div></div>').join("")||'<p class="muted">Belum ada nomor terdaftar.</p>';document.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=async()=>{try{await call("/api/admin/whatsapp/"+b.dataset.toggle,{active:b.dataset.active==="1"},"PATCH");await loadPhones()}catch(e){alert(e.message)}})}catch(e){message("phoneList",e.message)}}
async function addPhone(){try{await call("/api/admin/whatsapp",{phone:$("newPhone").value});$("newPhone").value="";message("phoneMsg","Nomor berhasil ditambahkan.");await loadPhones()}catch(e){message("phoneMsg",e.message)}}
function paymentHtml(x,pending){return '<div class="item"><div class="row"><b>'+esc(x.phone_masked||x.phone)+'</b><span class="pill">'+esc(x.status_label||x.status)+'</span></div><p>'+esc(x.reward_name||("Hadiah nomor "+x.reward_no))+' · <b class="gold">'+money(x.fee)+'</b></p><p class="muted">Invoice '+esc(x.id)+' · '+esc(x.invoice_at||x.created_at)+' '+(x.submitted_at?'· Konfirmasi '+esc(x.submitted_at):'')+'</p><button class="btn secondary" data-detail="'+esc(x.id)+'">Detail invoice</button> '+(pending?'<button class="btn" data-approve="'+esc(x.id)+'">Setujui</button><button class="btn danger" data-reject="'+esc(x.id)+'">Tolak</button>':'')+'</div>'}
async function loadPayments(){try{const [pending,history]=await Promise.all([call("/api/admin/pending"),call("/api/admin/payments")]);$("pendingList").innerHTML=(pending.items||[]).map(x=>paymentHtml(x,true)).join("")||'<p class="muted">Tidak ada pembayaran menunggu verifikasi.</p>';$("historyList").innerHTML='<table><thead><tr><th>Invoice</th><th>WhatsApp</th><th>Hadiah</th><th>Admin</th><th>Status</th><th>Waktu</th></tr></thead><tbody>'+(history.items||[]).map(x=>'<tr><td>'+esc(x.id)+'</td><td>'+esc(x.phone_masked||x.phone)+'</td><td>'+esc(x.reward_name||x.reward_no)+'</td><td>'+money(x.fee)+'</td><td>'+esc(x.status_label||x.status)+'</td><td>'+esc(x.invoice_at||x.created_at)+'</td></tr>').join("")+'</tbody></table>';document.querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>loadPaymentDetail(b.dataset.detail));document.querySelectorAll("[data-approve]").forEach(b=>b.onclick=()=>review(b.dataset.approve,"approved",""));document.querySelectorAll("[data-reject]").forEach(b=>b.onclick=()=>{const note=prompt("Alasan penolakan wajib diisi:");if(note&&note.trim())review(b.dataset.reject,"rejected",note.trim());else if(note!==null)alert("Alasan penolakan wajib diisi.")})}catch(e){message("pendingList",e.message)}}
async function loadPaymentDetail(id){try{const r=await call("/api/admin/payments/"+encodeURIComponent(id));const p=r.payment;const specs=(()=>{try{return JSON.parse(p.specs_json||"[]")}catch(e){return []}})();const pane=$("paymentDetail");pane.classList.remove("hidden");pane.innerHTML="";const title=document.createElement("h3");title.textContent="Detail invoice · "+p.id;const rows=[["Nomor WhatsApp",p.phone],["Pilihan hadiah",p.reward_name||"-"],["Kategori / merek",(p.category||"-")+" · "+(p.brand||"-")],["Nominal invoice",money(p.fee)],["Status",p.status_label||p.status],["Waktu invoice",p.invoice_at||p.created_at],["Waktu konfirmasi",p.submitted_at||"Belum ada"],["Waktu pemeriksaan",p.reviewed_at||"Belum diperiksa"],["Keputusan admin",p.reviewed_by||"Belum ada"],["Alasan / catatan",p.admin_note||"-"]];pane.append(title);for(const [label,value] of rows){const para=document.createElement("p");para.textContent=label+": "+value;pane.append(para)}if(specs.length){const heading=document.createElement("b");heading.textContent="Spesifikasi hadiah";pane.append(heading);const ul=document.createElement("ul");for(const item of specs){const li=document.createElement("li");li.textContent=item;ul.append(li)}pane.append(ul)}const close=document.createElement("button");close.className="btn secondary";close.textContent="Tutup detail";close.onclick=()=>pane.classList.add("hidden");pane.append(close)}catch(e){alert(e.message)}}
async function review(id,status,note){try{await call("/api/admin/review",{id,status,note});await loadPayments();await loadAudit()}catch(e){alert(e.message)}}
async function loadQris(){try{const r=await call("/api/admin/qris");$("qrisSummary").textContent="Gambar QRIS terunggah: "+r.uploaded+"/27 (opsional, display saja) · Alur konfirmasi dan verifikasi pembayaran manual: TIDAK BERGANTUNG PADA QRIS";$("qrisList").innerHTML=(r.items||[]).map(x=>'<div class="qris-row"><img src="/qris/'+String(x.gift_no).padStart(2,"0")+'" alt="QRIS '+x.gift_no+'"><div><b>Hadiah #'+x.gift_no+' · '+money(x.admin_fee)+'</b><div class="muted">'+esc(x.file_key)+' · '+(x.status==="uploaded"?'Gambar display terunggah':'Ilustrasi default')+'</div></div><div><input type="file" accept="image/png,image/jpeg,image/webp" data-file="'+x.gift_no+'"><button class="btn" data-upload="'+x.gift_no+'">Unggah</button></div></div>').join("");document.querySelectorAll("[data-upload]").forEach(b=>b.onclick=async()=>{const no=b.dataset.upload;const input=document.querySelector('[data-file="'+no+'"]');const file=input.files[0];if(!file){alert("Pilih gambar QRIS terlebih dahulu.");return}const fd=new FormData();fd.append("file",file);try{await call("/api/admin/qris/"+no,fd);await loadQris();alert("QRIS nomor "+no+" berhasil disimpan.")}catch(e){alert(e.message)}})}catch(e){message("qrisSummary",e.message)}}
async function loadAudit(){try{const r=await call("/api/admin/audit");$("auditList").innerHTML=(r.items||[]).map(x=>'<div class="item"><b>'+esc(x.action)+'</b> · '+esc(x.payment_id)+'<p class="muted">Admin '+esc(x.admin_id)+' · '+esc(x.created_at)+'</p><p>'+esc(x.note)+'</p></div>').join("")||'<p class="muted">Belum ada keputusan admin.</p>'}catch(e){message("auditList",e.message)}}
async function refreshAll(){await Promise.all([loadPhones(),loadPayments(),loadQris(),loadAudit()])}
$("addPhone").onclick=addPhone;$("phoneSearch").oninput=loadPhones;$("adminLoginBtn").onclick=unlockAdmin;$("adminId").addEventListener("keydown",e=>{if(e.key==="Enter")unlockAdmin()});document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>setView(b.dataset.view));
})();
</script></body></html>`;

function jsonResponse(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      ...extra
    }
  });
}
function htmlResponse(html) {
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Content-Security-Policy": "default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
      "X-Frame-Options": "DENY"
    }
  });
}
function normalizePhone(value) {
  let phone = String(value || "").replace(/\D/g, "");
  if (phone.startsWith("0")) phone = "62" + phone.slice(1);
  else if (phone.startsWith("8")) phone = "62" + phone;
  return phone;
}
function bytesToHex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}
function base64UrlToBytes(value) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const input = value.replace(/-/g, "+").replace(/_/g, "/");
  const bytes = [];
  for (let i = 0; i < input.length; i += 4) {
    const a = alphabet.indexOf(input[i]);
    const b = alphabet.indexOf(input[i + 1]);
    const c = input[i + 2] === "=" || input[i + 2] === undefined ? 0 : alphabet.indexOf(input[i + 2]);
    const d = input[i + 3] === "=" || input[i + 3] === undefined ? 0 : alphabet.indexOf(input[i + 3]);
    if (a < 0 || b < 0 || c < 0 || d < 0) throw new Error("Invalid base64");
    bytes.push((a << 2) | (b >> 4));
    if (input[i + 2] !== "=" && input[i + 2] !== undefined) bytes.push(((b & 15) << 4) | (c >> 2));
    if (input[i + 3] !== "=" && input[i + 3] !== undefined) bytes.push(((c & 3) << 6) | d);
  }
  return new Uint8Array(bytes);
}
function base64UrlText(value) {
  return new TextDecoder().decode(base64UrlToBytes(value));
}
async function sha256Hex(value) {
  return bytesToHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));
}
async function pbkdf2(password, saltHex, iterations = PASSWORD_ITERATIONS) {
  const salt = new Uint8Array(saltHex.match(/.{2}/g).map(x => parseInt(x, 16)));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, key, 256);
  return bytesToHex(new Uint8Array(bits));
}
function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function getSession(env, rawToken, requirePassword = false) {
  if (!rawToken || typeof rawToken !== "string" || rawToken.length > 256) return null;
  const tokenHash = await sha256Hex(rawToken);
  const session = await env.DB.prepare("SELECT token,phone,expires_at,password_verified_at FROM claim_sessions WHERE token=? AND expires_at>? LIMIT 1")
    .bind(tokenHash, Date.now()).first();
  if (!session || (requirePassword && !session.password_verified_at)) return null;
  const member = await env.DB.prepare("SELECT active FROM registered_whatsapp WHERE phone=? LIMIT 1").bind(session.phone).first();
  if (!member || member.active !== 1) return null;
  return session;
}
async function getAccessJwks(teamDomain) {
  if (accessJwksCache.expires > Date.now() && accessJwksCache.keys.length) return accessJwksCache.keys;
  const response = await fetch("https://" + teamDomain + "/cdn-cgi/access/certs", { cf: { cacheTtl: 300, cacheEverything: true } });
  if (!response.ok) throw new Error("Access JWKS unavailable");
  const data = await response.json();
  accessJwksCache = { expires: Date.now() + 5 * 60 * 1000, keys: data.keys || [] };
  return accessJwksCache.keys;
}
async function hasValidAccessJwt(request, env) {
  const token = request.headers.get("CF-Access-Jwt-Assertion");
  const domain = String(env.CF_ACCESS_TEAM_DOMAIN || "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  const audExpected = String(env.CF_ACCESS_AUD || "");
  const emailExpected = String(env.CF_ACCESS_ADMIN_EMAIL || "").toLowerCase();
  if (!token || !domain || !audExpected) return false;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const header = JSON.parse(base64UrlText(parts[0]));
    const payload = JSON.parse(base64UrlText(parts[1]));
    const now = Date.now() / 1000;
    const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (header.alg !== "RS256" || !payload.exp || payload.exp <= now || (payload.nbf && payload.nbf > now)) return false;
    if (payload.iss !== "https://" + domain || !audiences.includes(audExpected)) return false;
    if (emailExpected && String(payload.email || "").toLowerCase() !== emailExpected) return false;
    const keys = await getAccessJwks(domain);
    const jwk = keys.find(k => k.kid === header.kid);
    if (!jwk) return false;
    const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, base64UrlToBytes(parts[2]), new TextEncoder().encode(parts[0] + "." + parts[1]));
  } catch {
    return false;
  }
}
function statusLabel(status) {
  return ({ unpaid: "Belum bayar", pending_review: "Menunggu verifikasi admin", approved: "Pembayaran disetujui", rejected: "Pembayaran ditolak" })[status] || status;
}
function qrisPlaceholder(no, fee) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 640 640"><rect width="640" height="640" rx="32" fill="#f2eee3"/><rect x="34" y="34" width="572" height="572" rx="24" fill="#fbf9f3" stroke="#b99850" stroke-width="5"/><circle cx="320" cy="220" r="86" fill="#e9dfc7"/><path d="M270 220h100M320 170v100" stroke="#8e7849" stroke-width="13" stroke-linecap="round"/><text x="320" y="370" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" font-weight="700" fill="#5f4b24">ILUSTRASI QRIS</text><text x="320" y="418" text-anchor="middle" font-family="Arial,sans-serif" font-size="23" fill="#4b4b42">BELUM UNTUK PEMBAYARAN</text><text x="320" y="480" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" fill="#5f4b24">HADIAH #${no}</text><text x="320" y="520" text-anchor="middle" font-family="Arial,sans-serif" font-size="23" fill="#5f4b24">Rp ${Number(fee).toLocaleString("id-ID")}</text></svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
async function serveQris(env, no) {
  if (!Number.isInteger(no) || no < 1 || no > 27) return new Response("Not found", { status: 404 });
  const row = await env.DB.prepare("SELECT admin_fee,mime_type,image_data,status FROM qris_assets WHERE gift_no=?").bind(no).first();
  if (!row) return new Response("Not found", { status: 404 });
  if (row.status === "uploaded" && row.image_data) {
    return new Response(row.image_data, { headers: { "Content-Type": row.mime_type || "image/png", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  }
  return qrisPlaceholder(no, row.admin_fee);
}
function validImageType(type, data) {
  if (type === "image/png") return data.length > 8 && data[0] === 137 && data[1] === 80 && data[2] === 78 && data[3] === 71;
  if (type === "image/jpeg") return data.length > 3 && data[0] === 255 && data[1] === 216 && data[2] === 255;
  if (type === "image/webp") return data.length > 12 && String.fromCharCode(...data.slice(0, 4)) === "RIFF" && String.fromCharCode(...data.slice(8, 12)) === "WEBP";
  return false;
}
async function adminRoute(request, env, url) {
  if (request.headers.get("X-Admin-ID") !== ADMIN_ID) return jsonResponse({ error: "Admin ID tidak valid." }, 403);\n  if (!await hasValidAccessJwt(request, env)) return jsonResponse({ error: "Sesi Cloudflare Access tidak valid atau tidak diizinkan." }, 403);
  const path = url.pathname;
  const method = request.method;
  if (path === "/api/admin/health" && method === "GET") return jsonResponse({ ok: true, admin_id: ADMIN_ID });
  if (path === "/api/admin/whatsapp" && method === "GET") {
    const search = String(url.searchParams.get("search") || "").replace(/[%_]/g, "").slice(0, 32);
    const rows = await env.DB.prepare("SELECT id,phone,active,created_at FROM registered_whatsapp WHERE phone LIKE ? ORDER BY created_at DESC LIMIT 500").bind("%" + search + "%").all();
    return jsonResponse({ items: rows.results || [] });
  }
  if (path === "/api/admin/whatsapp" && method === "POST") {
    const body = await request.json();
    const phone = normalizePhone(body.phone);
    if (phone.length < 10 || phone.length > 15) return jsonResponse({ error: "Nomor WhatsApp tidak valid." }, 400);
    await env.DB.prepare("INSERT INTO registered_whatsapp(phone,active) VALUES(?,1) ON CONFLICT(phone) DO UPDATE SET active=1").bind(phone).run();
    return jsonResponse({ ok: true, phone });
  }
  const waMatch = path.match(/^\/api\/admin\/whatsapp\/(\d+)$/);
  if (waMatch && method === "PATCH") {
    const body = await request.json();
    if (typeof body.active !== "boolean") return jsonResponse({ error: "Status aktif harus berupa boolean." }, 400);
    const result = await env.DB.prepare("UPDATE registered_whatsapp SET active=? WHERE id=?").bind(body.active ? 1 : 0, Number(waMatch[1])).run();
    if (!result.meta?.changes) return jsonResponse({ error: "Nomor WhatsApp tidak ditemukan." }, 404);
    return jsonResponse({ ok: true });
  }
  if (path === "/api/admin/pending" && method === "GET") {
    const result = await env.DB.prepare("SELECT p.id,p.phone,p.fee,p.status,p.reward_no,p.invoice_at,p.created_at,p.submitted_at,r.name AS reward_name FROM payments p LEFT JOIN rewards r ON r.no=p.reward_no WHERE p.status='pending_review' ORDER BY p.submitted_at ASC").all();
    return jsonResponse({ items: (result.results || []).map(x => ({ ...x, phone_masked: x.phone.slice(0, 4) + "••••" + x.phone.slice(-3), status_label: statusLabel(x.status) })) });
  }
  if (path === "/api/admin/payments" && method === "GET") {
    const result = await env.DB.prepare("SELECT p.id,p.phone,p.fee,p.status,p.reward_no,p.invoice_at,p.created_at,p.submitted_at,p.reviewed_at,p.reviewed_by,p.admin_note,r.name AS reward_name FROM payments p LEFT JOIN rewards r ON r.no=p.reward_no ORDER BY p.created_at DESC LIMIT 500").all();
    return jsonResponse({ items: (result.results || []).map(x => ({ ...x, phone_masked: x.phone.slice(0, 4) + "••••" + x.phone.slice(-3), status_label: statusLabel(x.status) })) });
  }
  const paymentMatch = path.match(/^\/api\/admin\/payments\/([A-Z0-9-]+)$/);
  if (paymentMatch && method === "GET") {
    const result = await env.DB.prepare("SELECT p.*,r.name AS reward_name,r.category,r.brand,r.specs_json,r.target_value,r.image_url FROM payments p LEFT JOIN rewards r ON r.no=p.reward_no WHERE p.id=? LIMIT 1").bind(paymentMatch[1]).first();
    if (!result) return jsonResponse({ error: "Invoice tidak ditemukan." }, 404);
    return jsonResponse({ payment: { ...result, status_label: statusLabel(result.status) } });
  }
  if (path === "/api/admin/review" && method === "POST") {
    const body = await request.json();
    const id = String(body.id || "").slice(0, 80);
    const status = String(body.status || "");
    const note = String(body.note || "").trim().slice(0, 1000);
    if (!id || !["approved", "rejected"].includes(status)) return jsonResponse({ error: "Invoice atau status keputusan tidak valid." }, 400);
    if (status === "rejected" && !note) return jsonResponse({ error: "Alasan penolakan wajib diisi." }, 400);
    const result = await env.DB.prepare("UPDATE payments SET status=?,admin_note=?,reviewed_at=CURRENT_TIMESTAMP,reviewed_by=? WHERE id=? AND status='pending_review'").bind(status, note || null, ADMIN_ID, id).run();
    if (!result.meta?.changes) return jsonResponse({ error: "Pembayaran tidak ditemukan atau sudah ditinjau." }, 404);
    await env.DB.prepare("INSERT INTO admin_audit(payment_id,action,note,admin_id) VALUES(?,?,?,?)").bind(id, status, note || null, ADMIN_ID).run();
    return jsonResponse({ ok: true, status, status_label: statusLabel(status) });
  }
  if (path === "/api/admin/audit" && method === "GET") {
    const result = await env.DB.prepare("SELECT id,payment_id,action,note,admin_id,created_at FROM admin_audit ORDER BY created_at DESC,id DESC LIMIT 500").all();
    return jsonResponse({ items: result.results || [] });
  }
  if (path === "/api/admin/qris" && method === "GET") {
    const result = await env.DB.prepare("SELECT gift_no,admin_fee,file_key,status,uploaded_at FROM qris_assets ORDER BY gift_no").all();
    const items = result.results || [];
    const uploaded = items.filter(x => x.status === "uploaded").length;
    return jsonResponse({ items, uploaded, confirmation_enabled: true, payment_verification_enabled: true, qris_display_only: true });
  }
  const qrisMatch = path.match(/^\/api\/admin\/qris\/(\d{1,2})$/);
  if (qrisMatch && method === "POST") {
    const no = Number(qrisMatch[1]);
    if (no < 1 || no > 27) return jsonResponse({ error: "Nomor hadiah harus 1 sampai 27." }, 400);
    const form = await request.formData();
    const file = form.get("file");
    if (!file || typeof file.arrayBuffer !== "function") return jsonResponse({ error: "File gambar QRIS wajib dipilih." }, 400);
    if (file.size > 1536 * 1024) return jsonResponse({ error: "Ukuran gambar maksimum 1,5 MB." }, 413);
    const data = new Uint8Array(await file.arrayBuffer());
    if (!validImageType(file.type, data)) return jsonResponse({ error: "Format harus PNG, JPG, atau WebP yang valid." }, 400);
    const row = await env.DB.prepare("SELECT admin_fee FROM qris_assets WHERE gift_no=?").bind(no).first();
    if (!row) return jsonResponse({ error: "Pemetaan QRIS tidak ditemukan." }, 404);
    await env.DB.prepare("UPDATE qris_assets SET image_data=?,mime_type=?,status='uploaded',uploaded_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE gift_no=?").bind(data, file.type, no).run();
    return jsonResponse({ ok: true, gift_no: no, admin_fee: row.admin_fee, status: "uploaded" });
  }
  return jsonResponse({ error: "Endpoint admin tidak ditemukan." }, 404);
}

async function handle(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Allow": "GET, POST, PATCH, OPTIONS", "Cache-Control": "no-store" } });
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return jsonResponse({ error: "Cross-origin request tidak diizinkan." }, 403);
  if (url.pathname === "/" && request.method === "GET") return htmlResponse(USER_PAGE);
  if (url.pathname === "/admin" && request.method === "GET") {
    if (!await hasValidAccessJwt(request, env)) return jsonResponse({ error: "Halaman admin hanya tersedia melalui Cloudflare Access." }, 403);
    return htmlResponse(ADMIN_PAGE);
  }
  if (url.pathname === "/api/health" && request.method === "GET") {
    const [counts, qris] = await Promise.all([env.DB.prepare("SELECT COUNT(*) AS products FROM rewards").first(), env.DB.prepare("SELECT COUNT(*) AS qris_slots, COALESCE(SUM(CASE WHEN status='uploaded' THEN 1 ELSE 0 END),0) AS qris_uploaded FROM qris_assets").first()]);
    return jsonResponse({ ok: true, db: "connected", products: counts.products, qris_slots: qris.qris_slots, qris_uploaded: qris.qris_uploaded, payment_confirmation_enabled: true, manual_payment_verification: "admin", qris_display_only: true });
  }
  if (url.pathname.startsWith("/api/admin/")) return adminRoute(request, env, url);
  const qrisRoute = url.pathname.match(/^\/qris\/(\d{1,2})$/);
  if (qrisRoute && request.method === "GET") return serveQris(env, Number(qrisRoute[1]));
  if (url.pathname === "/api/rewards" && request.method === "GET") {
    const result = await env.DB.prepare("SELECT no,name,category,brand,target_value,admin_fee,image_url,specs_json,image_note,price_note,old_price,checked_price,checked_note,fit,package_info,availability,warranty,spec_url,price_url,extra_urls_json,status,price_delta,price_delta_pct,image_path,source_image_url,total_target_plus_admin FROM rewards ORDER BY no").all();
    return jsonResponse({ rewards: result.results || [] });
  }
  if (url.pathname === "/api/validate" && request.method === "POST") {
    const body = await request.json();
    const phone = normalizePhone(body.phone);
    if (phone.length < 10 || phone.length > 15) return jsonResponse({ error: "Nomor WhatsApp tidak valid." }, 400);
    const registered = await env.DB.prepare("SELECT phone FROM registered_whatsapp WHERE phone=? AND active=1 LIMIT 1").bind(phone).first();
    if (!registered) return jsonResponse({ error: "Nomor WhatsApp belum terdaftar atau sedang nonaktif." }, 403);
    const rawToken = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
    const tokenHash = await sha256Hex(rawToken);
    const expiresAt = Date.now() + SESSION_TTL_MS;
    await env.DB.prepare("INSERT INTO claim_sessions(token,phone,expires_at) VALUES(?,?,?)").bind(tokenHash, phone, expiresAt).run();
    const account = await env.DB.prepare("SELECT phone FROM member_accounts WHERE phone=? LIMIT 1").bind(phone).first();
    return jsonResponse({ ok: true, token: rawToken, phone, has_password: !!account, expires_in_seconds: SESSION_TTL_MS / 1000 });
  }
  if (url.pathname === "/api/auth/password" && request.method === "POST") {
    const body = await request.json();
    const session = await getSession(env, body.token);
    if (!session) return jsonResponse({ error: "Sesi tidak valid atau telah kedaluwarsa. Validasi WhatsApp kembali." }, 401);
    const password = String(body.password || "");
    if (password.length < 8 || password.length > 128) return jsonResponse({ error: "Password harus 8 sampai 128 karakter." }, 400);
    const account = await env.DB.prepare("SELECT password_salt,password_hash,iterations FROM member_accounts WHERE phone=? LIMIT 1").bind(session.phone).first();
    if (!account) {
      const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
      const hash = await pbkdf2(password, salt, PASSWORD_ITERATIONS);
      await env.DB.prepare("INSERT INTO member_accounts(phone,password_salt,password_hash,iterations) VALUES(?,?,?,?)").bind(session.phone, salt, hash, PASSWORD_ITERATIONS).run();
    } else {
      const candidate = await pbkdf2(password, account.password_salt, account.iterations);
      if (!constantTimeEqual(candidate, account.password_hash)) return jsonResponse({ error: "Password tidak cocok." }, 401);
    }
    await env.DB.prepare("UPDATE claim_sessions SET password_verified_at=? WHERE token=?").bind(Date.now(), session.token).run();
    return jsonResponse({ ok: true, password_verified: true });
  }
  if (url.pathname === "/api/payments/create" && request.method === "POST") {
    const body = await request.json();
    const session = await getSession(env, body.token, true);
    if (!session) return jsonResponse({ error: "Sesi belum diverifikasi dengan password atau telah kedaluwarsa." }, 401);
    const no = Number(body.reward_no);
    if (!Number.isInteger(no) || no < 1 || no > 27) return jsonResponse({ error: "Pilihan hadiah tidak valid." }, 400);
    const reward = await env.DB.prepare("SELECT no,name,admin_fee FROM rewards WHERE no=?").bind(no).first();
    if (!reward) return jsonResponse({ error: "Hadiah tidak ditemukan." }, 404);
    const id = "GD27-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    await env.DB.prepare("INSERT INTO payments(id,phone,fee,status,session_token,reward_no,invoice_at) VALUES(?,?,?,'unpaid',?,?,CURRENT_TIMESTAMP)").bind(id, session.phone, reward.admin_fee, session.token, no).run();
    return jsonResponse({ payment: { id, fee: reward.admin_fee, name: reward.name, reward_no: no, status: "unpaid" }, confirmation_enabled: true, qris_display_only: true });
  }
  if (url.pathname === "/api/payments/confirm" && request.method === "POST") {
    const body = await request.json();
    const session = await getSession(env, body.token, true);
    if (!session) return jsonResponse({ error: "Sesi belum diverifikasi dengan password atau telah kedaluwarsa." }, 401);
    const payment = await env.DB.prepare("SELECT id,status,reward_no FROM payments WHERE id=? AND session_token=? AND phone=? LIMIT 1").bind(String(body.payment_id || ""), session.token, session.phone).first();
    if (!payment || payment.status !== "unpaid") return jsonResponse({ error: "Invoice tidak ditemukan atau tidak lagi dapat dikonfirmasi." }, 404);
    await env.DB.prepare("UPDATE payments SET status='pending_review',submitted_at=CURRENT_TIMESTAMP WHERE id=? AND status='unpaid'").bind(payment.id).run();
    return jsonResponse({ ok: true, status: "pending_review", status_label: statusLabel("pending_review"), qris_display_only: true });
  }
  if (url.pathname === "/api/profile" && request.method === "POST") {
    const body = await request.json();
    const session = await getSession(env, body.token, true);
    if (!session) return jsonResponse({ error: "Sesi tidak valid atau telah kedaluwarsa. Validasi WhatsApp kembali." }, 401);
    const result = await env.DB.prepare("SELECT p.id,p.fee,p.status,p.invoice_at,p.created_at,p.submitted_at,p.reviewed_at,p.admin_note,p.reward_no,r.name AS reward_name FROM payments p LEFT JOIN rewards r ON r.no=p.reward_no WHERE p.phone=? ORDER BY p.created_at DESC LIMIT 20").bind(session.phone).all();
    return jsonResponse({ phone: session.phone, payments: (result.results || []).map(x => ({ ...x, status_label: statusLabel(x.status) })) });
  }
  return jsonResponse({ error: "Not found" }, 404);
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      console.error("GD27 request failed", error && error.message ? error.message : String(error));
      return jsonResponse({ error: "Terjadi kesalahan pada server. Silakan coba kembali." }, 500);
    }
  }
};
