/* =====================================================
   QOSHNI UZZ — ADMIN PANEL (qayta yozilgan)
===================================================== */
(function () {
    "use strict";

    var USERS_KEY = "qoshni_users";
    var LISTINGS_KEY = "qoshni_listings";
    var CATEGORIES_KEY = "qoshni_admin_categories";
    var ADMIN_LOG_KEY = "qoshni_admin_log";
    var ADMIN_SESSION_KEY = "qoshni_admin_session";
    var ADMIN_PASS = "xojiakbar";

    var DEFAULT_CATEGORIES = ["Elektronika", "Gaming", "Kamera", "Asboblar", "Transport", "Boshqa"];

    function $(id) { return document.getElementById(id); }

    function safeJSON(raw, fb) {
        try { var r = JSON.parse(raw); return r != null ? r : fb; } catch(e) { return fb; }
    }
    function getUsers() { return safeJSON(localStorage.getItem(USERS_KEY), []); }
    function getListings() { return safeJSON(localStorage.getItem(LISTINGS_KEY), []); }
    function getCategories() {
        var s = safeJSON(localStorage.getItem(CATEGORIES_KEY), null);
        return (Array.isArray(s) && s.length) ? s : DEFAULT_CATEGORIES.slice();
    }
    function saveCategories(c) { localStorage.setItem(CATEGORIES_KEY, JSON.stringify(c)); }
    function esc(s) { return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
    function priceFmt(n) { return String(Math.max(0,Math.round(Number(n)||0))).replace(/\B(?=(\d{3})+(?!\d))/g," "); }
    function fmtPhone(p) { if(!p||p.length!==12)return p||""; return "+"+p.slice(0,3)+" "+p.slice(3,5)+" "+p.slice(5,8)+" "+p.slice(8,10)+" "+p.slice(10); }
    function fmtDate(ts) { if(!ts)return "—"; return new Date(ts).toLocaleDateString("uz-UZ",{year:"numeric",month:"short",day:"numeric"}); }
    function avHue(n){var h=0;for(var i=0;i<String(n||"?").length;i++)h=(h*31+String(n).charCodeAt(i))%360;return h;}

    /* TOAST */
    var toastT;
    function toast(m) {
        var t = $("adminToast");
        if (!t) return;
        t.textContent = m;
        t.classList.add("show");
        clearTimeout(toastT);
        toastT = setTimeout(function(){ t.classList.remove("show"); }, 2800);
    }

    /* ============ LOGIN ============ */
    function isLoggedIn() { return localStorage.getItem(ADMIN_SESSION_KEY) === "yes"; }
    function doLogin() { localStorage.setItem(ADMIN_SESSION_KEY, "yes"); }
    function doLogout() { localStorage.removeItem(ADMIN_SESSION_KEY); }

    function showLogin() {
        $("adminLogin").classList.remove("hidden");
        $("adminDashboard").classList.add("hidden");
        $("adminPassword").value = "";
        $("adminLoginError").classList.add("hidden");
    }
    function showDash() {
        $("adminLogin").classList.add("hidden");
        $("adminDashboard").classList.remove("hidden");
        refreshStats();
        renderTab(currentTab);
    }

    /* ============ STATS ============ */
    function refreshStats() {
        var users = getUsers();
        var listings = getListings();
        var favs = 0;
        users.forEach(function(u){
            var f = safeJSON(localStorage.getItem("qoshni_favorites_u_"+u.id),[]);
            if(Array.isArray(f)) favs += f.length;
        });
        var gf = safeJSON(localStorage.getItem("qoshni_favorites"),[]);
        if(Array.isArray(gf)) favs += gf.length;
        var today = new Date(); today.setHours(0,0,0,0);
        var tc = listings.filter(function(l){return l&&l.createdAt&&l.createdAt>=today.getTime();}).length;
        $("statUsers").textContent = users.length;
        $("statListings").textContent = listings.length;
        $("statFavorites").textContent = favs;
        $("statToday").textContent = tc;
    }

    /* ============ TABS ============ */
    var currentTab = "users";
    function renderTab(tab) {
        currentTab = tab;
        document.querySelectorAll(".admin-tab").forEach(function(t){ t.classList.toggle("active", t.dataset.tab===tab); });
        if(tab==="users") renderUsers();
        else if(tab==="listings") renderListings();
        else if(tab==="categories") renderCats();
        else if(tab==="log") renderLog();
    }

    /* ============ USERS ============ */
    function renderUsers(filter) {
        var users = getUsers();
        var c = $("adminContent");
        if(filter){ var q=filter.toLowerCase(); users=users.filter(function(u){return(u.name&&u.name.toLowerCase().indexOf(q)>=0)||(u.phone&&u.phone.indexOf(q)>=0);}); }
        var h = '<div class="admin-toolbar"><div class="admin-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.25" y2="16.25"/></svg><input type="text" id="userSearch" placeholder="Qidirish..." value="'+esc(filter||'')+'"></div></div>';
        if(!users.length){ h+='<div class="admin-empty"><p>Foydalanuvchilar yo\'q.</p></div>'; c.innerHTML=h; bindUserSearch(); return; }
        h+='<table class="admin-table"><thead><tr><th>Ism</th><th>Telefon</th><th>Shahar</th><th>E\'lonlar</th><th>Sana</th><th></th></tr></thead><tbody>';
        users.forEach(function(u){
            var ul = getListings().filter(function(l){return l&&l.ownerPhone&&l.ownerPhone===u.phone;});
            var hue=avHue(u.name); var ini=esc((u.name||"?")[0].toUpperCase());
            h+='<tr><td><div style="display:flex;align-items:center;gap:10px"><span class="avatar" style="--hue:'+hue+';width:32px;height:32px;font-size:12px">'+ini+'</span><b>'+esc(u.name)+'</b></div></td><td style="color:var(--text-secondary)">'+esc(fmtPhone(u.phone))+'</td><td><span class="user-city">'+esc(u.city||"—")+'</span></td><td>'+ul.length+'</td><td style="color:var(--text-muted);font-size:13px">'+fmtDate(u.createdAt)+'</td><td><button class="admin-action-btn" data-del-u="'+esc(u.id)+'" title="O\'chirish"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button></td></tr>';
        });
        h+='</tbody></table>';
        c.innerHTML=h;
        bindUserSearch();
        document.querySelectorAll("[data-del-u]").forEach(function(b){
            b.onclick=function(){
                var uid=this.dataset.delU; var u=getUsers().find(function(x){return x.id===uid;});
                if(!u)return;
                if(confirm('"'+u.name+'" ni o\'chirish?')){
                    localStorage.setItem(USERS_KEY, JSON.stringify(getUsers().filter(function(x){return x.id!==uid;})));
                    if(u.phone){localStorage.setItem(LISTINGS_KEY,JSON.stringify(getListings().filter(function(l){return!(l&&l.ownerPhone&&l.ownerPhone===u.phone);})));}
                    localStorage.removeItem("qoshni_favorites_u_"+uid);
                    toast("O'chirildi."); refreshStats(); renderTab(currentTab);
                }
            };
        });
    }
    function bindUserSearch(){var i=$("userSearch");if(!i)return;var d;i.oninput=function(){clearTimeout(d);var v=this.value;d=setTimeout(function(){renderUsers(v);},200);};}

    /* ============ LISTINGS ============ */
    function renderListings(filter) {
        var listings = getListings();
        var c = $("adminContent");
        if(filter){var q=filter.toLowerCase();listings=listings.filter(function(l){return(l.title&&l.title.toLowerCase().indexOf(q)>=0)||(l.category&&l.category.toLowerCase().indexOf(q)>=0);});}
        var h = '<div class="admin-toolbar"><div class="admin-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.25" y2="16.25"/></svg><input type="text" id="listSearch" placeholder="Qidirish..." value="'+esc(filter||'')+'"></div><button class="admin-add-btn" id="addListBtn">+ Yangi e\'lon</button></div>';
        if(!listings.length){h+='<div class="admin-empty"><p>E\'lonlar yo\'q.</p></div>';c.innerHTML=h;bindListSearch();bindAddList();return;}
        h+='<table class="admin-table"><thead><tr><th>Nomi</th><th>Narx</th><th>Manzil</th><th>Egasi</th><th>Sana</th><th></th></tr></thead><tbody>';
        listings.forEach(function(l,i){
            var own="Noma'lum";
            if(l.ownerPhone){var o=getUsers().find(function(u){return u.phone===l.ownerPhone;});own=o?esc(o.name):esc(fmtPhone(l.ownerPhone));}
            var per=l.period==="soat"?"/ soat":"/ kun";
            h+='<tr><td><b>'+esc(l.title||"Nomsiz")+'</b> <span class="listing-category" style="margin-left:4px">'+esc(l.category||"Boshqa")+'</span></td><td class="listing-price">'+priceFmt(l.price)+' so\'m <span style="color:var(--text-muted);font-size:12px">'+per+'</span></td><td style="color:var(--text-secondary);font-size:13px">'+esc(l.location||"—")+'</td><td style="color:var(--text-secondary)">'+own+'</td><td style="color:var(--text-muted);font-size:13px">'+fmtDate(l.createdAt)+'</td><td><button class="admin-action-btn" data-del-l="'+i+'" title="O\'chirish"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button></td></tr>';
        });
        h+='</tbody></table>';
        c.innerHTML=h;
        bindListSearch();bindAddList();
        document.querySelectorAll("[data-del-l]").forEach(function(b){
            b.onclick=function(){
                var idx=parseInt(this.dataset.delL,10);var ls=getListings();var l=ls[idx];if(!l)return;
                if(confirm('"'+(l.title||"Nomsiz")+'" ni o\'chirish?')){
                    ls.splice(idx,1);localStorage.setItem(LISTINGS_KEY,JSON.stringify(ls));
                    toast("O'chirildi.");refreshStats();renderTab(currentTab);
                }
            };
        });
    }
    function bindListSearch(){var i=$("listSearch");if(!i)return;var d;i.oninput=function(){clearTimeout(d);var v=this.value;d=setTimeout(function(){renderListings(v);},200);};}

    /* ADD LISTING */
    function bindAddList(){
        var b=$("addListBtn");if(!b)return;
        b.onclick=function(){showAddForm();};
    }
    function showAddForm(){
        var cats=getCategories();var opts=cats.map(function(c){return '<option>'+esc(c)+'</option>';}).join("");
        var ov=document.createElement("div");ov.className="admin-confirm-overlay";
        ov.innerHTML=
        '<div class="admin-add-modal">'+
            '<div class="admin-add-header">'+
                '<h3>Yangi e\'lon qo\'shish</h3>'+
                '<button class="modal-close-btn" onclick="this.closest(\'.admin-confirm-overlay\').remove()" aria-label="Yopish">'+
                    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'+
                '</button>'+
            '</div>'+
            '<form id="addForm" class="admin-add-form">'+

                /* Rasm yuklash */
                '<div class="admin-upload-area" id="uploadArea">'+
                    '<input type="file" id="aFileInput" accept="image/*" style="display:none">'+
                    '<div class="upload-placeholder" id="uploadPlaceholder">'+
                        '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>'+
                        '<p>Rasmni bosing yoki tashlang</p>'+
                        '<span>JPG, PNG — maks. 2MB</span>'+
                    '</div>'+
                    '<div class="upload-preview hidden" id="uploadPreview">'+
                        '<img id="uploadImg" src="" alt="Rasm">'+
                        '<button type="button" class="upload-remove" id="uploadRemove">✕</button>'+
                    '</div>'+
                '</div>'+

                /* Sarlavha */
                '<div class="admin-field">'+
                    '<label>Sarlavha *</label>'+
                    '<input class="auth-input" id="aTitle" required maxlength="80" placeholder="Masalan: MacBook Pro 14">'+
                '</div>'+

                /* Narx + Davr */
                '<div class="admin-field-row">'+
                    '<div class="admin-field">'+
                        '<label>Narx (so\'m) *</label>'+
                        '<input class="auth-input" id="aPrice" type="number" min="0" required placeholder="200000">'+
                    '</div>'+
                    '<div class="admin-field">'+
                        '<label>Davr</label>'+
                        '<select class="auth-input" id="aPeriod">'+
                            '<option value="kun">/ kun</option>'+
                            '<option value="soat">/ soat</option>'+
                        '</select>'+
                    '</div>'+
                '</div>'+

                /* Kategoriya + Manzil */
                '<div class="admin-field-row">'+
                    '<div class="admin-field">'+
                        '<label>Kategoriya *</label>'+
                        '<select class="auth-input" id="aCat">'+opts+'</select>'+
                    '</div>'+
                    '<div class="admin-field">'+
                        '<label>Manzil *</label>'+
                        '<input class="auth-input" id="aLocation" required maxlength="60" placeholder="Toshkent, Yunusobod">'+
                    '</div>'+
                '</div>'+

                /* Telefon */
                '<div class="admin-field">'+
                    '<label>Telefon *</label>'+
                    '<input class="auth-input" id="aPhone" required maxlength="19" placeholder="+998 90 123 45 67">'+
                '</div>'+

                /* Tavsif */
                '<div class="admin-field">'+
                    '<label>Tavsif</label>'+
                    '<textarea class="auth-input" id="aDesc" rows="3" maxlength="500" placeholder="Holati, xususiyatlari, qo\'shimcha ma\'lumot..." style="resize:vertical"></textarea>'+
                '</div>'+

                /* Tugmalar */
                '<div class="admin-add-actions">'+
                    '<button type="button" class="admin-confirm-cancel" onclick="this.closest(\'.admin-confirm-overlay\').remove()">Bekor qilish</button>'+
                    '<button type="submit" class="admin-add-submit">✓ E\'lonni joylash</button>'+
                '</div>'+
            '</form>'+
        '</div>';

        document.body.appendChild(ov);
        ov.onclick=function(e){if(e.target===ov)ov.remove();};

        /* === Rasm yuklash mantiqi === */
        var fileInput=$("aFileInput");
        var uploadArea=$("uploadArea");
        var placeholder=$("uploadPlaceholder");
        var preview=$("uploadPreview");
        var uploadImg=$("uploadImg");
        var removeBtn=$("uploadRemove");
        var uploadedData="";

        uploadArea.onclick=function(){fileInput.click();};

        fileInput.onchange=function(){
            var file=this.files[0];
            if(!file)return;
            if(file.size>2*1024*1024){toast("Rasm 2MB dan katta bo'lmasligi kerak.");return;}
            if(!file.type.match(/^image\/.*$/)){toast("Faqat rasm fayllari qabul qilinadi.");return;}
            var reader=new FileReader();
            reader.onload=function(e){
                uploadedData=e.target.result;
                uploadImg.src=uploadedData;
                placeholder.classList.add("hidden");
                preview.classList.remove("hidden");
            };
            reader.readAsDataURL(file);
        };

        removeBtn.onclick=function(e){
            e.stopPropagation();
            uploadedData="";
            fileInput.value="";
            uploadImg.src="";
            placeholder.classList.remove("hidden");
            preview.classList.add("hidden");
        };

        /* Drag & Drop */
        uploadArea.ondragover=function(e){e.preventDefault();uploadArea.classList.add("dragover");};
        uploadArea.ondragleave=function(){uploadArea.classList.remove("dragover");};
        uploadArea.ondrop=function(e){
            e.preventDefault();uploadArea.classList.remove("dragover");
            var file=e.dataTransfer.files[0];
            if(file&&file.type.match(/^image\/.*$/)){
                var dt=new DataTransfer();dt.items.add(file);fileInput.files=dt.files;fileInput.onchange();
            }
        };

        /* === Form saqlash === */
        $("addForm").onsubmit=function(e){
            e.preventDefault();
            var t=$("aTitle").value.trim(),p=parseInt($("aPrice").value,10)||0;
            if(!t){toast("Sarlavha kiriting.");return;}
            if(p<=0){toast("Narxni kiriting.");return;}
            var loc=$("aLocation").value.trim();
            if(!loc){toast("Manzilni kiriting.");return;}
            var ph=$("aPhone").value.replace(/\D/g,"");
            if(ph.length===9)ph="998"+ph;
            if(ph.length!==12||ph.indexOf("998")!==0){toast("Telefon noto'g'ri.");return;}
            var item={
                id:"l-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8),
                title:t,
                category:$("aCat").value,
                price:p,
                period:$("aPeriod").value,
                visual:"box",
                image:uploadedData||"",
                location:loc,
                description:($("aDesc")&&$("aDesc").value.trim())||"",
                ownerPhone:ph,
                createdAt:Date.now()
            };
            var ls=getListings();ls.push(item);localStorage.setItem(LISTINGS_KEY,JSON.stringify(ls));
            ov.remove();toast('"'+t.slice(0,40)+'" e\'loni qo\'shildi!');refreshStats();renderTab(currentTab);
        };
        setTimeout(function(){$("aTitle").focus();},60);
    }

    /* ============ CATEGORIES ============ */
    function renderCats(){
        var cats=getCategories();var ls=getListings();var c=$("adminContent");
        var h='<div class="admin-categories-list">';
        cats.forEach(function(cat,i){
            var cnt=ls.filter(function(l){return l&&l.category&&l.category.toLowerCase()===cat.toLowerCase();}).length;
            h+='<div class="admin-category-item"><div><span class="admin-category-name">'+esc(cat)+'</span><span class="admin-category-count"> ('+cnt+')</span></div><button class="admin-action-btn" data-del-c="'+i+'" title="O\'chirish"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button></div>';
        });
        h+='</div><div class="admin-add-category"><input type="text" id="newCatInput" placeholder="Yangi kategoriya..."><button class="admin-add-btn" id="addCatBtn">+ Qo\'shish</button></div>';
        c.innerHTML=h;
        $("addCatBtn").onclick=function(){
            var n=$("newCatInput").value.trim();if(!n)return;
            if(cats.some(function(c){return c.toLowerCase()===n.toLowerCase();})){toast("Mavjud.");return;}
            cats.push(n);saveCategories(cats);$("newCatInput").value="";toast('"'+n+'" qo\'shildi.');renderCats();
        };
        $("newCatInput").onkeydown=function(e){if(e.key==="Enter")$("addCatBtn").click();};
        document.querySelectorAll("[data-del-c]").forEach(function(b){
            b.onclick=function(){
                var i=parseInt(this.dataset.delC,10);var nm=cats[i];if(!nm)return;
                if(confirm('"'+nm+'" ni o\'chirish?')){cats.splice(i,1);saveCategories(cats);toast("O'chirildi.");renderCats();}
            };
        });
    }

    /* ============ LOGIN LOG ============ */
    function logLogin(pass, ok){
        var logs=safeJSON(localStorage.getItem(ADMIN_LOG_KEY),[]);
        logs.unshift({password:pass,success:ok,time:Date.now()});
        if(logs.length>100)logs=logs.slice(0,100);
        localStorage.setItem(ADMIN_LOG_KEY,JSON.stringify(logs));
    }
    function renderLog(){
        var logs=safeJSON(localStorage.getItem(ADMIN_LOG_KEY),[]);var c=$("adminContent");
        var h='<div class="admin-toolbar"><div class="admin-search" style="flex:1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.25" y2="16.25"/></svg><input type="text" id="logSearch" placeholder="Qidirish..."></div><button class="admin-add-btn" id="clearLogBtn" style="background:#EF4444">Tozalash</button></div>';
        if(!logs.length){h+='<div class="admin-empty"><p>Yozuvlar yo\'q.</p></div>';c.innerHTML=h;return;}
        h+='<table class="admin-table"><thead><tr><th>Vaqt</th><th>Kiritilgan parol</th><th>Holat</th></tr></thead><tbody>';
        logs.forEach(function(l){
            var s=l.success?'<span style="color:#22C55E;font-weight:600">✓ Muvaffaqiyatli</span>':'<span style="color:#EF4444;font-weight:600">✗ Xato</span>';
            var t=new Date(l.time).toLocaleString("uz-UZ",{year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit"});
            h+='<tr><td style="color:var(--text-muted);font-size:13px">'+esc(t)+'</td><td><code style="background:rgba(255,255,255,0.06);padding:3px 8px;border-radius:6px">'+esc(l.password)+'</code></td><td>'+s+'</td></tr>';
        });
        h+='</tbody></table>';
        c.innerHTML=h;
        $("clearLogBtn").onclick=function(){if(confirm("Hammasini o'chirish?")){localStorage.removeItem(ADMIN_LOG_KEY);toast("Tozalandi.");renderLog();}};
    }

    /* ============ INIT ============ */
    $("adminLoginForm").onsubmit = function(e) {
        e.preventDefault();
        var pass = $("adminPassword").value;
        if (!pass) { $("adminLoginError").textContent="Parolni kiriting."; $("adminLoginError").classList.remove("hidden"); return; }
        if (pass === ADMIN_PASS) {
            logLogin(pass, true);
            doLogin();
            showDash();
            toast("Xush kelibsiz!");
        } else {
            logLogin(pass, false);
            $("adminLoginError").textContent="Noto'g'ri parol!";
            $("adminLoginError").classList.remove("hidden");
        }
    };

    document.querySelectorAll(".admin-tab").forEach(function(tab) {
        tab.onclick = function() { renderTab(this.dataset.tab); };
    });

    if (isLoggedIn()) { showDash(); } else { showLogin(); }

    /* Chiqish tugmasi */
    var logoutBtn = $("adminLogoutBtn");
    if (logoutBtn) {
        logoutBtn.onclick = function () {
            if (confirm("Admin paneldan chiqishni xohlaysizmi?")) {
                doLogout();
                showLogin();
                toast("Tizimdan chiqdingiz.");
            }
        };
    }

})();
