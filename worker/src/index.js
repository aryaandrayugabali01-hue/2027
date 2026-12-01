const PASSWORD_ITERATIONS = 120000;
const SESSION_TTL_MS = 30 * 60 * 1000;

const USER_SCRIPT = "\n(function(){\nconst $=id=>document.getElementById(id);let token=\"\",phone=\"\",referenceId=\"\",products=[],productLoad=null,selected=null,payment=null,hasPassword=false,profileUnlocked=false,memberMode=\"purchase\",canSelectGift=false,validationAction=null;\nconst MEMBER_STATE_KEY=\"gd27_member_session_v1\";\nfunction saveMemberSession(){if(!token||!phone)return;try{sessionStorage.setItem(MEMBER_STATE_KEY,JSON.stringify({token,phone,referenceId}))}catch(_){}}\nfunction clearMemberSession(){try{sessionStorage.removeItem(MEMBER_STATE_KEY)}catch(_){}token=\"\";phone=\"\";referenceId=\"\";hasPassword=false;profileUnlocked=false;canSelectGift=false}\nasync function restoreMemberSession(){let saved=null;try{saved=JSON.parse(sessionStorage.getItem(MEMBER_STATE_KEY)||\"null\")}catch(_){}if(!saved||typeof saved!==\"object\"||!/^[a-f0-9]{64}$/i.test(String(saved.token||\"\")))return false;$(\"homePhone\").value=String(saved.phone||\"\");$(\"homeReference\").value=String(saved.referenceId||\"\");try{const current=await api(\"/api/session/restore\",{token:saved.token});token=saved.token;phone=current.phone;referenceId=String(saved.referenceId||\"\");hasPassword=!!current.has_password;profileUnlocked=!!current.password_verified;canSelectGift=!!current.can_select_gift;$(\"memberPhone\").value=phone;$(\"memberReference\").value=referenceId;$(\"checkedPhone\").textContent=phone;$(\"checkedReference\").textContent=referenceId;$(\"homeIdentityEntry\").classList.add(\"hidden\");const eligibility=$(\"giftEligibilityMsg\");eligibility.classList.remove(\"hidden\");eligibility.textContent=canSelectGift?\"Sesi peserta dipulihkan. Anda dapat memilih hadiah.\":\"Data peserta dipulihkan. Pemilihan hadiah dikunci karena transaksi sebelumnya sedang menunggu verifikasi admin atau telah disetujui.\";renderMemberSummary();return true}catch(e){const cachedPhone=String(saved.phone||\"\"),cachedReference=String(saved.referenceId||\"\");token=\"\";phone=\"\";referenceId=\"\";hasPassword=false;profileUnlocked=false;canSelectGift=false;$(\"homeIdentityEntry\").classList.remove(\"hidden\");$(\"homePhone\").value=cachedPhone;$(\"homeReference\").value=cachedReference;if(e.status===401){clearMemberSession()}else{$(\"homeMsg\").textContent=\"Status verifikasi belum dapat dipulihkan. Coba muat ulang saat koneksi tersedia.\"}return false}}\nconst money=n=>\"Rp \"+Number(n||0).toLocaleString(\"id-ID\");\nconst esc=value=>String(value==null?\"\":value).replace(/[&<>\"']/g,c=>({\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\"':\"&quot;\",\"'\":\"&#39;\"}[c]));\nasync function api(path,body){const options={method:body?\"POST\":\"GET\",headers:{}};if(body){options.headers[\"Content-Type\"]=\"application/json\";options.body=JSON.stringify(body)}const response=await fetch(path,options);let data={};try{data=await response.json()}catch(e){const error=new Error(\"Respons server tidak valid\");error.status=response.status;throw error}if(!response.ok){const error=new Error(data.error||\"Permintaan gagal\");error.status=response.status;throw error}return data}\nfunction show(name){[\"home\",\"gifts\",\"invoice\",\"profile\"].forEach(id=>$(id).classList.toggle(\"hidden\",id!==name));document.querySelectorAll(\"[data-tab]\").forEach(b=>b.classList.toggle(\"active\",b.dataset.tab===name));renderMemberSummary();if(name===\"gifts\"&&!products.length)loadProducts().catch(()=>{});if(name===\"profile\"){if(!token||!profileUnlocked){openMemberModal(\"profile\");return}loadProfile()}}\nfunction renderMemberSummary(){const data=phone?'<div>Nomor WhatsApp: <b>'+esc(phone)+'</b></div><div>ID Referensi: <b>'+esc(referenceId||\"-\")+'</b></div><div>Status: <b>Data peserta terverifikasi</b></div>':\"\";const home=$(\"homeIdentitySummary\"),gift=$(\"giftMemberSummary\"),profile=$(\"profileMemberSummary\");if(home){home.innerHTML=data;home.classList.toggle(\"hidden\",!phone)}if(gift){gift.innerHTML=data;gift.classList.toggle(\"hidden\",!phone)}if(profile){profile.innerHTML=data;profile.classList.toggle(\"hidden\",!phone)}}function showValidationModal(title,message,success,action){validationAction=typeof action===\"function\"?action:null;$(\"validationTitle\").textContent=title;$(\"validationText\").textContent=message;$(\"validationMark\").textContent=success?\"✓\":\"!\";$(\"validationMark\").classList.toggle(\"is-success\",!!success);$(\"validationAction\").textContent=success?\"Lanjut ke Katalog Hadiah\":\"Mengerti\";$(\"validationModal\").classList.add(\"open\")}function imgFallback(img){img.onerror=function(){img.onerror=null;img.src=\"data:image/svg+xml;charset=UTF-8,\"+encodeURIComponent('<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"500\" height=\"320\"><rect width=\"100%\" height=\"100%\" fill=\"#eee9dc\"/><text x=\"50%\" y=\"50%\" text-anchor=\"middle\" font-family=\"Arial\" font-size=\"22\" fill=\"#62583c\">GAMBAR PRODUK</text></svg>')}}\nfunction loadProducts(){if(productLoad)return productLoad;productLoad=api(\"/api/rewards\").then(result=>{products=result.rewards||[];const cats=[...new Set(products.map(x=>x.category).filter(Boolean))].sort();$(\"category\").innerHTML='<option value=\"\">Semua kategori</option>'+cats.map(c=>'<option value=\"'+esc(c)+'\">'+esc(c)+'</option>').join(\"\");renderProducts();return products}).catch(e=>{$(\"productGrid\").textContent=\"Pilihan hadiah belum dapat dimuat. \"+e.message;productLoad=null;throw e});return productLoad}\nfunction renderProducts(){renderMemberSummary();const search=$(\"search\").value.toLowerCase().trim(),category=$(\"category\").value;const list=products.filter(x=>(!category||x.category===category)&&(!search||(x.name+\" \"+x.brand+\" \"+x.category).toLowerCase().includes(search)));const grid=$(\"productGrid\");grid.innerHTML=\"\";list.forEach(x=>{const card=document.createElement(\"article\");card.className=\"product\";const img=document.createElement(\"img\");img.src=x.image_url||\"\";img.alt=x.name;img.loading=\"lazy\";imgFallback(img);const brand=document.createElement(\"div\");brand.className=\"tag\";brand.textContent=x.brand||\"Produk\";const name=document.createElement(\"div\");name.className=\"name\";name.textContent=x.name;const cat=document.createElement(\"div\");cat.className=\"muted\";cat.textContent=x.category||\"\";const target=document.createElement(\"div\");target.className=\"price\";target.textContent=\"Nilai hadiah: \"+money(x.target_value);card.append(img,brand,name,cat,target);card.addEventListener(\"click\",()=>openDetail(x.no));grid.append(card)});if(!list.length)grid.textContent=\"Tidak ada produk yang sesuai.\"}\nfunction detailRow(label,value){if(!value)return null;const row=document.createElement(\"div\");row.className=\"detail-row\";const b=document.createElement(\"b\");b.textContent=label;const span=document.createElement(\"span\");span.textContent=value;row.append(b,span);return row}\nfunction openDetail(no){selected=products.find(x=>x.no===no);if(!selected)return;$(\"productGrid\").classList.add(\"hidden\");$(\"detail\").classList.remove(\"hidden\");$(\"detail\").innerHTML=\"\";const back=document.createElement(\"button\");back.className=\"btn ghost full\";back.textContent=\"← Kembali ke daftar hadiah\";back.onclick=()=>{$(\"detail\").classList.add(\"hidden\");$(\"productGrid\").classList.remove(\"hidden\")};const img=document.createElement(\"img\");img.className=\"detail-image\";img.src=selected.image_url||\"\";img.alt=selected.name;imgFallback(img);const title=document.createElement(\"h2\");title.textContent=selected.name;const category=document.createElement(\"p\");category.className=\"muted\";category.textContent=(selected.category||\"\")+\" · \"+(selected.brand||\"\");const value=document.createElement(\"div\");value.className=\"panel\";value.innerHTML='<small class=\"muted\">NILAI HADIAH</small><div class=\"invoice-total\">'+money(selected.target_value)+'</div>';const specs=document.createElement(\"ul\");specs.className=\"spec-list\";let arr=[];try{arr=Array.isArray(selected.specs)?selected.specs:JSON.parse(selected.specs_json||\"[]\")}catch(e){arr=[]}arr.forEach(x=>{const li=document.createElement(\"li\");li.textContent=x;specs.append(li)});const choose=document.createElement(\"button\");choose.className=\"btn full\";choose.textContent=!token?\"Verifikasi WhatsApp di Home untuk memilih\":!canSelectGift?\"Pemilihan Ditutup · Transaksi Tercatat\":\"Klaim Aset Ini\";choose.disabled=!token||!canSelectGift;choose.onclick=()=>{if(!token){show(\"home\");$(\"homeMsg\").textContent=\"Periksa nomor WhatsApp di Home sebelum memilih hadiah.\";return}if(!canSelectGift)return;if(profileUnlocked)createInvoice().catch(e=>alert(e.message));else openMemberModal(\"purchase\")};$(\"detail\").append(...[back,img,title,category,value,specs,detailRow(\"Cocok untuk\",selected.fit),detailRow(\"Isi paket\",selected.package_info),detailRow(\"Garansi\",selected.warranty),choose].filter(Boolean))}\nfunction configurePasswordStep(){$(\"identityEntry\").classList.add(\"hidden\");$(\"identityResult\").classList.remove(\"hidden\");$(\"passwordSection\").classList.remove(\"hidden\");$(\"checkedPhone\").textContent=phone;$(\"checkedReference\").textContent=referenceId||\"-\";$(\"repeatPasswordWrap\").classList.toggle(\"hidden\",hasPassword);$(\"memberPassword\").autocomplete=hasPassword?\"current-password\":\"new-password\";$(\"passwordInstruction\").textContent=hasPassword?\"Nomor WhatsApp terdaftar. Masukkan password akun Anda untuk melanjutkan.\":\"Nomor WhatsApp terdaftar. Buat password dan ulangi password untuk membuat akun.\"; $(\"memberTitle\").textContent=hasPassword?\"Login Akun\":\"Buat Akun\";$(\"memberContinue\").textContent=hasPassword?\"Login & Lanjutkan\":\"Buat Akun & Lanjutkan\"}function openMemberModal(mode){\nmemberMode=mode;\n$(\"memberModal\").classList.add(\"open\");\n$(\"memberMsg\").textContent=\"\";\n$(\"loginMsg\").textContent=\"\";\n$(\"memberPassword\").value=\"\";\n$(\"memberPassword2\").value=\"\";\n$(\"loginPassword\").value=\"\";\nconst loginMode=mode===\"login\"||mode===\"profile\";\n$(\"loginEntry\").classList.toggle(\"hidden\",!loginMode);\n$(\"identityEntry\").classList.toggle(\"hidden\",loginMode);\n$(\"identityResult\").classList.add(\"hidden\");\n$(\"passwordSection\").classList.add(\"hidden\");\nif(loginMode){\n$(\"memberTitle\").textContent=\"Login Akun\";\n$(\"memberIntro\").textContent=\"Masukkan nomor WhatsApp dan password akun Anda.\";\n$(\"loginPhone\").value=phone||$(\"homePhone\").value.trim();\nreturn;\n}\nif(token&&phone){\nconfigurePasswordStep();\n$(\"memberIntro\").textContent=\"Nomor WhatsApp sudah diperiksa. Lanjutkan dengan password akun Anda.\";\n}else{\n$(\"identityEntry\").classList.remove(\"hidden\");\nif(mode===\"purchase\"){\n$(\"memberTitle\").textContent=\"Sebelum melanjutkan\";\n$(\"memberIntro\").textContent=\"Periksa nomor WhatsApp peserta dan ID Referensi untuk melanjutkan.\";\n}\nconst homePhone=$(\"homePhone\").value.trim(),homeRef=$(\"homeReference\").value.trim();\n$(\"memberPhone\").value=phone||homePhone;\n$(\"memberReference\").value=referenceId||homeRef;\n}\n}\nasync function submitLogin(){\nconst phoneInput=$(\"loginPhone\").value.trim(),password=$(\"loginPassword\").value;\nif(!phoneInput){$(\"loginMsg\").textContent=\"Masukkan nomor WhatsApp.\";return}\nif(password.length<8||password.length>128){$(\"loginMsg\").textContent=\"Password harus 8–128 karakter.\";return}\nconst mode=memberMode,btn=$(\"loginSubmit\");\nbtn.disabled=true;btn.textContent=\"Memverifikasi login…\";$(\"loginMsg\").textContent=\"\";\ntry{\nconst result=await api(\"/api/auth/login\",{phone:phoneInput,password});\ntoken=result.token;phone=result.phone;referenceId=\"\";\nhasPassword=true;profileUnlocked=true;canSelectGift=!!result.can_select_gift;\nsaveMemberSession();$(\"homePhone\").value=phone;\n$(\"memberModal\").classList.remove(\"open\");renderMemberSummary();\nif(mode===\"profile\"){show(\"profile\")}\nelse{const profile=await loadProfile();const latest=profile&&profile.payments&&profile.payments[0];if(latest)openInvoiceFromHistory(latest);else show(\"profile\")}\n}catch(e){$(\"loginMsg\").textContent=e.message||\"Login gagal. Periksa nomor WhatsApp dan password.\"}\nfinally{btn.disabled=false;btn.textContent=\"Login\"}\n}\nasync function checkIdentity(){const phoneInput=$(\"memberPhone\").value.trim(),refInput=$(\"memberReference\").value.trim();if(!phoneInput){showValidationModal(\"Nomor WhatsApp Belum Diisi\",\"Masukkan nomor WhatsApp peserta terlebih dahulu.\",false);return}if(refInput.length<2){showValidationModal(\"ID Referensi Belum Diisi\",\"Masukkan ID Referensi minimal 2 karakter.\",false);return}const btn=$(\"checkIdentity\");btn.disabled=true;btn.textContent=\"Memeriksa data…\";$(\"memberMsg\").textContent=\"\";try{const result=await api(\"/api/validate\",{phone:phoneInput});token=result.token;phone=result.phone;referenceId=refInput;hasPassword=!!result.has_password;canSelectGift=!!result.can_select_gift;profileUnlocked=false;saveMemberSession();$(\"homePhone\").value=phone;$(\"homeReference\").value=referenceId;$(\"checkedPhone\").textContent=phone;$(\"checkedReference\").textContent=referenceId;renderMemberSummary();configurePasswordStep();$(\"memberIntro\").textContent=\"Nomor WhatsApp terverifikasi pada daftar peserta aktif.\";if(!canSelectGift)$(\"memberMsg\").textContent=\"Pemilihan hadiah dikunci karena transaksi sebelumnya sedang menunggu verifikasi atau telah disetujui.\"}catch(e){const notFound=/belum terdaftar|tidak ditemukan|tidak valid/i.test(e.message);showValidationModal(notFound?\"Data Peserta Tidak Ditemukan\":\"Pemeriksaan Data Gagal\",notFound?\"Nomor WhatsApp ini belum terdaftar sebagai peserta aktif. Silakan hubungi Admin untuk pendaftaran.\":e.message,false)}finally{btn.disabled=false;btn.textContent=\"Periksa Data Saya\"}}\nasync function checkHome(){const phoneInput=$(\"homePhone\").value.trim(),refInput=$(\"homeReference\").value.trim(),btn=$(\"browseGifts\");$(\"homeMsg\").textContent=\"\";if(!phoneInput){showValidationModal(\"Nomor WhatsApp Belum Diisi\",\"Masukkan nomor WhatsApp yang sudah didaftarkan oleh Admin untuk memeriksa data peserta.\",false);return}if(refInput.length<2){showValidationModal(\"ID Referensi Belum Diisi\",\"Masukkan ID Referensi minimal 2 karakter agar data dapat ditampilkan di halaman anggota.\",false);return}btn.disabled=true;btn.textContent=\"Memverifikasi nomor WhatsApp…\";try{const result=await api(\"/api/validate\",{phone:phoneInput});token=result.token;phone=result.phone;referenceId=refInput;hasPassword=!!result.has_password;canSelectGift=!!result.can_select_gift;profileUnlocked=false;saveMemberSession();$(\"memberPhone\").value=phone;$(\"memberReference\").value=referenceId;$(\"checkedPhone\").textContent=phone;$(\"checkedReference\").textContent=referenceId;$(\"homeIdentityEntry\").classList.add(\"hidden\");renderMemberSummary();const eligibility=$(\"giftEligibilityMsg\");eligibility.classList.remove(\"hidden\");eligibility.textContent=canSelectGift?\"Nomor WhatsApp terverifikasi. Tombol pilih hadiah sudah aktif.\":\"Nomor WhatsApp terverifikasi, tetapi pemilihan hadiah dikunci karena transaksi sebelumnya sedang menunggu verifikasi admin atau telah disetujui.\";const successMessage=\"Nomor WhatsApp Anda berhasil diverifikasi pada daftar peserta aktif. \"+(canSelectGift?\"Anda dapat melanjutkan untuk memilih salah satu dari 27 pilihan hadiah.\":\"Data peserta valid, tetapi pemilihan hadiah sedang dikunci karena transaksi sebelumnya menunggu verifikasi admin atau telah disetujui.\");showValidationModal(\"Data Peserta Terverifikasi\",successMessage,true,()=>{show(\"gifts\");if(selected)openDetail(selected.no)})}catch(e){const notFound=/belum terdaftar|tidak ditemukan|tidak valid/i.test(e.message);showValidationModal(notFound?\"Data Peserta Tidak Ditemukan\":\"Pemeriksaan Data Gagal\",notFound?\"Nomor WhatsApp ini belum terdaftar sebagai peserta aktif. Silakan hubungi Admin untuk pendaftaran.\":e.message||\"Data belum dapat diperiksa. Periksa koneksi lalu coba kembali.\",false)}finally{btn.disabled=false;btn.textContent=\"Cek Hadiah Saya\"}}async function submitMember(){const pass=$(\"memberPassword\").value;if(pass.length<8||pass.length>128){$(\"memberMsg\").textContent=\"Password harus 8–128 karakter.\";return}if(!hasPassword&&pass!==$(\"memberPassword2\").value){$(\"memberMsg\").textContent=\"Ulangi password harus sama.\";return}const mode=memberMode,btn=$(\"memberContinue\");btn.disabled=true;btn.textContent=\"Memproses akun…\";try{await api(\"/api/auth/password\",{token,password:pass});profileUnlocked=true;hasPassword=true;saveMemberSession();$(\"memberModal\").classList.remove(\"open\");if(mode===\"purchase\"&&selected&&canSelectGift){await createInvoice()}else if(mode===\"purchase\"){await loadProfile();$(\"profileInfo\").textContent=\"Pemilihan hadiah sedang dikunci karena transaksi sebelumnya menunggu verifikasi atau sudah disetujui. Lihat invoice untuk statusnya.\";show(\"profile\")}else if(mode===\"profile\"){show(\"profile\")}else{const profile=await loadProfile();const latest=profile&&profile.payments&&profile.payments[0];if(latest)openInvoiceFromHistory(latest);else show(\"profile\")}}catch(e){if($(\"memberModal\").classList.contains(\"open\"))$(\"memberMsg\").textContent=e.message;else alert(e.message)}finally{btn.disabled=false;btn.textContent=\"Login & Lanjutkan\"}}\nfunction formatJakarta(value){let d=value?new Date(String(value).replace(\" \",\"T\")+\"Z\"):new Date();if(Number.isNaN(d.getTime()))d=new Date();return new Intl.DateTimeFormat(\"id-ID\",{dateStyle:\"medium\",timeStyle:\"short\",timeZone:\"Asia/Jakarta\"}).format(d)+\" WIB\"}\nasync function createInvoice(){const result=await api(\"/api/payments/create\",{token,reward_no:selected.no});payment=result.payment;if(result.reused)alert(\"Invoice belum dibayar sebelumnya dibuka kembali untuk dilanjutkan.\");renderInvoice(payment);show(\"invoice\")}\nfunction renderInvoice(p){const reward=selected||{},name=p.name||p.reward_name||reward.name||\"Hadiah\",image=p.image_url||reward.image_url||\"\",specs=p.specs||reward.specs||[];const qrisNo=Number(p.reward_no||reward.no||0);const statusText=p.status===\"pending_review\"?\"PENDING VERIFICATION\":p.status===\"approved\"?\"ACTIVATION APPROVED\":p.status===\"rejected\"?\"PAYMENT REJECTED\":\"PENDING ACTIVATION\";const specsText=Array.isArray(specs)?specs.join(\" · \"):String(specs||\"\");const html='<div class=\"invoice-paper\"><div class=\"invoice-brand\"><strong>✦ GLOBAL DISTRIBUTION 2027</strong><span>CENTRAL DISTRIBUTION HUB</span></div><div class=\"invoice-title\">SURAT JALAN DISTRIBUSI HADIAH</div><div class=\"invoice-sub\">SHIPPING ORDER · DOKUMEN DISTRIBUSI</div><div class=\"invoice-meta\"><div><b>INVOICE NUMBER</b><span class=\"invoice-code\">'+esc(p.id)+'</span></div><div><b>INVOICE DATE</b>'+esc(formatJakarta(p.invoice_at||p.created_at))+'</div><div><b>MEMBER WHATSAPP</b>'+esc(p.phone||phone)+'</div><div><b>REFERENCE ID</b>'+esc(referenceId||\"-\")+'</div><div><b>DISPATCH METHOD</b>Distribusi hadiah</div><div><b>TRACKING REF.</b>Diterbitkan setelah aktivasi</div></div><div class=\"invoice-status\">◆ ASSET STATUS: <strong>'+esc(statusText)+'</strong></div><div class=\"invoice-section\"><div class=\"invoice-section-title\">🎁 &nbsp; REWARD DETAILS</div><div class=\"invoice-reward\"><img src=\"'+esc(image)+'\" alt=\"'+esc(name)+'\" onerror=\"this.style.visibility=\\'hidden\\'\"><div><h3>'+esc(name)+'</h3><p>'+esc((p.category||reward.category||\"\")+\" · \"+(p.brand||reward.brand||\"\"))+'</p><p>'+esc(specsText)+'</p><p><b>Qty &nbsp; 1 Unit</b></p></div></div></div><div class=\"invoice-section\"><div class=\"invoice-section-title\">▤ &nbsp; BIAYA ADMIN AKTIVASI</div><div class=\"invoice-fee\"><div><b>BIAYA ADMIN AKTIVASI</b><br><span>Satu-satunya biaya yang harus dibayar untuk aktivasi hadiah.</span></div><strong>'+money(p.fee)+'</strong></div></div><div class=\"invoice-total-row\"><span>BIAYA ADMIN AKTIVASI · TOTAL PEMBAYARAN</span><strong>'+money(p.fee)+'</strong></div><p class=\"invoice-note\">Tidak ada biaya pembayaran lainnya. Nominal yang harus dibayar hanya biaya admin di atas.</p><div class=\"invoice-section\"><div class=\"invoice-section-title\">QRIS · ILUSTRASI SAJA</div><div style=\"padding:14px;text-align:center\"><img src=\"/qris/'+esc(qrisNo)+'\" alt=\"ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN\" loading=\"lazy\" style=\"display:block;width:100%;max-width:260px;height:auto;margin:0 auto;background:#fff;border-radius:10px\"><p style=\"color:#a71f1b;font-size:11px;font-weight:900;margin:10px 0 0\">ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN</p></div></div><div class=\"invoice-note\">Setelah pembayaran dikonfirmasi, admin akan memeriksa transaksi. Proses distribusi hadiah dilanjutkan setelah pembayaran disetujui.</div></div>';$(\"invoiceContainer\").innerHTML=html;$(\"confirmPayment\").disabled=p.status!==\"unpaid\";$(\"confirmPayment\").textContent=p.status===\"pending_review\"?\"MENUNGGU VERIFIKASI\":p.status===\"approved\"?\"AKTIVASI DISETUJUI\":p.status===\"rejected\"?\"PEMBAYARAN DITOLAK\":\"ACTIVATE NOW\"}\nasync function confirmPayment(){if(!payment||!token)return;const btn=$(\"confirmPayment\");btn.disabled=true;btn.textContent=\"Mengirim konfirmasi…\";try{const result=await api(\"/api/payments/confirm\",{token,payment_id:payment.id});payment.status=result.status;canSelectGift=false;renderInvoice(payment);alert(\"Konfirmasi diterima. Admin akan memeriksa pembayaran.\");show(\"profile\")}catch(e){alert(e.message);btn.disabled=false;btn.textContent=\"ACTIVATE NOW\"}}\nfunction openInvoiceFromHistory(p){const specs=Array.isArray(p.specs)?p.specs:[];payment={id:p.id,phone:p.phone||phone,fee:p.fee,status:p.status,reward_no:p.reward_no,invoice_at:p.invoice_at,created_at:p.created_at,name:p.reward_name||\"Hadiah\",category:p.category||\"\",brand:p.brand||\"\",image_url:p.image_url||\"\",specs};selected=products.find(x=>Number(x.no)===Number(p.reward_no))||null;renderInvoice(payment);show(\"invoice\")}function profileStatusLabel(status){return ({unpaid:\"Menunggu Pembayaran\",pending_review:\"Sedang Menunggu Verifikasi Admin\",approved:\"Pembayaran Disetujui\",rejected:\"Pembayaran Ditolak · Periksa Catatan Admin\"})[status]||\"Status belum diketahui\"}\nasync function loadProfile(){if(!token){$(\"profileInfo\").textContent=\"Login untuk melihat status invoice dan distribusi hadiah.\";return null}renderMemberSummary();try{const data=await api(\"/api/profile\",{token});const box=$(\"profileInfo\");box.innerHTML=\"\";const payments=data.payments||[];if(!payments.length){const p=document.createElement(\"p\");p.className=\"muted\";p.textContent=\"Belum ada invoice. Anda dapat memilih hadiah setelah nomor WhatsApp diverifikasi.\";box.append(p)}payments.forEach(p=>{const item=document.createElement(\"div\");item.className=\"list-item\";const h=document.createElement(\"b\");h.textContent=p.reward_name||\"Invoice\";const status=document.createElement(\"span\");status.className=\"status\";status.textContent=profileStatusLabel(p.status);status.classList.toggle(\"status-pending\",p.status===\"pending_review\");const amount=document.createElement(\"p\");amount.className=\"gold\";amount.textContent=\"Biaya admin (satu-satunya pembayaran): \"+money(p.fee);const meta=document.createElement(\"p\");meta.className=\"muted\";meta.textContent=\"Invoice \"+p.id+\" · \"+formatJakarta(p.invoice_at||p.created_at);item.append(h,status,amount,meta);if(p.admin_note){const note=document.createElement(\"p\");note.className=\"muted\";note.textContent=\"Catatan admin: \"+p.admin_note;item.append(note)}const view=document.createElement(\"button\");view.className=\"btn secondary full\";view.textContent=\"Lihat Invoice\";view.onclick=()=>openInvoiceFromHistory(p);item.append(view);box.append(item)});return data}catch(e){$(\"profileInfo\").textContent=e.message;return null}}\n$(\"browseGifts\").onclick=checkHome;$(\"validationAction\").onclick=()=>{const action=validationAction;validationAction=null;$(\"validationModal\").classList.remove(\"open\");if(action)action()};$(\"openLogin\").onclick=()=>openMemberModal(\"login\");$(\"profileLogin\").onclick=()=>openMemberModal(\"profile\");$(\"checkIdentity\").onclick=checkIdentity;$(\"loginSubmit\").onclick=submitLogin;$(\"memberContinue\").onclick=submitMember;$(\"closeMemberModal\").onclick=()=>$(\"memberModal\").classList.remove(\"open\");$(\"confirmPayment\").onclick=confirmPayment;$(\"backToGifts\").onclick=()=>show(\"gifts\");$(\"search\").oninput=renderProducts;$(\"category\").onchange=renderProducts;document.querySelectorAll(\"[data-tab]\").forEach(b=>b.onclick=()=>show(b.dataset.tab));\nfunction dismissBootScreen(){const screen=$(\"bootScreen\");if(!screen)return;screen.classList.add(\"fade-out\");window.setTimeout(()=>screen.remove(),220)}function startApp(){const status=$(\"bootStatus\");requestAnimationFrame(dismissBootScreen);restoreMemberSession().catch(()=>{});api(\"/api/health\").then(()=>{if(status)status.textContent=\"Aplikasi siap digunakan\"}).catch(()=>{if(status)status.textContent=\"Aplikasi dibuka dengan koneksi terbatas\"});loadProducts().catch(()=>{})}startApp();\n})();\n";
const USER_PAGE = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#080a0a"><title>Global Distribution 2027</title>
<style>
:root{color-scheme:dark;--bg:#080a0a;--panel:#121615;--line:#4b412b;--gold:#d9b96e;--gold2:#f5dfa0;--white:#f5f3ed;--muted:#a9aaa4}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 50% -10%,#282316 0%,#101311 38%,var(--bg) 72%);color:var(--white);font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;min-height:100vh;padding-bottom:96px}.shell{width:min(100%,780px);margin:auto;padding:16px 14px 28px}.hero{text-align:center;padding:22px 8px 18px;position:relative;overflow:hidden}.eyebrow{font-size:11px;letter-spacing:.22em;color:var(--gold2);font-weight:700}.hero h1{font-size:clamp(30px,8vw,44px);line-height:1.02;letter-spacing:.06em;margin:9px 0;color:#fff}.hero h1 span{color:var(--gold2)}.hero p{font-size:12px;color:var(--muted);letter-spacing:.14em;margin:10px 0 0}.fire{position:absolute;width:5px;height:5px;border-radius:50%;background:var(--gold2);box-shadow:0 0 13px 4px #b98d43;animation:rise 3.4s infinite ease-out;opacity:0}.fire:nth-child(1){left:14%;bottom:3px;animation-delay:.2s}.fire:nth-child(2){left:80%;bottom:0;animation-delay:1.1s}.fire:nth-child(3){left:52%;bottom:0;animation-delay:2s}@keyframes rise{0%{transform:translateY(24px) scale(.2);opacity:0}25%{opacity:1}100%{transform:translateY(-95px) scale(1.8);opacity:0}}
.panel{background:linear-gradient(145deg,rgba(26,30,27,.97),rgba(13,16,15,.98));border:1px solid var(--line);border-radius:20px;padding:18px;margin:12px 0;box-shadow:0 12px 34px #0005}.hidden{display:none!important}h2{font-size:20px;margin:0 0 8px}h3{font-size:17px;margin:0 0 7px}.muted{color:var(--muted);font-size:12px}.gold{color:var(--gold2)}.btn{border:0;border-radius:12px;padding:13px 16px;background:linear-gradient(110deg,#a77d38,#f0d895);color:#18130a;font-weight:800;font-size:14px;cursor:pointer;min-height:46px}.btn:disabled{opacity:.45;cursor:not-allowed}.btn.secondary{background:#242923;color:#f1dfaa;border:1px solid #65583b}.btn.ghost{background:transparent;color:#ead79f;border:1px solid #65583b}.full{width:100%;margin-top:12px}.message{margin-top:10px;color:var(--gold2);font-size:13px;min-height:18px}.toolbar{display:flex;gap:8px;margin:14px 0}.toolbar>*{min-width:0}.toolbar .input{flex:1}.input{width:100%;background:#090c0b;border:1px solid #5f543c;border-radius:12px;padding:13px;color:#fff;font-size:16px;outline:none}.input:focus{border-color:var(--gold)}.select{background:#090c0b;color:white;border:1px solid #5f543c;border-radius:11px;padding:11px;max-width:46%}.product-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.product{border:1px solid #3a382f;border-radius:15px;background:#0d1110;padding:9px;min-width:0;cursor:pointer;transition:.18s}.product:active{transform:scale(.985)}.product img{width:100%;height:116px;object-fit:contain;background:#f4f1e8;border-radius:10px}.product .name{font-size:13px;font-weight:700;line-height:1.35;margin:8px 0 5px;min-height:35px}.product .price{font-size:11px;color:var(--muted)}.tag{display:inline-block;font-size:10px;padding:3px 7px;border:1px solid #6b5a37;border-radius:999px;color:#e8d59b;margin-top:5px}.detail-image{width:100%;height:210px;object-fit:contain;background:#f4f1e8;border-radius:14px;margin:12px 0}.detail-row{border-top:1px solid #ffffff13;padding:9px 0}.detail-row b{display:block;font-size:12px;color:#ead79f;margin-bottom:3px}.detail-row span{color:#d5d4cc;font-size:13px}.spec-list{padding-left:18px;margin:8px 0}.spec-list li{margin:6px 0;color:#d9d8d1;font-size:13px}.invoice-total{font-size:31px;font-weight:850;color:var(--gold2);margin:8px 0}
.modal{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:#000c;padding:16px;z-index:30;overflow:auto}.modal.open{display:flex}.modal-card{width:min(100%,460px);max-height:94vh;overflow:auto;border:1px solid var(--gold);border-radius:20px;background:#111513;padding:20px;box-shadow:0 22px 70px #000}.member-summary{background:#0b0e0d;border:1px solid #51452e;border-radius:12px;padding:12px;margin:12px 0}.member-summary div{padding:4px 0;font-size:13px}.member-summary b{color:var(--gold2)}.verification-mark{width:54px;height:54px;margin:0 auto 14px;border:1px solid #987b46;border-radius:50%;display:grid;place-items:center;color:#f0c879;font-size:30px;font-weight:800}.verification-mark.is-success{background:#25271b;color:#f4dc9a;box-shadow:0 0 28px #c6a04b22}#validationModal{z-index:50}
.boot-screen{position:fixed;inset:0;z-index:100;background:radial-gradient(ellipse at 50% 35%,#2c2515,#080a0a 68%);display:flex;align-items:center;justify-content:center;text-align:center;padding:28px;transition:opacity .18s ease,visibility .18s ease;animation:bootFailSafe .18s ease 1.5s forwards}.boot-screen.fade-out{opacity:0;visibility:hidden;pointer-events:none}.boot-inner{width:min(100%,360px)}.boot-mark{width:74px;height:74px;margin:0 auto 18px;border:1px solid #9b7b42;border-radius:22px;display:grid;place-items:center;color:#f5dfa0;font-size:30px;box-shadow:0 0 32px #c39b4a33;animation:bootPulse 1.5s infinite}.boot-spinner{width:28px;height:28px;border:3px solid #594a2d;border-top-color:#f5dfa0;border-radius:50%;margin:22px auto 12px;animation:bootSpin .8s linear infinite}.boot-status{color:#c9b987;font-size:12px;letter-spacing:.08em}@keyframes bootSpin{to{transform:rotate(360deg)}}@keyframes bootPulse{50%{transform:scale(1.06);box-shadow:0 0 45px #c39b4a66}}
.invoice-paper{background:#f4f1e9;color:#171717;border:5px double #b8964d;border-radius:18px;padding:14px;box-shadow:0 12px 34px #0008}.invoice-brand{text-align:center;background:linear-gradient(120deg,#080a0a,#302515,#080a0a);color:#f1d48d;border-radius:10px;padding:14px 8px;margin-bottom:12px}.invoice-brand strong{display:block;font-size:18px;letter-spacing:.11em}.invoice-brand span{font-size:9px;letter-spacing:.35em}.invoice-title{text-align:center;color:#7c5b20;font-family:Georgia,serif;font-weight:800;font-size:20px;letter-spacing:.05em;margin:10px 0 2px}.invoice-sub{text-align:center;color:#333;font-size:10px;letter-spacing:.23em;margin-bottom:12px}.invoice-meta{display:grid;grid-template-columns:1fr 1fr;gap:8px;border-top:1px solid #b9ad92;border-bottom:1px solid #b9ad92;padding:10px 0;margin:8px 0;color:#252525;font-size:11px}.invoice-meta b{display:block;font-size:10px;color:#866526;margin-bottom:3px}.invoice-code{font-family:monospace;font-size:10px;overflow-wrap:anywhere}.invoice-status{background:#f7e4e1;border:1px solid #cc5550;color:#a71f1b;border-radius:9px;text-align:center;padding:11px;margin:12px 0;font-weight:900}.invoice-status strong{font-size:16px}.invoice-section{margin:12px 0;border:1px solid #d1c7b5;border-radius:12px;overflow:hidden}.invoice-section-title{background:linear-gradient(90deg,#171717,#56421d);color:#f3d990;padding:8px 11px;font-weight:900;font-size:12px}.invoice-reward{display:grid;grid-template-columns:100px 1fr;gap:12px;align-items:center;padding:12px;color:#171717}.invoice-reward img{width:100px;height:100px;object-fit:contain;background:#eae5db;border-radius:8px}.invoice-reward h3{font-size:15px;margin:0 0 5px;color:#171717}.invoice-reward p{font-size:11px;margin:3px 0;color:#454545}.invoice-value{font-size:16px;color:#9d741d;font-weight:900}.invoice-fee{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:12px;color:#222;font-size:12px}.invoice-fee strong{font-size:18px;color:#a71f1b}.invoice-total-row{display:flex;justify-content:space-between;gap:8px;background:linear-gradient(100deg,#f2dcaa,#fff0c9);border:1px solid #c5a35c;border-radius:10px;padding:12px;font-weight:900;color:#181818}.invoice-total-row strong{font-size:20px;color:#a71f1b}.invoice-note{border:1px solid #c1b8a8;border-radius:9px;padding:10px;color:#333;font-size:10px;margin:12px 5px}.invoice-actions{padding:4px}.invoice-actions .btn{width:100%;background:linear-gradient(100deg,#9e6914,#f9d56f,#b77e1d);border:2px solid #ffe49a;color:#171006;font-size:16px;letter-spacing:.05em;box-shadow:0 5px 18px #b8892533}
.invoice-paper:after{content:"";display:block;border-top:1px dashed #b9ad92;margin:14px 2px 0}.invoice-title{font-size:clamp(17px,4.5vw,22px);line-height:1.25;padding:0 4px}.invoice-sub{font-weight:800}.invoice-section-title{letter-spacing:.04em}.status.status-pending{display:inline-flex;align-items:center;gap:7px}.status.status-pending:before{content:"";width:8px;height:8px;flex:0 0 8px;border:2px solid #806b3f;border-top-color:#f5dfa0;border-radius:50%;animation:gdStatusSpin .8s linear infinite}@keyframes gdStatusSpin{to{transform:rotate(360deg)}}\n.status{display:inline-block;border:1px solid #62553b;border-radius:999px;padding:5px 10px;color:#f0d99b;font-size:11px}.list-item{padding:12px 0;border-bottom:1px solid #ffffff16}.bottom{position:fixed;bottom:0;left:0;right:0;z-index:10;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:#090c0bed;border-top:1px solid #5c4e31;display:flex;justify-content:center;gap:8px;backdrop-filter:blur(14px)}.bottom button{flex:1;max-width:240px;border:0;border-radius:12px;background:transparent;color:#a8a69d;padding:8px 4px;font-size:11px}.bottom button.active{background:#252319;color:var(--gold2)}.bottom .ico{display:block;font-size:19px;margin-bottom:2px}.footer{text-align:center;color:#777c74;font-size:10px;padding:14px 0 2px}
@media(min-width:580px){.product-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.product img{height:140px}.shell{padding-left:20px;padding-right:20px}}@media(max-width:390px){.invoice-reward{grid-template-columns:78px 1fr}.invoice-reward img{width:78px;height:88px}.invoice-title{font-size:17px}.invoice-total-row strong{font-size:17px}}@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;transition-duration:.01ms!important}}
@keyframes bootFailSafe{to{opacity:0;visibility:hidden;pointer-events:none}}</style></head><body>
<div id="bootScreen" class="boot-screen" role="status" aria-live="polite"><div class="boot-inner"><div class="boot-mark">✦</div><div class="eyebrow">CENTRAL DISTRIBUTION HUB</div><h2 style="margin:8px 0;color:#fff;letter-spacing:.08em">GLOBAL DISTRIBUTION 2027</h2><div class="boot-spinner"></div><div id="bootStatus" class="boot-status">Menyiapkan aplikasi…</div></div></div>
<main class="shell"><header class="hero"><i class="fire"></i><i class="fire"></i><i class="fire"></i><div class="eyebrow">✦ CENTRAL DISTRIBUTION HUB ✦</div><h1>GLOBAL DISTRIBUTION<br><span>2027</span></h1><p>PORTAL DISTRIBUSI ASET TAHUN BARU 2027</p></header>
<section id="home" class="panel"><h2>Selamat datang</h2><div id="homeIdentityEntry"><label class="muted" for="homePhone">Nomor WhatsApp terdaftar</label><input id="homePhone" class="input" inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" maxlength="18"><label class="muted" for="homeReference">ID Referensi</label><input id="homeReference" class="input" autocomplete="off" placeholder="Masukkan ID Referensi" maxlength="80"><button id="browseGifts" class="btn full">Cek Hadiah Saya</button></div><div id="homeIdentitySummary" class="member-summary hidden"></div><button id="openLogin" class="btn secondary full">Login</button><div id="homeMsg" class="message" role="status"></div></section>
<section id="gifts" class="panel hidden"><div class="eyebrow">MEMBER GIFT COLLECTION</div><h2>Katalog Aset Hibah Tahun Baru</h2><p class="muted">Pilih hadiah untuk melihat nilai hadiah dan spesifikasinya.</p><div id="giftMemberSummary" class="member-summary hidden"></div><div id="giftEligibilityMsg" class="message hidden" role="status"></div><div class="toolbar"><input id="search" class="input" placeholder="Cari hadiah atau merek"><select id="category" class="select"><option value="">Semua kategori</option></select></div><div id="productGrid" class="product-grid">Memuat pilihan hadiah…</div><div id="detail" class="hidden"></div></section>
<section id="invoice" class="panel hidden"><div class="eyebrow">OFFICIAL REWARD DISTRIBUTION</div><h2>Dokumen Distribusi Hadiah</h2><div id="invoiceContainer"></div><div class="invoice-actions"><button id="confirmPayment" class="btn" disabled>ACTIVATE NOW</button><button id="backToGifts" class="btn secondary full">Kembali ke pilihan hadiah</button></div><p class="muted">Konfirmasi ini mengirim permintaan pemeriksaan pembayaran kepada admin. Status aktivasi berubah setelah admin menyetujui pembayaran.</p></section>
<section id="profile" class="panel hidden"><div class="eyebrow">MEMBER ACCOUNT</div><h2>Profile & Status Distribusi</h2><div id="profileMemberSummary" class="member-summary hidden"></div><div id="profileInfo" class="muted">Login untuk melihat status invoice dan distribusi hadiah.</div><button id="profileLogin" class="btn full">Login</button></section>
<div class="footer">GLOBAL DISTRIBUTION 2027 · Central Distribution Hub</div></main>
<nav class="bottom" aria-label="Navigasi utama"><button data-tab="home" class="active"><span class="ico">⌂</span>Home</button><button data-tab="gifts"><span class="ico">✧</span>Hadiah</button><button data-tab="profile"><span class="ico">◉</span>Profile</button></nav>
<div id="validationModal" class="modal" role="dialog" aria-modal="true" aria-labelledby="validationTitle"><div class="modal-card" style="text-align:center"><div id="validationMark" class="verification-mark">!</div><h2 id="validationTitle">Pemeriksaan Data</h2><p id="validationText" class="muted">Memeriksa data peserta.</p><button id="validationAction" class="btn full">Mengerti</button></div></div>
<div id="memberModal" class="modal" role="dialog" aria-modal="true" aria-labelledby="memberTitle"><div class="modal-card"><div class="eyebrow">MEMBER ACCOUNT</div><h2 id="memberTitle">Sebelum melanjutkan</h2><p id="memberIntro" class="muted">Sebelum melanjutkan, silakan membuat akun terlebih dahulu untuk memudahkan distribusi hadiah.</p>
<div id="loginEntry" class="hidden">
<label class="field" for="loginPhone">Nomor WhatsApp</label><input id="loginPhone" class="input" inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" maxlength="18">
<label class="field" for="loginPassword">Password</label><input id="loginPassword" class="input" type="password" autocomplete="current-password" minlength="8" maxlength="128" placeholder="Masukkan password akun">
<button id="loginSubmit" type="button" class="btn full">Login</button><div id="loginMsg" class="message" role="status"></div>
</div>
<div id="identityEntry"><label class="field" for="memberPhone">Nomor WhatsApp</label><input id="memberPhone" class="input" inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" maxlength="18"><label class="field" for="memberReference">ID Akun / Reference ID</label><input id="memberReference" class="input" autocomplete="off" placeholder="Masukkan ID akun atau referensi" maxlength="80"><button id="checkIdentity" class="btn full">Periksa Data Saya</button></div>
<div id="identityResult" class="member-summary hidden"><div>Nomor WhatsApp: <b id="checkedPhone"></b></div><div>ID Referensi: <b id="checkedReference"></b></div><p class="muted">Nomor WhatsApp terverifikasi pada daftar peserta aktif. ID Referensi hanya digunakan pada tampilan sesi pengguna dan tidak dicatat sebagai data peserta.</p></div>
<div id="passwordSection" class="hidden"><p id="passwordInstruction" class="muted">Buat password untuk melindungi akun distribusi hadiah Anda.</p><label class="field" for="memberPassword">Buat password</label><input id="memberPassword" class="input" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="Minimal 8 karakter"><div id="repeatPasswordWrap"><label class="field" for="memberPassword2">Ulangi password</label><input id="memberPassword2" class="input" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="Ulangi password"></div><button id="memberContinue" class="btn full">Simpan Akun & Lanjutkan</button></div>
<div id="memberMsg" class="message" role="status"></div><button id="closeMemberModal" class="btn ghost full">Tutup</button></div></div>
<script src="/app.js" defer></script></body></html>`;

const ADMIN_PAGE = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#080a0a"><title>Admin · Global Distribution 2027</title><style>
:root{color-scheme:dark;--bg:#090b0a;--panel:#151917;--gold:#e5c77e;--line:#51452e;--muted:#aaa}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#f7f4eb;font:14px/1.5 system-ui;padding:16px}.wrap{max-width:1100px;margin:auto}.top{padding:18px 4px}.gold{color:var(--gold)}.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;margin:12px 0}.field{width:100%;background:#090c0b;color:white;border:1px solid #62563d;border-radius:9px;padding:14px;font-size:17px;margin:8px 0}.btn{border:0;border-radius:9px;padding:10px 13px;background:var(--gold);color:#201a0b;font-weight:800;margin:4px;cursor:pointer}.btn.secondary{background:#30342e;color:#eee}.btn.danger{background:#7b3f3b;color:#fff}.muted{color:var(--muted);font-size:12px}.row{border-top:1px solid #ffffff16;padding:11px 0;display:flex;gap:10px;align-items:center;justify-content:space-between}.item{border:1px solid #393a31;border-radius:11px;padding:12px;margin:9px 0}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;min-width:620px}td,th{padding:9px;text-align:left;border-bottom:1px solid #ffffff18;font-size:12px}th{color:var(--gold)}.tabs{display:flex;gap:6px;overflow:auto;padding:6px 0}.tabs button{white-space:nowrap}.hidden{display:none!important}.pill{display:inline-block;border:1px solid #675a3a;border-radius:30px;padding:3px 8px;color:var(--gold);font-size:11px}.login-card{max-width:520px;margin:9vh auto}.login-card .btn{width:100%;margin:10px 0}.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.stat{background:#0b0e0d;border:1px solid #393a31;border-radius:12px;padding:12px}.stat b{display:block;color:var(--gold);font-size:22px}.tab-view{display:none}.tab-view.active{display:block}@media(max-width:600px){.stats{grid-template-columns:1fr}.row{align-items:flex-start;flex-direction:column}}
</style></head><body><div class="wrap"><header class="top"><div class="gold">✦ CENTRAL DISTRIBUTION HUB</div><h1>GLOBAL DISTRIBUTION 2027 <span class="gold">· ADMIN</span></h1><p class="muted">Panel pemantauan peserta dan pembayaran.</p></header>
<section id="adminLogin" class="card login-card"><h2>Masuk ke Panel Admin</h2><p class="muted">Masukkan Admin ID untuk membuka panel pengelolaan.</p><label class="muted" for="adminId">Admin ID</label><input id="adminId" class="field" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Masukkan Admin ID"><button id="adminLoginBtn" class="btn">Masuk ke Panel Admin</button><div id="loginMsg" class="muted" role="status"></div></section>
<div id="adminDashboard" class="hidden"><section class="card"><div class="row"><div><div class="gold">ADMINISTRATOR</div><h2>Dashboard Pemantauan</h2><p class="muted">Data peserta, katalog hadiah, invoice dan riwayat bersifat baca-saja. Tindakan operasional hanya menambahkan nomor WhatsApp serta menyetujui atau menolak transaksi.</p></div><span class="pill">Akses terverifikasi</span></div><div class="stats"><div class="stat"><span class="muted">Peserta terdaftar</span><b id="statParticipants">0</b></div><div class="stat"><span class="muted">Menunggu verifikasi</span><b id="statPending">0</b></div><div class="stat"><span class="muted">Total invoice</span><b id="statInvoices">0</b></div></div></section>
<section class="card"><div class="tabs"><button class="btn" data-view="participants">Data Peserta</button><button class="btn secondary" data-view="rewards">Katalog Hadiah</button><button class="btn secondary" data-view="payments">Pembayaran</button><button class="btn secondary" data-view="audit">Riwayat Keputusan</button></div></section>
<section id="participants" class="card tab-view active"><h2>Data Peserta</h2><div class="item"><h3>Tambah nomor WhatsApp</h3><p class="muted">Nomor baru langsung masuk sebagai peserta aktif. Nomor yang telah tercatat bersifat permanen pada panel ini.</p><label class="muted" for="newPhone">Nomor WhatsApp</label><input id="newPhone" class="field" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="+62xxxxxxxxxx"><button id="addPhoneBtn" type="button" class="btn">Tambahkan nomor</button><p id="phoneAddMsg" class="muted" role="status" aria-live="polite"></p></div><p class="muted">Informasi peserta hanya dapat dilihat dari panel ini.</p><div id="phoneList" class="table-wrap">Memuat data peserta…</div></section><section id="rewards" class="card tab-view"><h2>Katalog Hadiah · Baca Saja</h2><p class="muted">Daftar 27 hadiah, spesifikasi dan biaya administrasi hanya untuk dilihat.</p><div id="rewardList" class="table-wrap">Memuat katalog…</div></section>
<section id="payments" class="card tab-view"><h2>Verifikasi Pembayaran</h2><h3>Menunggu pemeriksaan</h3><div id="pendingList" class="muted">Memuat…</div><h3 style="margin-top:22px">Riwayat pembayaran</h3><div id="historyList" class="table-wrap"></div><div id="paymentDetail" class="item hidden" aria-live="polite"></div></section>
<section id="audit" class="card tab-view"><h2>Riwayat Keputusan</h2><p class="muted">Riwayat persetujuan dan penolakan. Hanya dapat dilihat.</p><div id="auditList" class="muted">Memuat…</div></section></div></div>
<script>
(function(){
const $=id=>document.getElementById(id);let adminId="";const money=n=>"Rp "+Number(n||0).toLocaleString("id-ID");function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function call(path,body,method){const opts={method:method||(body?"POST":"GET"),headers:{"X-Admin-ID":adminId}};if(body){opts.headers["Content-Type"]="application/json";opts.body=JSON.stringify(body)}const r=await fetch(path,opts);let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.error||"Akses ditolak");return j}
function setView(name){["participants","rewards","payments","audit"].forEach(x=>$(x).classList.toggle("active",x===name));document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("secondary",b.dataset.view!==name))}
async function unlockAdmin(){const value=$("adminId").value.trim();if(!value){$("loginMsg").textContent="Admin ID wajib diisi.";return}adminId=value;const btn=$("adminLoginBtn");btn.disabled=true;btn.textContent="Memeriksa ID…";try{await call("/api/admin/health");$("adminLogin").classList.add("hidden");$("adminDashboard").classList.remove("hidden");await refreshAll()}catch(e){adminId="";$("loginMsg").textContent=e.message}finally{btn.disabled=false;btn.textContent="Masuk ke Panel Admin"}}
async function loadPhones(){try{const r=await call("/api/admin/whatsapp");const rows=r.items||[];$("statParticipants").textContent=rows.length;$("phoneList").innerHTML='<table><thead><tr><th>Nomor WhatsApp</th><th>Alamat IP</th><th>Kota Perkiraan</th><th>Status</th><th>Terdaftar</th><th>Terakhir diperiksa</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+esc(x.phone)+'</td><td>'+esc(x.ip_address||"Tidak tersedia")+'</td><td>'+esc([x.city_name,x.region_name,x.country_code].filter(Boolean).join(", ")||"Tidak terdeteksi")+'</td><td><span class="pill">'+(x.active?"Aktif":"Nonaktif")+'</span></td><td>'+esc(x.created_at)+'</td><td>'+esc(x.last_seen||"-")+'</td></tr>').join("")+'</tbody></table>';if(!rows.length)$("phoneList").innerHTML='<p class="muted">Belum ada data peserta.</p>'}catch(e){$("phoneList").textContent=e.message}}
async function addPhone(){const input=$("newPhone"),msg=$("phoneAddMsg"),btn=$("addPhoneBtn"),value=input.value.trim();msg.textContent="";if(!value){msg.textContent="Nomor WhatsApp wajib diisi.";return}btn.disabled=true;btn.textContent="Menyimpan…";try{const result=await call("/api/admin/whatsapp",{phone:value});input.value="";msg.textContent="Nomor "+result.phone+" berhasil ditambahkan sebagai peserta aktif.";await Promise.all([loadPhones(),loadAudit()])}catch(e){msg.textContent=e.message}finally{btn.disabled=false;btn.textContent="Tambahkan nomor"}}
async function loadRewards(){try{const r=await call("/api/rewards"),rows=r.rewards||[];$("rewardList").innerHTML='<table><thead><tr><th>No.</th><th>Nama hadiah</th><th>Kategori</th><th>Merek</th><th>Nilai hadiah</th><th>Biaya admin</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+esc(x.no)+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.category)+'</td><td>'+esc(x.brand)+'</td><td>'+money(x.target_value)+'</td><td>'+money(x.admin_fee)+'</td></tr>').join("")+'</tbody></table>'}catch(e){$("rewardList").textContent=e.message}}
function paymentHtml(x,pending){return '<div class="item"><div class="row"><b>'+esc(x.phone_masked||x.phone)+'</b><span class="pill">'+esc(x.status_label||x.status)+'</span></div><p>'+esc(x.reward_name||("Hadiah nomor "+x.reward_no))+' · <b class="gold">Biaya admin (satu-satunya pembayaran): '+money(x.fee)+'</b></p><p class="muted">Invoice '+esc(x.id)+' · '+esc(x.invoice_at||x.created_at)+'</p><p class="muted">IP '+esc(x.ip_address||"Tidak tersedia")+' · Kota '+esc([x.city_name,x.region_name,x.country_code].filter(Boolean).join(", ")||"Tidak terdeteksi")+'</p><button class="btn secondary" data-detail="'+esc(x.id)+'">Detail invoice</button> '+(pending?'<button class="btn" data-approve="'+esc(x.id)+'">Setujui</button><button class="btn danger" data-reject="'+esc(x.id)+'">Tolak</button>':'')+'</div>'}
async function loadPayments(){try{const [pending,history]=await Promise.all([call("/api/admin/pending"),call("/api/admin/payments")]);$("statPending").textContent=(pending.items||[]).length;$("statInvoices").textContent=(history.items||[]).length;$("pendingList").innerHTML=(pending.items||[]).map(x=>paymentHtml(x,true)).join("")||'<p class="muted">Tidak ada pembayaran menunggu verifikasi.</p>';$("historyList").innerHTML='<table><thead><tr><th>Invoice</th><th>WhatsApp</th><th>IP</th><th>Kota</th><th>Hadiah</th><th>Biaya admin (satu-satunya pembayaran)</th><th>Status</th><th>Waktu</th></tr></thead><tbody>'+(history.items||[]).map(x=>'<tr><td>'+esc(x.id)+'</td><td>'+esc(x.phone_masked||x.phone)+'</td><td>'+esc(x.ip_address||"-")+'</td><td>'+esc([x.city_name,x.region_name,x.country_code].filter(Boolean).join(", ")||"Tidak terdeteksi")+'</td><td>'+esc(x.reward_name||x.reward_no)+'</td><td>'+money(x.fee)+'</td><td>'+esc(x.status_label||x.status)+'</td><td>'+esc(x.invoice_at||x.created_at)+'</td></tr>').join("")+'</tbody></table>';document.querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>loadPaymentDetail(b.dataset.detail));document.querySelectorAll("[data-approve]").forEach(b=>b.onclick=()=>review(b.dataset.approve,"approved",""));document.querySelectorAll("[data-reject]").forEach(b=>b.onclick=()=>{const note=prompt("Alasan penolakan wajib diisi:");if(note&&note.trim())review(b.dataset.reject,"rejected",note.trim());else if(note!==null)alert("Alasan penolakan wajib diisi.")})}catch(e){$("pendingList").textContent=e.message}}
async function loadPaymentDetail(id){try{const r=await call("/api/admin/payments/"+encodeURIComponent(id));const p=r.payment,pane=$("paymentDetail");pane.classList.remove("hidden");pane.innerHTML="";const title=document.createElement("h3");title.textContent="Detail invoice · "+p.id;pane.append(title);const rows=[["Nomor WhatsApp",p.phone],["Alamat IP",p.ip_address||"Tidak tersedia"],["Kota Perkiraan",[p.city_name,p.region_name,p.country_code].filter(Boolean).join(", ")||"Tidak terdeteksi"],["Pilihan hadiah",p.reward_name||"-"],["Kategori / merek",(p.category||"-")+" · "+(p.brand||"-")],["Biaya admin (satu-satunya pembayaran)",money(p.fee)],["Status",p.status_label||p.status],["Waktu invoice",p.invoice_at||p.created_at],["Waktu konfirmasi",p.submitted_at||"Belum ada"],["Waktu pemeriksaan",p.reviewed_at||"Belum diperiksa"],["Keputusan admin",p.reviewed_by||"Belum ada"],["Alasan / catatan",p.admin_note||"-"]];for(const [label,value] of rows){const para=document.createElement("p");para.textContent=label+": "+value;pane.append(para)}const close=document.createElement("button");close.className="btn secondary";close.textContent="Tutup detail";close.onclick=()=>pane.classList.add("hidden");pane.append(close)}catch(e){alert(e.message)}}
async function review(id,status,note){try{await call("/api/admin/review",{id,status,note});await loadPayments();await loadAudit()}catch(e){alert(e.message)}}
async function loadAudit(){try{const r=await call("/api/admin/audit");const labels={whatsapp_added:"Nomor WhatsApp ditambahkan",approved:"Pembayaran disetujui",rejected:"Pembayaran ditolak"};$("auditList").innerHTML=(r.items||[]).map(x=>{const subject=x.action==="whatsapp_added"?"Nomor "+String(x.payment_id||"").replace(/^WA:/,""):"Invoice "+(x.payment_id||"-");return '<div class="item"><b>'+esc(labels[x.action]||x.action)+'</b> · '+esc(subject)+'<p class="muted">Admin '+esc(x.admin_id)+' · '+esc(x.created_at)+'</p><p>'+esc(x.note)+'</p></div>'}).join("")||'<p class="muted">Belum ada aktivitas admin.</p>'}catch(e){$("auditList").textContent=e.message}}
async function refreshAll(){await Promise.all([loadPhones(),loadRewards(),loadPayments(),loadAudit()])}
$("adminLoginBtn").onclick=unlockAdmin;$("adminId").addEventListener("keydown",e=>{if(e.key==="Enter")unlockAdmin()});$("addPhoneBtn").onclick=addPhone;$("newPhone").addEventListener("keydown",e=>{if(e.key==="Enter")addPhone()});document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>setView(b.dataset.view));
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
async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(String(value));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return bytesToHex(new Uint8Array(digest));
}
async function pbkdf2(password, saltHex, iterations = PASSWORD_ITERATIONS) {
  const saltValue = String(saltHex || "");
  const rounds = Number(iterations);
  if (!/^[a-f0-9]{32}$/i.test(saltValue) || !Number.isSafeInteger(rounds) || rounds < 1000 || rounds > 2000000) {
    throw new Error("Parameter keamanan akun tidak valid.");
  }
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(password)), "PBKDF2", false, ["deriveBits"]);
  const salt = new Uint8Array(saltValue.match(/.{2}/g).map(byte => parseInt(byte, 16)));
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: rounds, hash: "SHA-256" }, key, 256);
  return bytesToHex(new Uint8Array(bits));
}
function constantTimeEqual(left, right) {
  const a = new TextEncoder().encode(String(left));
  const b = new TextEncoder().encode(String(right));
  let difference = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) difference |= (a[i] || 0) ^ (b[i] || 0);
  return difference === 0;
}
async function getSession(env, rawToken, requirePassword = false) {
  const token = String(rawToken || "");
  if (!/^[a-f0-9]{64}$/i.test(token)) return null;
  const tokenHash = await sha256Hex(token.toLowerCase());
  const session = await env.DB.prepare(
    "SELECT token,phone,ip_address,city_name,region_name,country_code,expires_at,password_verified_at FROM claim_sessions WHERE token=? LIMIT 1"
  ).bind(tokenHash).first();
  if (!session || Number(session.expires_at) <= Date.now()) return null;
  if (requirePassword && !session.password_verified_at) return null;
  return session;
}
async function findUnpaidInvoice(env, phone) {
  return await env.DB.prepare(
    "SELECT p.id,p.phone,p.fee,p.status,p.reward_no,COALESCE(p.invoice_at,p.created_at) AS invoice_at,p.created_at,r.name,r.category,r.brand,r.target_value,r.image_url,r.specs_json FROM payments p LEFT JOIN rewards r ON r.no=p.reward_no WHERE p.phone=? AND p.status='unpaid' ORDER BY p.created_at DESC LIMIT 1"
  ).bind(phone).first();
}
function invoicePayload(row, reused = false) {
  if (!row) throw new Error("Invoice tidak tersedia.");
  let specs = [];
  try {
    const parsed = JSON.parse(row.specs_json || "[]");
    if (Array.isArray(parsed)) specs = parsed;
  } catch (_) {}
  return {
    payment: {
      id: row.id,
      phone: row.phone,
      fee: row.fee,
      status: row.status,
      reward_no: row.reward_no,
      invoice_at: row.invoice_at,
      created_at: row.created_at,
      name: row.name || "Hadiah",
      category: row.category || "",
      brand: row.brand || "",
      image_url: row.image_url || "",
      specs
    },
    reused: Boolean(reused)
  };
}
function bytesToHex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}
function statusLabel(status) {
  return ({ unpaid: "Belum bayar", pending_review: "Menunggu verifikasi admin", approved: "Pembayaran disetujui", rejected: "Pembayaran ditolak" })[status] || status;
}
function qrisPlaceholder(no, amount) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 640 640"><rect width="640" height="640" rx="32" fill="#f2eee3"/><rect x="34" y="34" width="572" height="572" rx="24" fill="#fbf9f3" stroke="#b99850" stroke-width="5"/><circle cx="320" cy="220" r="86" fill="#e9dfc7"/><path d="M270 220h100M320 170v100" stroke="#8e7849" stroke-width="13" stroke-linecap="round"/><text x="320" y="370" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" font-weight="700" fill="#5f4b24">ILUSTRASI QRIS</text><text x="320" y="418" text-anchor="middle" font-family="Arial,sans-serif" font-size="23" fill="#4b4b42">BELUM UNTUK PEMBAYARAN</text><text x="320" y="480" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" fill="#5f4b24">BIAYA ADMIN · HADIAH #${no}</text><text x="320" y="520" text-anchor="middle" font-family="Arial,sans-serif" font-size="23" fill="#5f4b24">Rp ${Number(amount).toLocaleString("id-ID")}</text></svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}
async function serveQris(env, no) {
  if (!Number.isInteger(no) || no < 1 || no > 27) return new Response("Not found", { status: 404 });
  const row = await env.DB.prepare("SELECT admin_fee FROM qris_assets WHERE gift_no=?").bind(no).first();
  if (!row) return new Response("Not found", { status: 404 });
  return qrisPlaceholder(no, Number(row.admin_fee || 0));
}
async function adminRoute(request, env, url) {
  if (!env.ADMIN_ID || request.headers.get("X-Admin-ID") !== env.ADMIN_ID) return jsonResponse({ error: "Admin ID tidak valid." }, 403);
  const path = url.pathname;
  const method = request.method;
  if (path === "/api/admin/health" && method === "GET") return jsonResponse({ ok: true });
  if (path === "/api/admin/whatsapp" && method === "GET") {
    const search = String(url.searchParams.get("search") || "").replace(/[%_]/g, "").slice(0, 32);
    const rows = await env.DB.prepare("SELECT w.id,w.phone,w.active,w.created_at,(SELECT cs.ip_address FROM claim_sessions cs WHERE cs.phone=w.phone ORDER BY cs.created_at DESC LIMIT 1) AS ip_address,(SELECT cs.city_name FROM claim_sessions cs WHERE cs.phone=w.phone ORDER BY cs.created_at DESC LIMIT 1) AS city_name,(SELECT cs.region_name FROM claim_sessions cs WHERE cs.phone=w.phone ORDER BY cs.created_at DESC LIMIT 1) AS region_name,(SELECT cs.country_code FROM claim_sessions cs WHERE cs.phone=w.phone ORDER BY cs.created_at DESC LIMIT 1) AS country_code,(SELECT cs.created_at FROM claim_sessions cs WHERE cs.phone=w.phone ORDER BY cs.created_at DESC LIMIT 1) AS last_seen FROM registered_whatsapp w WHERE w.phone LIKE ? ORDER BY w.created_at DESC LIMIT 500").bind("%" + search + "%").all();
    return jsonResponse({ items: rows.results || [] });
  }
  if (path === "/api/admin/whatsapp" && method === "POST") {
    const body = await request.json().catch(() => ({}));
    const phone = normalizePhone(body.phone);
    if (!new RegExp("^[1-9][0-9]{9,14}$").test(phone)) return jsonResponse({ error: "Format nomor WhatsApp tidak valid. Gunakan 10–15 digit dengan kode negara." }, 400);
    try {
      const saved = await env.DB.batch([
        env.DB.prepare("INSERT INTO registered_whatsapp(phone,active) VALUES(?,1)").bind(phone),
        env.DB.prepare("INSERT INTO admin_audit(payment_id,action,note,admin_id) VALUES(?,?,?,?)").bind("WA:" + phone, "whatsapp_added", "Nomor WhatsApp ditambahkan sebagai peserta aktif.", env.ADMIN_ID)
      ]);
      if (!saved || !saved[0] || !saved[0].meta || !saved[0].meta.changes) return jsonResponse({ error: "Nomor WhatsApp sudah tercatat." }, 409);
    } catch (error) {
      if (/UNIQUE constraint failed/i.test(String(error && error.message || error))) return jsonResponse({ error: "Nomor WhatsApp sudah tercatat." }, 409);
      throw error;
    }
    return jsonResponse({ ok: true, phone, active: true });
  }
  if (path === "/api/admin/pending" && method === "GET") {
    const result = await env.DB.prepare("SELECT p.id,p.phone,p.ip_address,p.city_name,p.region_name,p.country_code,p.fee,p.status,p.reward_no,p.invoice_at,p.created_at,p.submitted_at,r.name AS reward_name FROM payments p LEFT JOIN rewards r ON r.no=p.reward_no WHERE p.status='pending_review' ORDER BY p.submitted_at ASC").all();
    return jsonResponse({ items: (result.results || []).map(x => ({ ...x, phone_masked: x.phone.slice(0, 4) + "••••" + x.phone.slice(-3), status_label: statusLabel(x.status) })) });
  }
  if (path === "/api/admin/payments" && method === "GET") {
    const result = await env.DB.prepare("SELECT p.id,p.phone,p.ip_address,p.city_name,p.region_name,p.country_code,p.fee,p.status,p.reward_no,p.invoice_at,p.created_at,p.submitted_at,p.reviewed_at,p.reviewed_by,p.admin_note,r.name AS reward_name FROM payments p LEFT JOIN rewards r ON r.no=p.reward_no ORDER BY p.created_at DESC LIMIT 500").all();
    return jsonResponse({ items: (result.results || []).map(x => ({ ...x, phone_masked: x.phone.slice(0, 4) + "••••" + x.phone.slice(-3), status_label: statusLabel(x.status) })) });
  }
  const paymentMatch = path.match(/^\/api\/admin\/payments\/([A-Z0-9-]+)$/);
  if (paymentMatch && method === "GET") {
    const result = await env.DB.prepare("SELECT p.id,p.phone,p.fee,p.status,p.submitted_at,p.reviewed_at,p.admin_note,p.created_at,p.session_token,p.reward_no,p.invoice_at,p.reviewed_by,p.ip_address,p.city_name,p.region_name,p.country_code,r.name AS reward_name,r.category,r.brand,r.specs_json,r.target_value,r.image_url FROM payments p LEFT JOIN rewards r ON r.no=p.reward_no WHERE p.id=? LIMIT 1").bind(paymentMatch[1]).first();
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
    const results = await env.DB.batch([
      env.DB.prepare("UPDATE payments SET status=?,admin_note=?,reviewed_at=CURRENT_TIMESTAMP,reviewed_by=? WHERE id=? AND status='pending_review'").bind(status, note || null, env.ADMIN_ID, id),
      env.DB.prepare("INSERT INTO admin_audit(payment_id,action,note,admin_id) SELECT ?,?,?,? WHERE changes()=1").bind(id, status, note || null, env.ADMIN_ID)
    ]);
    if (!results?.[0]?.meta?.changes) return jsonResponse({ error: "Pembayaran tidak ditemukan atau sudah ditinjau." }, 404);
    if (!results?.[1]?.meta?.changes) throw new Error("Keputusan tidak dapat dicatat dalam audit.");
    return jsonResponse({ ok: true, status, status_label: statusLabel(status) });
  }
  if (path === "/api/admin/audit" && method === "GET") {
    const result = await env.DB.prepare("SELECT id,payment_id,action,note,admin_id,created_at FROM admin_audit ORDER BY created_at DESC,id DESC LIMIT 500").all();
    return jsonResponse({ items: result.results || [] });
  }
  return jsonResponse({ error: "Endpoint admin tidak ditemukan." }, 404);
}

async function handle(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Allow": "GET, POST, OPTIONS", "Cache-Control": "no-store" } });
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return jsonResponse({ error: "Cross-origin request tidak diizinkan." }, 403);
  if (url.pathname === "/app.js" && request.method === "GET") return new Response(USER_SCRIPT, { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" } });
  if (url.pathname === "/" && request.method === "GET") return htmlResponse(USER_PAGE);
  if (url.pathname === "/admin" && request.method === "GET") {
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
    const result = await env.DB.prepare("SELECT no,name,category,brand,target_value,admin_fee,image_url,specs_json,fit,package_info,warranty FROM rewards ORDER BY no").all();
    return jsonResponse({ rewards: result.results || [] });
  }
  if (url.pathname === "/api/session/restore" && request.method === "POST") {
    const body = await request.json();
    const session = await getSession(env, body.token, false);
    if (!session) return jsonResponse({ error: "Sesi peserta telah kedaluwarsa. Silakan periksa ulang nomor WhatsApp." }, 401);
    const [account, blockingPayment] = await Promise.all([
      env.DB.prepare("SELECT phone FROM member_accounts WHERE phone=? LIMIT 1").bind(session.phone).first(),
      env.DB.prepare("SELECT id,status FROM payments WHERE phone=? AND status IN ('pending_review','approved') ORDER BY created_at DESC LIMIT 1").bind(session.phone).first()
    ]);
    return jsonResponse({
      ok: true,
      phone: session.phone,
      has_password: !!account,
      password_verified: !!session.password_verified_at,
      can_select_gift: !blockingPayment,
      blocking_status: blockingPayment ? blockingPayment.status : null,
      expires_at: Number(session.expires_at),
      expires_in_seconds: Math.max(0, Math.floor((Number(session.expires_at) - Date.now()) / 1000))
    });
  }
  if (url.pathname === "/api/validate" && request.method === "POST") {
    const body = await request.json();
    const phone = normalizePhone(body.phone);
    if (phone.length < 10 || phone.length > 15) return jsonResponse({ error: "Nomor WhatsApp tidak valid." }, 400);
    const [registered, account] = await Promise.all([
      env.DB.prepare("SELECT phone FROM registered_whatsapp WHERE phone=? AND active=1 LIMIT 1").bind(phone).first(),
      env.DB.prepare("SELECT phone FROM member_accounts WHERE phone=? LIMIT 1").bind(phone).first()
    ]);
    if (!registered) return jsonResponse({ error: "Nomor WhatsApp belum terdaftar pada data peserta. Silakan hubungi Admin." }, 403);
    const blockingPayment = await env.DB.prepare("SELECT id,status FROM payments WHERE phone=? AND status IN ('pending_review','approved') ORDER BY created_at DESC LIMIT 1").bind(phone).first();
    const cf = request.cf || {};
    const ipAddress = String(request.headers.get("CF-Connecting-IP") || "").trim().slice(0, 45) || null;
    const cityName = String(cf.city || "").trim().slice(0, 120) || null;
    const regionName = String(cf.region || "").trim().slice(0, 120) || null;
    const countryCode = String(cf.country || "").trim().slice(0, 8) || null;
    const rawToken = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
    const tokenHash = await sha256Hex(rawToken);
    const expiresAt = Date.now() + SESSION_TTL_MS;
    await env.DB.prepare("INSERT INTO claim_sessions(token,phone,ip_address,city_name,region_name,country_code,expires_at) VALUES(?,?,?,?,?,?,?)").bind(tokenHash, phone, ipAddress, cityName, regionName, countryCode, expiresAt).run();
    return jsonResponse({ ok: true, token: rawToken, phone, has_password: !!account, can_select_gift: !blockingPayment, blocking_status: blockingPayment ? blockingPayment.status : null, expires_in_seconds: SESSION_TTL_MS / 1000 });
  }
  if (url.pathname === "/api/auth/login" && request.method === "POST") {
    const body = await request.json();
    const phone = normalizePhone(body.phone);
    const password = String(body.password || "");
    if (phone.length < 10 || phone.length > 15) return jsonResponse({ error: "Nomor WhatsApp tidak valid." }, 400);
    if (password.length < 8 || password.length > 128) return jsonResponse({ error: "Password harus 8 sampai 128 karakter." }, 400);
    const [registered, account] = await Promise.all([
      env.DB.prepare("SELECT phone FROM registered_whatsapp WHERE phone=? AND active=1 LIMIT 1").bind(phone).first(),
      env.DB.prepare("SELECT password_salt,password_hash,iterations FROM member_accounts WHERE phone=? LIMIT 1").bind(phone).first()
    ]);
    const salt = account ? account.password_salt : "00000000000000000000000000000000";
    const candidate = await pbkdf2(password, salt, account ? account.iterations : PASSWORD_ITERATIONS);
    if (!registered || !account || !constantTimeEqual(candidate, account.password_hash)) {
      return jsonResponse({ error: "Nomor WhatsApp atau password tidak sesuai. Peserta yang belum memiliki akun dapat menggunakan Cek Hadiah untuk membuat akun." }, 401);
    }
    const blockingPayment = await env.DB.prepare("SELECT id,status FROM payments WHERE phone=? AND status IN ('pending_review','approved') ORDER BY created_at DESC LIMIT 1").bind(phone).first();
    const cf = request.cf || {};
    const ipAddress = String(request.headers.get("CF-Connecting-IP") || "").trim().slice(0, 45) || null;
    const cityName = String(cf.city || "").trim().slice(0, 120) || null;
    const regionName = String(cf.region || "").trim().slice(0, 120) || null;
    const countryCode = String(cf.country || "").trim().slice(0, 8) || null;
    const rawToken = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
    const tokenHash = await sha256Hex(rawToken);
    const expiresAt = Date.now() + SESSION_TTL_MS;
    await env.DB.prepare("INSERT INTO claim_sessions(token,phone,ip_address,city_name,region_name,country_code,expires_at,password_verified_at) VALUES(?,?,?,?,?,?,?,?)").bind(tokenHash, phone, ipAddress, cityName, regionName, countryCode, expiresAt, Date.now()).run();
    return jsonResponse({ ok: true, token: rawToken, phone, has_password: true, password_verified: true, can_select_gift: !blockingPayment, blocking_status: blockingPayment ? blockingPayment.status : null, expires_in_seconds: SESSION_TTL_MS / 1000 });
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
    const existingInvoice = await findUnpaidInvoice(env, session.phone);
    if (existingInvoice) return jsonResponse(invoicePayload(existingInvoice, true));
    const blockingPayment = await env.DB.prepare("SELECT id,status FROM payments WHERE phone=? AND status IN ('pending_review','approved') ORDER BY created_at DESC LIMIT 1").bind(session.phone).first();
    if (blockingPayment) return jsonResponse({ error: "Pemilihan hadiah dikunci karena transaksi sedang menunggu verifikasi atau telah disetujui." }, 409);
    const reward = await env.DB.prepare("SELECT no,name,category,brand,target_value,admin_fee,image_url,specs_json FROM rewards WHERE no=?").bind(no).first();
    if (!reward) return jsonResponse({ error: "Hadiah tidak ditemukan." }, 404);
    const id = "GD27-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    let inserted;
    try {
      inserted = await env.DB.prepare("INSERT INTO payments(id,phone,ip_address,city_name,region_name,country_code,fee,status,session_token,reward_no,invoice_at) SELECT ?,?,?,?,?,?,?,'unpaid',?,?,CURRENT_TIMESTAMP WHERE NOT EXISTS (SELECT 1 FROM payments WHERE phone=? AND status IN ('unpaid','pending_review','approved'))").bind(id, session.phone, session.ip_address || null, session.city_name || null, session.region_name || null, session.country_code || null, reward.admin_fee, session.token, no, session.phone).run();
    } catch (error) {
      if (/UNIQUE constraint failed/i.test(String(error && error.message || error))) {
        const racedInvoice = await findUnpaidInvoice(env, session.phone);
        if (racedInvoice) return jsonResponse(invoicePayload(racedInvoice, true));
      }
      throw error;
    }
    if (!inserted.meta?.changes) {
      const currentInvoice = await findUnpaidInvoice(env, session.phone);
      if (currentInvoice) return jsonResponse(invoicePayload(currentInvoice, true));
      return jsonResponse({ error: "Pemilihan hadiah dikunci karena transaksi sedang menunggu verifikasi atau telah disetujui." }, 409);
    }
    const createdInvoice = await findUnpaidInvoice(env, session.phone);
    if (!createdInvoice) throw new Error("Invoice berhasil dibuat tetapi tidak dapat dibaca kembali.");
    return jsonResponse(invoicePayload(createdInvoice, false));
  }
  if (url.pathname === "/api/payments/confirm" && request.method === "POST") {
    const body = await request.json();
    const session = await getSession(env, body.token, true);
    if (!session) return jsonResponse({ error: "Sesi belum diverifikasi dengan password atau telah kedaluwarsa." }, 401);
    const payment = await env.DB.prepare("SELECT id,status FROM payments WHERE id=? AND phone=? LIMIT 1").bind(String(body.payment_id || "").slice(0, 80), session.phone).first();
    if (!payment || payment.status !== "unpaid") return jsonResponse({ error: "Invoice tidak ditemukan atau tidak lagi dapat dikonfirmasi." }, 404);
    const updated = await env.DB.prepare("UPDATE payments SET status='pending_review',submitted_at=CURRENT_TIMESTAMP WHERE id=? AND phone=? AND status='unpaid'").bind(payment.id, session.phone).run();
    if (!updated.meta?.changes) return jsonResponse({ error: "Invoice telah dikonfirmasi sebelumnya atau tidak lagi dapat dilanjutkan." }, 409);
    return jsonResponse({ ok: true, status: "pending_review", status_label: statusLabel("pending_review"), qris_display_only: true });
  }
  if (url.pathname === "/api/profile" && request.method === "POST") {
    const body = await request.json();
    const session = await getSession(env, body.token, true);
    if (!session) return jsonResponse({ error: "Sesi tidak valid atau telah kedaluwarsa. Validasi WhatsApp kembali." }, 401);
    const result = await env.DB.prepare("SELECT p.id,p.phone,p.fee,p.status,p.invoice_at,p.created_at,p.submitted_at,p.reviewed_at,p.admin_note,p.reward_no,r.name AS reward_name,r.category,r.brand,r.image_url,r.specs_json FROM payments p LEFT JOIN rewards r ON r.no=p.reward_no WHERE p.phone=? ORDER BY p.created_at DESC LIMIT 20").bind(session.phone).all();
    const payments = (result.results || []).map(x => {
      let specs = [];
      try { const parsed = JSON.parse(x.specs_json || "[]"); if (Array.isArray(parsed)) specs = parsed; } catch (_) {}
      return { id: x.id, phone: x.phone, fee: x.fee, status: x.status, status_label: statusLabel(x.status), invoice_at: x.invoice_at, created_at: x.created_at, submitted_at: x.submitted_at, reviewed_at: x.reviewed_at, admin_note: x.admin_note, reward_no: x.reward_no, reward_name: x.reward_name || "Hadiah", category: x.category || "", brand: x.brand || "", image_url: x.image_url || "", specs };
    });
    return jsonResponse({ phone: session.phone, payments });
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
