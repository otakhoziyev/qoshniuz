/* =====================================================
   QOSHNI UZZ — PROFIL VA AUTENTIFIKATSIYA MODULI
   Ro'yxatdan o'tish, Kirish, Profil boshqaruvi
   Ma'lumotlar brauzer localStorage'ida saqlanadi.
===================================================== */

(function () {
    "use strict";

    /* ================= STORAGE KEYS ================= */

    var USERS_KEY = "qoshni_users";
    var SESSION_KEY = "qoshni_session";
    var LISTINGS_KEY = "qoshni_listings";
    var GUEST_FAVS_KEY = "qoshni_favorites";      // mehmonlar uchun
    var LOCK_KEY = "qoshni_auth_lock";            // brute-force holati

    /* ================= TARJIMALAR ================= */

    var ptDict = {
        uz: {
            login_tab: "Kirish",
            register_tab: "Ro\u02BByxatdan o\u02BBtish",
            auth_title_login: "Hisobingizga kirish",
            auth_title_register: "Yangi hisob yaratish",
            field_name: "Ism va familiya",
            field_phone: "Telefon raqam",
            field_city: "Shahar",
            field_password: "Parol",
            ph_name: "Masalan: Ali Valiyev",
            ph_phone: "+998 90 123 45 67",
            ph_password: "Kamida 6 belgi",
            btn_login: "Kirish",
            btn_register: "Ro\u02BByxatdan o\u02BBtish",
            btn_open_auth: "Kirish",
            err_name_short: "Ism kamida 3 belgidan iborat bo\u02BBlishi kerak.",
            err_phone: "Telefon raqam noto\u02BBg\u02BBri. Masalan: +998 90 123 45 67",
            err_pass_short: "Parol kamida 6 belgi bo\u02BBlishi kerak.",
            err_user_exists: "Bu raqam allaqachon ro\u02BByxatdan o\u02BBtgan. Kirishni bering.",
            err_login_generic: "Telefon yoki parol noto\u02BBg\u02BBri.",
            err_locked: "Juda ko\u02BBp muvaffaqiyatsiz urinish. {sec} soniyadan so\u02BBng qayta urinib ko\u02BBring.",
            ok_registered: "Hisob yaratildi! Xush kelibsiz",
            ok_logged_in: "Tizimga kirdingiz",
            ok_logged_out: "Tizimdan chiqdingiz",
            ok_saved: "Ma'lumotlar saqlandi",
            menu_profile: "Profilim",
            menu_logout: "Chiqish",
            profile_title: "Mening profilim",
            edit_btn: "Tahrirlash",
            cancel_btn: "Bekor qilish",
            save_btn: "Saqlash",
            member_since: "A\u02BBzo bo\u02BBlgan:",
            stat_listings: "E\u02BClonlar",
            stat_favorites: "Sevimlilar",
            tab_listings: "E\u02BClonlarim",
            tab_favorites: "Sevimlilar",
            empty_listings: "Hozircha e\u02BClonlaringiz yo\u02BBq.",
            empty_favorites: "Sevimlilar ro\u02BByxati bo\u02BBsh.",
            remove_item: "Olib tashlash",
            city_other: "Boshqa"
        },
        ru: {
            login_tab: "\u0412\u043E\u0439\u0442\u0438",
            register_tab: "\u0420\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u044F",
            auth_title_login: "\u0412\u0445\u043E\u0434 \u0432 \u0430\u043A\u043A\u0430\u0443\u043D\u0442",
            auth_title_register: "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0430\u043A\u043A\u0430\u0443\u043D\u0442",
            field_name: "\u0418\u043C\u044F \u0438 \u0444\u0430\u043C\u0438\u043B\u0438\u044F",
            field_phone: "\u041D\u043E\u043C\u0435\u0440 \u0442\u0435\u043B\u0435\u0444\u043E\u043D\u0430",
            field_city: "\u0413\u043E\u0440\u043E\u0434",
            field_password: "\u041F\u0430\u0440\u043E\u043B\u044C",
            ph_name: "\u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440: \u0410\u043B\u0438 \u0412\u0430\u043B\u0438\u0435\u0432",
            ph_phone: "+998 90 123 45 67",
            ph_password: "\u041C\u0438\u043D\u0438\u043C\u0443\u043C 6 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432",
            btn_login: "\u0412\u043E\u0439\u0442\u0438",
            btn_register: "\u0420\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u044F",
            btn_open_auth: "\u0412\u043E\u0439\u0442\u0438",
            err_name_short: "\u0418\u043C\u044F \u0434\u043E\u043B\u0436\u043D\u043E \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043C\u0438\u043D\u0438\u043C\u0443\u043C 3 \u0441\u0438\u043C\u0432\u043E\u043B\u0430.",
            err_phone: "\u041D\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u043D\u043E\u043C\u0435\u0440. \u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440: +998 90 123 45 67",
            err_pass_short: "\u041F\u0430\u0440\u043E\u043B\u044C \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u043C\u0438\u043D\u0438\u043C\u0443\u043C 6 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432.",
            err_user_exists: "\u042D\u0442\u043E\u0442 \u043D\u043E\u043C\u0435\u0440 \u0443\u0436\u0435 \u0437\u0430\u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0438\u0440\u043E\u0432\u0430\u043D. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0432\u043E\u0439\u0442\u0438.",
            err_login_generic: "\u041D\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u0442\u0435\u043B\u0435\u0444\u043E\u043D \u0438\u043B\u0438 \u043F\u0430\u0440\u043E\u043B\u044C.",
            err_locked: "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E \u043D\u0435\u0443\u0434\u0430\u0447\u043D\u044B\u0445 \u043F\u043E\u043F\u044B\u0442\u043E\u043A. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 {sec} \u0441\u0435\u043A.",
            ok_registered: "\u0410\u043A\u043A\u0430\u0443\u043D\u0442 \u0441\u043E\u0437\u0434\u0430\u043D! \u0414\u043E\u0431\u0440\u043E \u043F\u043E\u0436\u0430\u043B\u043E\u0432\u0430\u0442\u044C",
            ok_logged_in: "\u0412\u044B \u0432\u043E\u0448\u043B\u0438 \u0432 \u0441\u0438\u0441\u0442\u0435\u043C\u0443",
            ok_logged_out: "\u0412\u044B \u0432\u044B\u0448\u043B\u0438 \u0438\u0437 \u0441\u0438\u0441\u0442\u0435\u043C\u044B",
            ok_saved: "\u0414\u0430\u043D\u043D\u044B\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u044B",
            menu_profile: "\u041C\u043E\u0439 \u043F\u0440\u043E\u0444\u0438\u043B\u044C",
            menu_logout: "\u0412\u044B\u0439\u0442\u0438",
            profile_title: "\u041C\u043E\u0439 \u043F\u0440\u043E\u0444\u0438\u043B\u044C",
            edit_btn: "\u0420\u0435\u0434\u0430\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
            cancel_btn: "\u041E\u0442\u043C\u0435\u043D\u0430",
            save_btn: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C",
            member_since: "\u0421 \u043D\u0430\u0441 \u0441:",
            stat_listings: "\u041E\u0431\u044A\u044F\u0432\u043B\u0435\u043D\u0438\u044F",
            stat_favorites: "\u0418\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435",
            tab_listings: "\u041C\u043E\u0438 \u043E\u0431\u044A\u044F\u0432\u043B\u0435\u043D\u0438\u044F",
            tab_favorites: "\u0418\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435",
            empty_listings: "\u0423 \u0432\u0430\u0441 \u043F\u043E\u043A\u0430 \u043D\u0435\u0442 \u043E\u0431\u044A\u044F\u0432\u043B\u0435\u043D\u0438\u0439.",
            empty_favorites: "\u0421\u043F\u0438\u0441\u043E\u043A \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0433\u043E \u043F\u0443\u0441\u0442.",
            remove_item: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C",
            city_other: "\u0414\u0440\u0443\u0433\u043E\u0435"
        }
    };

    var CITIES = ["Toshkent", "Samarqand", "Buxoro", "Andijon", "Farg\u02BBona", "Namangan", "Nukus", "Qarshi", "Urganch", "Jizzax", "Termiz", "Navoiy", "Guliston"];

    /* ================= YORDAMCHILAR ================= */

    function pt(key) {
        var lang = localStorage.getItem("qoshni_lang") || "uz";
        var dict = ptDict[lang] || ptDict.uz;
        return dict[key] || ptDict.uz[key] || key;
    }

    function safeJSONParse(raw, fallback) {
        if (!raw) return fallback;
        try {
            var parsed = JSON.parse(raw);
            return parsed === null || parsed === undefined ? fallback : parsed;
        } catch (err) {
            return fallback;
        }
    }

    function escapeHTML(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function $(id) { return document.getElementById(id); }

    function digitsOnly(s) { return String(s || "").replace(/\D/g, ""); }

    /* +998 90 123 45 67 -> "998901234567" */
    function normalizePhone(input) {
        var d = digitsOnly(input);
        if (d.length === 9) d = "998" + d;
        if (d.length !== 12 || d.indexOf("998") !== 0) return null;
        return d;
    }

    /* "998901234567" -> "+998 90 123 45 67" */
    function formatPhone(p) {
        if (!p || p.length !== 12) return p || "";
        return "+" + p.slice(0, 3) + " " + p.slice(3, 5) + " " + p.slice(5, 8) + " " + p.slice(8, 10) + " " + p.slice(10);
    }

    /* ================= PAROL KRIPTOGRAFIYASI =================
       1-usul: PBKDF2-SHA256, 120 000 iteratsiya + tasodifiy tuz (crypto.subtle)
       Fallback: SHA-256 yo'q bo'lsa — eski v1 hash (faqat eski brauzerlar).
       Eslatma: backend yo'q, bu himoya localStorage o'qilishiga qarshi. */

    var PBKDF2_ITERATIONS = 120000;

    function bytesToHex(bytes) {
        var hex = "";
        for (var i = 0; i < bytes.length; i++) hex += ("0" + bytes[i].toString(16)).slice(-2);
        return hex;
    }

    function hexToBytes(hex) {
        var out = new Uint8Array(hex.length / 2);
        for (var i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
        return out;
    }

    function randomSaltHex() {
        var bytes = new Uint8Array(16);
        if (window.crypto && window.crypto.getRandomValues) {
            window.crypto.getRandomValues(bytes);
        } else {
            for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
        }
        return bytesToHex(bytes);
    }

    /* Doimiy vaqtli taqqoslash (timing attack'ga qarshi) */
    function timingSafeEq(a, b) {
        if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
        var diff = 0;
        for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
        return diff === 0;
    }

    function subtleAvailable() {
        return !!(window.crypto && window.crypto.subtle && window.TextEncoder);
    }

    function pbkdf2Hex(password, saltBytes, iterations) {
        var enc = new TextEncoder();
        return window.crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"])
            .then(function (key) {
                return window.crypto.subtle.deriveBits(
                    { name: "PBKDF2", hash: "SHA-256", salt: saltBytes, iterations: iterations },
                    key,
                    256
                );
            })
            .then(function (bits) { return bytesToHex(new Uint8Array(bits)); })
            ["catch"](function () { return null; });
    }

    /* Eski zaif format — faqat migratsiya uchun ishlatiladi */
    function legacyHash(password) {
        var str = "q0shn1::" + password + "::salt";
        var h1 = 5381, h2 = 52711;
        for (var i = 0; i < str.length; i++) {
            var c = str.charCodeAt(i);
            h1 = ((h1 << 5) - h1 + c) | 0;
            h2 = ((h2 << 7) - h2 + c) | 0;
        }
        return "v1." + Math.abs(h1).toString(36) + "." + Math.abs(h2).toString(36);
    }

    /* Yangi parol yozuvi: "pbkdf2.<iter>.<salt>.<hash>" */
    function makePasswordRecord(password) {
        var salt = randomSaltHex();
        if (!subtleAvailable()) return Promise.resolve(legacyHash(password));
        return pbkdf2Hex(password, hexToBytes(salt), PBKDF2_ITERATIONS).then(function (hex) {
            if (!hex) return legacyHash(password);
            return "pbkdf2." + PBKDF2_ITERATIONS + "." + salt + "." + hex;
        });
    }

    /* Parolni tekshirish: Promise<boolean> */
    function verifyPassword(user, password) {
        var stored = String(user.passHash || "");

        if (stored.indexOf("pbkdf2.") === 0 && subtleAvailable()) {
            var parts = stored.split(".");
            var iter = parseInt(parts[1], 10);
            var salt = parts[2];
            var target = parts[3];
            if (!iter || !salt || !target || !/^[0-9a-f]+$/i.test(salt)) return Promise.resolve(false);
            return pbkdf2Hex(password, hexToBytes(salt), iter).then(function (hex) {
                return !!hex && timingSafeEq(hex, target);
            });
        }

        if (stored.indexOf("v1.") === 0) {
            return Promise.resolve(stored === legacyHash(password));
        }

        return Promise.resolve(false);
    }

    /* Eski v1 hash'ni muvaffaqiyatli kirishdan keyin PBKDF2 ga ko'chirish */
    function upgradePasswordRecord(userId, password) {
        makePasswordRecord(password).then(function (rec) {
            if (rec.indexOf("pbkdf2.") !== 0) return;
            var users = getUsers().map(function (u) {
                if (u.id === userId) u.passHash = rec;
                return u;
            });
            saveUsers(users);
        });
    }

    function getUsers() { return safeJSONParse(localStorage.getItem(USERS_KEY), []); }
    function saveUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }

    /* Har bir foydalanuvchining sevimlilari alohida kalitda (privacy) */
    function favsKey() {
        var uid = getSessionUserId();
        return uid ? "qoshni_favorites_u_" + uid : GUEST_FAVS_KEY;
    }

    /* ================= BRUTE-FORCE HIMoyASI =================
       10 daqiqa ichida 5 xato urinish -> 5 daqiqaga blok. */

    var LOCK_MAX_FAILS = 5;
    var LOCK_WINDOW_MS = 10 * 60 * 1000;
    var LOCK_DURATION_MS = 5 * 60 * 1000;

    function getLockState() {
        var s = safeJSONParse(localStorage.getItem(LOCK_KEY), null);
        if (!s || typeof s !== "object") return { fails: 0, windowStart: 0, lockedUntil: 0 };
        return {
            fails: parseInt(s.fails, 10) || 0,
            windowStart: parseInt(s.windowStart, 10) || 0,
            lockedUntil: parseInt(s.lockedUntil, 10) || 0
        };
    }

    function lockRemainingSeconds() {
        var left = Math.ceil((getLockState().lockedUntil - Date.now()) / 1000);
        return left > 0 ? left : 0;
    }

    function recordFailedLogin() {
        var s = getLockState();
        var now = Date.now();
        if (now - s.windowStart > LOCK_WINDOW_MS) { s.fails = 0; s.windowStart = now; }
        s.fails++;
        if (s.fails >= LOCK_MAX_FAILS) s.lockedUntil = now + LOCK_DURATION_MS;
        localStorage.setItem(LOCK_KEY, JSON.stringify(s));
    }

    function clearFailedLogins() {
        localStorage.removeItem(LOCK_KEY);
    }

    function getSessionUserId() {
        var session = safeJSONParse(localStorage.getItem(SESSION_KEY), null);
        return session && session.userId ? session.userId : null;
    }

    function currentUser() {
        var id = getSessionUserId();
        if (!id) return null;
        var found = getUsers().filter(function (u) { return u.id === id; });
        return found.length ? found[0] : null;
    }

    function avatarHue(name) {
        var h = 0;
        var s = String(name || "?");
        for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
        return h;
    }

    /* ================= TOAST ================= */

    var toastTimer = null;

    function showToast(message) {
        var toast = $("qToast");
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("show");
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2800);
    }

    /* ================= HEADER (PROFIL TUGMASI) ================= */

    function renderHeader() {
        var area = $("profileArea");
        if (!area) return;
        var user = currentUser();

        if (!user) {
            area.innerHTML =
                '<button class="auth-open-btn" data-action="open-auth">' +
                    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                        '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>' +
                        '<circle cx="12" cy="7" r="4"></circle>' +
                    '</svg>' +
                    '<span class="auth-open-label">' + escapeHTML(pt("btn_open_auth")) + '</span>' +
                '</button>';
            return;
        }

        var initial = escapeHTML((user.name || "?").trim().charAt(0).toUpperCase());
        var hue = avatarHue(user.name);

        area.innerHTML =
            '<div class="profile-dropdown" id="profileDropdown">' +
                '<div class="pd-head">' +
                    '<span class="avatar pd-avatar" style="--hue:' + hue + '">' + initial + '</span>' +
                    '<div class="pd-id">' +
                        '<strong>' + escapeHTML(user.name) + '</strong>' +
                        '<span>' + escapeHTML(formatPhone(user.phone)) + '</span>' +
                    '</div>' +
                '</div>' +
                '<div class="pd-body">' +
                    '<button class="pd-item" data-action="open-profile">' +
                        '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"></path></svg>' +
                        '<span>' + escapeHTML(pt("menu_profile")) + '</span>' +
                    '</button>' +
                    '<button class="pd-item danger" data-action="logout">' +
                        '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>' +
                        '<span>' + escapeHTML(pt("menu_logout")) + '</span>' +
                    '</button>' +
                '</div>' +
            '</div>' +
            '<button class="profile-btn" data-action="toggle-dropdown">' +
                '<span class="avatar" style="--hue:' + hue + '">' + initial + '</span>' +
                '<span class="profile-name">' + escapeHTML(user.name.split(" ")[0]) + '</span>' +
                '<svg class="chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
            '</button>';
    }

    function closeDropdown() {
        var dd = $("profileDropdown");
        if (dd) dd.classList.remove("show");
    }

    /* ================= AUTH MODAL ================= */

    function ensureAuthModal() {
        if ($("authModal")) return;

        var wrap = document.createElement("div");
        wrap.className = "product-modal-overlay";
        wrap.id = "authModal";
        wrap.innerHTML =
            '<div class="product-modal auth-modal">' +
                '<button class="modal-close-btn" data-action="close-auth" aria-label="Yopish">' +
                    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
                '</button>' +

                '<div class="auth-body">' +
                    '<a href="#" class="logo auth-logo">Qoshni <span>Uzz</span></a>' +
                    '<h2 class="auth-title" id="authTitle"></h2>' +
                    '<p class="auth-subtitle">Davom etish uchun hisobingizdan foydalaning.</p>' +

                    '<div class="auth-tabs">' +
                        '<button type="button" class="auth-tab active" id="tabLogin" data-action="show-login"></button>' +
                        '<button type="button" class="auth-tab" id="tabRegister" data-action="show-register"></button>' +
                    '</div>' +

                    '<form class="auth-form" id="loginForm" novalidate>' +
                        '<label class="field-label" for="loginPhone"></label>' +
                        '<input class="auth-input" type="tel" id="loginPhone" maxlength="19" autocomplete="tel">' +
                        '<label class="field-label" for="loginPass"></label>' +
                        '<input class="auth-input" type="password" id="loginPass" maxlength="128" autocomplete="current-password">' +
                        '<button type="submit" class="btn-primary-full" id="loginSubmit"></button>' +
                    '</form>' +

                    '<form class="auth-form hidden" id="registerForm" novalidate>' +
                        '<label class="field-label" for="regName"></label>' +
                        '<input class="auth-input" type="text" id="regName" maxlength="60" autocomplete="name">' +
                        '<label class="field-label" for="regPhone"></label>' +
                        '<input class="auth-input" type="tel" id="regPhone" maxlength="19" autocomplete="tel">' +
                        '<label class="field-label" for="regCity"></label>' +
                        '<select class="auth-input" id="regCity"></select>' +
                        '<label class="field-label" for="regPass"></label>' +
                        '<input class="auth-input" type="password" id="regPass" maxlength="128" autocomplete="new-password">' +
                        '<button type="submit" class="btn-primary-full" id="registerSubmit"></button>' +
                    '</form>' +

                    '<div class="form-error hidden" id="authError"></div>' +
                    '<p class="auth-note">Ma\u02BClumotlar faqat shu brauzerda saqlanadi.</p>' +
                '</div>' +
            '</div>';

        document.body.appendChild(wrap);

        wrap.addEventListener("click", function (e) {
            if (e.target === wrap) closeAuthModal();
        });

        $("loginForm").addEventListener("submit", function (e) {
            e.preventDefault();
            handleLogin();
        });

        $("registerForm").addEventListener("submit", function (e) {
            e.preventDefault();
            handleRegister();
        });
    }

    function applyAuthTexts(mode) {
        $("tabLogin").textContent = pt("login_tab");
        $("tabRegister").textContent = pt("register_tab");
        $("authTitle").textContent = mode === "register" ? pt("auth_title_register") : pt("auth_title_login");

        $("loginPhone").placeholder = pt("ph_phone");
        $("loginPass").placeholder = pt("ph_password");
        $("loginSubmit").textContent = pt("btn_login");
        document.querySelector('label[for="loginPhone"]').textContent = pt("field_phone");
        document.querySelector('label[for="loginPass"]').textContent = pt("field_password");

        $("regName").placeholder = pt("ph_name");
        $("regPhone").placeholder = pt("ph_phone");
        $("regPass").placeholder = pt("ph_password");
        $("registerSubmit").textContent = pt("btn_register");
        document.querySelector('label[for="regName"]').textContent = pt("field_name");
        document.querySelector('label[for="regPhone"]').textContent = pt("field_phone");
        document.querySelector('label[for="regCity"]').textContent = pt("field_city");
        document.querySelector('label[for="regPass"]').textContent = pt("field_password");
    }

    function showAuthTab(mode) {
        var isLogin = mode !== "register";
        $("tabLogin").classList.toggle("active", isLogin);
        $("tabRegister").classList.toggle("active", !isLogin);
        $("loginForm").classList.toggle("hidden", !isLogin);
        $("registerForm").classList.toggle("hidden", isLogin);
        hideAuthError();
        applyAuthTexts(mode);
    }

    function openAuthModal(mode) {
        ensureAuthModal();
        showAuthTab(mode || "login");
        fillCitySelect($("regCity"), "");
        $("authModal").classList.add("show");
        document.body.style.overflow = "hidden";
        setTimeout(function () {
            (mode === "register" ? $("regName") : $("loginPhone")).focus();
        }, 60);
    }

    /* Shahar <select> ni CITIES ro'yxati bilan to'ldirish */
    function fillCitySelect(selectEl, selected) {
        if (!selectEl) return;
        selectEl.innerHTML = CITIES.map(function (c) {
            return '<option value="' + c + '"' + (c === selected ? " selected" : "") + '>' + escapeHTML(c) + '</option>';
        }).join("") + '<option value=""' + (!selected ? " selected" : "") + '>' + escapeHTML(pt("city_other")) + '</option>';
    }

    function closeAuthModal() {
        var modal = $("authModal");
        if (!modal) return;
        modal.classList.remove("show");
        document.body.style.overflow = "";
        hideAuthError();
    }

    function showAuthError(msg) {
        var box = $("authError");
        box.textContent = msg;
        box.classList.remove("hidden");
    }

    function hideAuthError() {
        var box = $("authError");
        if (box) { box.textContent = ""; box.classList.add("hidden"); }
    }

    /* ================= REGISTER / LOGIN / LOGOUT ================= */

    function setAuthBusy(busy) {
        var loginBtn = $("loginSubmit");
        var regBtn = $("registerSubmit");
        if (loginBtn) loginBtn.disabled = busy;
        if (regBtn) regBtn.disabled = busy;
    }

    function authChanged() {
        /* Sessiya o'zgarganda boshqa modullarga xabar (sevimlilar kaliti almashadi) */
        document.dispatchEvent(new CustomEvent("qoshni:favorites-updated"));
    }

    function handleRegister() {
        var name = $("regName").value.trim().slice(0, 60);
        var phoneRaw = $("regPhone").value.trim();
        var city = $("regCity").value;
        var pass = $("regPass").value;

        if (name.length < 3) return showAuthError(pt("err_name_short"));
        var phone = normalizePhone(phoneRaw);
        if (!phone) return showAuthError(pt("err_phone"));
        if (pass.length < 6) return showAuthError(pt("err_pass_short"));

        var left = lockRemainingSeconds();
        if (left > 0) return showAuthError(pt("err_locked").replace("{sec}", left));

        var users = getUsers();
        if (!Array.isArray(users)) users = [];
        var exists = users.some(function (u) { return u && u.phone === phone; });
        if (exists) return showAuthError(pt("err_user_exists"));

        setAuthBusy(true);

        makePasswordRecord(pass).then(function (passRecord) {
            var user = {
                id: "u-" + Date.now().toString(36) + "-" + randomSaltHex().slice(0, 8),
                name: name,
                phone: phone,
                passHash: passRecord,
                city: city,
                createdAt: Date.now()
            };
            users.push(user);
            saveUsers(users);
            clearFailedLogins();
            localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, loginAt: Date.now() }));

            closeAuthModal();
            renderHeader();
            showToast(pt("ok_registered") + ", " + user.name.split(" ")[0] + "!");
            authChanged();
        })["catch"](function () {
            showAuthError(pt("err_login_generic"));
        }).then(function () {
            setAuthBusy(false);
        });
    }

    function handleLogin() {
        var phone = normalizePhone($("loginPhone").value);
        var pass = $("loginPass").value;

        if (!phone) return showAuthError(pt("err_phone"));
        if (pass.length < 6) return showAuthError(pt("err_pass_short"));

        var left = lockRemainingSeconds();
        if (left > 0) return showAuthError(pt("err_locked").replace("{sec}", left));

        var users = getUsers();
        var found = null;
        for (var i = 0; i < users.length; i++) {
            if (users[i] && users[i].phone === phone) { found = users[i]; break; }
        }

        setAuthBusy(true);

        function failPath() {
            recordFailedLogin();
            showAuthError(pt("err_login_generic"));
            setAuthBusy(false);
        }

        function successPath(needsUpgrade) {
            clearFailedLogins();
            localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: found.id, loginAt: Date.now() }));
            if (needsUpgrade) upgradePasswordRecord(found.id, pass);
            closeAuthModal();
            renderHeader();
            showToast(pt("ok_logged_in") + ", " + found.name.split(" ")[0] + "!");
            authChanged();
            setAuthBusy(false);
        }

        var verification;
        if (!found || !found.passHash) {
            /* Foydalanuvchi yo'q bo'lsa ham xuddi parol tekshirilgandek
               vaqt ketishi kerak (timing orqali enumeratsiani bloklash). */
            verification = makePasswordRecord(pass).then(function () { return false; });
        } else {
            verification = verifyPassword(found, pass);
        }

        verification.then(function (ok) {
            if (!ok || !found) { failPath(); return; }
            successPath(String(found.passHash).indexOf("pbkdf2.") !== 0);
        })["catch"](function () {
            failPath();
        });
    }

    function logout() {
        localStorage.removeItem(SESSION_KEY);
        closeDropdown();
        closeProfileModal();
        renderHeader();
        showToast(pt("ok_logged_out"));
        authChanged();
    }

    /* ================= PROFIL MODAL ================= */

    var profileTab = "listings";

    function ensureProfileModal() {
        if ($("profileModal")) return;

        var wrap = document.createElement("div");
        wrap.className = "product-modal-overlay";
        wrap.id = "profileModal";
        wrap.innerHTML =
            '<div class="product-modal profile-modal">' +
                '<button class="modal-close-btn" data-action="close-profile" aria-label="Yopish">' +
                    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
                '</button>' +
                '<div class="pm-body">' +
                    '<div class="pm-top">' +
                        '<span class="avatar pm-avatar" id="pmAvatar"></span>' +
                        '<div class="pm-id">' +
                            '<h2 id="pmName"></h2>' +
                            '<div class="pm-sub">' +
                                '<span id="pmPhone"></span>' +
                                '<span class="pm-city-chip" id="pmCity"></span>' +
                            '</div>' +
                            '<span class="pm-since" id="pmSince"></span>' +
                        '</div>' +
                        '<button class="pm-edit-toggle" id="pmEditBtn" data-action="toggle-edit"></button>' +
                    '</div>' +

                    '<form class="pm-edit-form hidden" id="pmEditForm">' +
                        '<input class="auth-input" type="text" id="pmNameInput" maxlength="60">' +
                        '<select class="auth-input" id="pmCitySelect"></select>' +
                        '<div class="pm-edit-actions">' +
                            '<button type="submit" class="btn-primary-full pm-save-btn" id="pmSaveBtn"></button>' +
                            '<button type="button" class="pm-cancel-btn" data-action="cancel-edit" id="pmCancelBtn"></button>' +
                        '</div>' +
                    '</form>' +

                    '<div class="pm-stats">' +
                        '<div class="pm-stat"><strong id="statListings">0</strong><span id="statListingsLabel"></span></div>' +
                        '<div class="pm-stat"><strong id="statFavorites">0</strong><span id="statFavoritesLabel"></span></div>' +
                    '</div>' +

                    '<div class="pm-tabs">' +
                        '<button type="button" class="pm-tab active" data-ptab="listings" id="pmTabListings"></button>' +
                        '<button type="button" class="pm-tab" data-ptab="favorites" id="pmTabFavorites"></button>' +
                        '<button type="button" class="pm-tab" data-ptab="settings" id="pmTabSettings">⚙ Sozlamalar</button>' +
                    '</div>' +
                    '<div class="pm-list" id="pmList"></div>' +

                    '<button class="pm-logout-btn" id="pmLogoutBtn" data-action="logout">' +
                        '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>' +
                        '<span id="pmLogoutLabel"></span>' +
                    '</button>' +
                '</div>' +
            '</div>';

        document.body.appendChild(wrap);

        wrap.addEventListener("click", function (e) {
            if (e.target === wrap) closeProfileModal();
        });

        $("pmEditForm").addEventListener("submit", function (e) {
            e.preventDefault();
            handleSaveProfile();
        });

        wrap.querySelectorAll(".pm-tab").forEach(function (tab) {
            tab.addEventListener("click", function () {
                profileTab = this.dataset.ptab;
                renderProfileContent();
            });
        });
    }

    function getUserListings(user) {
        var all = safeJSONParse(localStorage.getItem(LISTINGS_KEY), []);
        if (!Array.isArray(all)) all = [];
        return all.filter(function (item) {
            return item && typeof item === "object" && (item.ownerPhone ? item.ownerPhone === user.phone : true);
        });
    }

    /* O'chirish huquqi faqat e'lon egasida (eski/umumiy e'lonlar himoyalangan) */
    function isOwnedListing(item, user) {
        return !!(user && item && item.ownerPhone && item.ownerPhone === user.phone);
    }

    function priceFmt(n) {
        var num = Math.max(0, Math.round(Number(n) || 0));
        return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    }

    function renderProfileContent() {
        var user = currentUser();
        if (!user) return;

        var listings = getUserListings(user);
        var favoritesRaw = safeJSONParse(localStorage.getItem(favsKey()), []);
        if (!Array.isArray(favoritesRaw)) favoritesRaw = [];
        var favorites = favoritesRaw.filter(function (item) { return item && typeof item === "object"; });

        $("pmTabListings").textContent = pt("tab_listings");
        $("pmTabFavorites").textContent = pt("tab_favorites");
        $("pmTabListings").classList.toggle("active", profileTab === "listings");
        $("pmTabFavorites").classList.toggle("active", profileTab === "favorites");
        $("pmTabSettings").classList.toggle("active", profileTab === "settings");
        $("pmLogoutLabel").textContent = pt("menu_logout");
        $("statListingsLabel").textContent = pt("stat_listings");
        $("statFavoritesLabel").textContent = pt("stat_favorites");

        $("statListings").textContent = listings.length;
        $("statFavorites").textContent = favorites.length;

        var listEl = $("pmList");
        listEl.innerHTML = "";

        /* Sozlamalar tabi */
        if (profileTab === "settings") {
            renderSettingsTab(user);
            return;
        }

        var rows;
        if (profileTab === "listings") {
            rows = listings.map(function (it) { return { data: it, deletable: isOwnedListing(it, user) }; });
        } else {
            rows = favorites.map(function (it) { return { data: it, deletable: true }; });
        }

        if (rows.length === 0) {
            listEl.innerHTML =
                '<div class="pm-empty">' +
                    '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
                        (profileTab === "listings"
                            ? '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>'
                            : '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>') +
                    '</svg>' +
                    '<p>' + escapeHTML(profileTab === "listings" ? pt("empty_listings") : pt("empty_favorites")) + '</p>' +
                '</div>';
            return;
        }

        rows.forEach(function (row, idx) {
            var item = row.data;
            var el = document.createElement("div");
            el.className = "pp-row";

            var period = item.period === "soat" ? "/ soat" : "/ kun";
            var category = item.category ? " \u00B7 " + escapeHTML(String(item.category).slice(0, 40)) : "";

            /* XSS oldini olish: barcha dinamik qiymatlar escape qilinadi */
            var infoHTML =
                '<div class="pp-info">' +
                    '<h4>' + escapeHTML(String(item.title || "-").slice(0, 80)) + '</h4>' +
                    '<span>' + escapeHTML(priceFmt(item.price)) + ' so\u02BBm <em>' + period + '</em>' + category + '</span>' +
                '</div>';

            var removeBtnHTML = "";
            if (row.deletable) {
                removeBtnHTML =
                    '<button class="pp-remove" data-remove-' + (profileTab === "listings" ? "listing" : "fav") + '="' + idx + '" title="' + escapeHTML(pt("remove_item")) + '">' +
                        '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
                    '</button>';
            }

            el.innerHTML = infoHTML + removeBtnHTML;
            listEl.appendChild(el);
        });
    }

    function openProfileModal() {
        var user = currentUser();
        if (!user) return openAuthModal("login");

        ensureProfileModal();
        closeDropdown();

        var hue = avatarHue(user.name);
        var av = $("pmAvatar");
        av.style.setProperty("--hue", hue);
        av.textContent = (user.name || "?").trim().charAt(0).toUpperCase();

        $("pmName").textContent = user.name;
        $("pmPhone").textContent = formatPhone(user.phone);
        $("pmCity").textContent = user.city || "";
        $("pmSince").textContent = pt("member_since") + " " + new Date(user.createdAt).toLocaleDateString(localStorage.getItem("qoshni_lang") === "ru" ? "ru-RU" : "uz-UZ");
        $("pmEditBtn").textContent = pt("edit_btn");
        $("pmCancelBtn").textContent = pt("cancel_btn");
        $("pmSaveBtn").textContent = pt("save_btn");
        $("pmNameInput").value = user.name;
        fillCitySelect($("pmCitySelect"), user.city || "");

        $("pmEditForm").classList.add("hidden");
        $("pmEditBtn").classList.remove("hidden");

        renderProfileContent();

        $("profileModal").classList.add("show");
        document.body.style.overflow = "hidden";
    }

    function closeProfileModal() {
        var modal = $("profileModal");
        if (!modal) return;
        modal.classList.remove("show");
        document.body.style.overflow = "";
    }

    function handleSaveProfile() {
        var user = currentUser();
        if (!user) return;

        var newName = $("pmNameInput").value.trim().slice(0, 60);
        if (newName.length < 3) { showToast(pt("err_name_short")); return; }
        var newCity = $("pmCitySelect").value;

        var users = getUsers().map(function (u) {
            if (u.id === user.id) {
                u.name = newName;
                u.city = newCity;
            }
            return u;
        });
        saveUsers(users);

        $("pmEditForm").classList.add("hidden");
        $("pmEditBtn").classList.remove("hidden");
        showToast(pt("ok_saved"));
        openProfileModal();
        renderHeader();
    }

    /* ================= SOZLAMALAR TABI ================= */

    function renderSettingsTab(user) {
        var listEl = $("pmList");
        listEl.innerHTML = "";

        var photoHTML = user.photo ?
            '<img src="' + escapeHTML(user.photo) + '" alt="Profil" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid var(--purple-light);">' :
            '<span class="avatar" style="--hue:' + avatarHue(user.name) + ';width:80px;height:80px;font-size:28px;">' + escapeHTML((user.name || "?")[0].toUpperCase()) + '</span>';

        var html =
            '<div style="padding:8px 0;">' +
                /* Profil rasmi */
                '<div style="display:flex;flex-direction:column;align-items:center;gap:12px;margin-bottom:24px;">' +
                    '<div style="position:relative;cursor:pointer;" id="settingsPhotoArea">' +
                        photoHTML +
                        '<div style="position:absolute;bottom:0;right:0;width:28px;height:28px;border-radius:50%;background:var(--purple);display:grid;place-items:center;border:2px solid var(--card);">' +
                            '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" stroke-width="2.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>' +
                        '</div>' +
                    '</div>' +
                    '<input type="file" id="settingsPhotoInput" accept="image/*" style="display:none">' +
                    '<span style="font-size:12px;color:var(--text-muted);">Rasmni bosib yangilang</span>' +
                '</div>' +

                /* Form */
                '<form id="settingsForm" style="display:flex;flex-direction:column;gap:14px;">' +
                    '<div>' +
                        '<label style="display:block;font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px;">Ism va familiya</label>' +
                        '<input class="auth-input" type="text" id="settingsName" value="' + escapeHTML(user.name) + '" maxlength="60">' +
                    '</div>' +
                    '<div>' +
                        '<label style="display:block;font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px;">Telefon raqam</label>' +
                        '<input class="auth-input" type="tel" id="settingsPhone" value="' + escapeHTML(formatPhone(user.phone)) + '" maxlength="19">' +
                    '</div>' +
                    '<div>' +
                        '<label style="display:block;font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px;">Shahar</label>' +
                        '<select class="auth-input" id="settingsCity"></select>' +
                    '</div>' +
                    '<button type="submit" class="btn-primary-full" style="margin-top:4px;">Saqlash</button>' +
                '</form>' +
            '</div>';

        listEl.innerHTML = html;

        /* Shahar select ni to'ldirish */
        fillCitySelect($("settingsCity"), user.city || "");

        /* Rasm yuklash */
        var photoArea = $("settingsPhotoArea");
        var photoInput = $("settingsPhotoInput");

        photoArea.onclick = function () { photoInput.click(); };

        photoInput.onchange = function () {
            var file = this.files[0];
            if (!file) return;
            if (file.size > 2 * 1024 * 1024) { showToast("Rasm 2MB dan katta bo'lmasligi kerak."); return; }
            if (!file.type.match(/^image\/.*$/)) { showToast("Faqat rasm fayllari."); return; }
            var reader = new FileReader();
            reader.onload = function (e) {
                var dataUrl = e.target.result;
                /* Foydalanuvchi ma'lumotlarini yangilash */
                var users = getUsers().map(function (u) {
                    if (u.id === user.id) u.photo = dataUrl;
                    return u;
                });
                saveUsers(users);
                renderSettingsTab(currentUser());
                renderHeader();
                showToast("Rasm yangilandi!");
            };
            reader.readAsDataURL(file);
        };

        /* Form saqlash */
        $("settingsForm").onsubmit = function (e) {
            e.preventDefault();
            var newName = $("settingsName").value.trim();
            var newPhone = $("settingsPhone").value.trim();
            var newCity = $("settingsCity").value;

            if (newName.length < 3) { showToast(pt("err_name_short")); return; }
            var phoneDigits = newPhone.replace(/\D/g, "");
            if (phoneDigits.length === 9) phoneDigits = "998" + phoneDigits;
            if (phoneDigits.length !== 12 || phoneDigits.indexOf("998") !== 0) {
                showToast(pt("err_phone"));
                return;
            }

            var users = getUsers().map(function (u) {
                if (u.id === user.id) {
                    u.name = newName;
                    u.phone = phoneDigits;
                    u.city = newCity;
                }
                return u;
            });
            saveUsers(users);
            showToast(pt("ok_saved"));
            openProfileModal();
            renderHeader();
        };
    }

    /* ================= SEVIMLI / E'LON O'CHIRISH ================= */

    function parseIndex(value) {
        var n = parseInt(value, 10);
        return isNaN(n) || n < 0 ? -1 : n;
    }

    function removeFavorite(index) {
        index = parseIndex(index);
        var key = favsKey();
        var favs = safeJSONParse(localStorage.getItem(key), []);
        if (!Array.isArray(favs)) favs = [];
        if (index < 0 || index >= favs.length) return;

        var removed = favs.splice(index, 1)[0];
        localStorage.setItem(key, JSON.stringify(favs));
        document.dispatchEvent(new CustomEvent("qoshni:favorites-updated"));
        renderProfileContent();
        if (removed) showToast("\u00AB" + String(removed.title || "").slice(0, 40) + "\u00BB " + pt("remove_item").toLowerCase());
    }

    function removeListing(index) {
        var user = currentUser();
        if (!user) return;

        index = parseIndex(index);
        var all = safeJSONParse(localStorage.getItem(LISTINGS_KEY), []);
        if (!Array.isArray(all)) all = [];

        var mine = getUserListings(user);
        if (index < 0 || index >= mine.length) return;
        var target = mine[index];

        /* Xavfsizlik: faqat o'z e'lonini o'chirish mumkin */
        if (!isOwnedListing(target, user)) return;

        var remaining = all.filter(function (item) { return item !== target; });
        localStorage.setItem(LISTINGS_KEY, JSON.stringify(remaining));
        document.dispatchEvent(new CustomEvent("qoshni:listings-updated"));
        renderProfileContent();
        showToast("\u00AB" + String(target.title || "").slice(0, 40) + "\u00BB " + pt("remove_item").toLowerCase());
    }

    /* ================= UMUMIY EVENTLAR ================= */

    document.addEventListener("click", function (event) {
        var actionEl = event.target.closest("[data-action]");
        var insideArea = event.target.closest("#profileArea");

        if (!insideArea) closeDropdown();

        if (!actionEl) return;
        var action = actionEl.dataset.action;

        switch (action) {
            case "open-auth": event.preventDefault(); openAuthModal("login"); break;
            case "close-auth": closeAuthModal(); break;
            case "show-login": showAuthTab("login"); break;
            case "show-register": showAuthTab("register"); break;
            case "toggle-dropdown":
                var dd = $("profileDropdown");
                if (dd) dd.classList.toggle("show");
                break;
            case "open-profile": openProfileModal(); break;
            case "close-profile": closeProfileModal(); break;
            case "toggle-edit":
                $("pmEditForm").classList.toggle("hidden");
                $("pmEditBtn").classList.toggle("hidden");
                break;
            case "cancel-edit":
                var user = currentUser();
                if (user) $("pmNameInput").value = user.name;
                $("pmEditForm").classList.add("hidden");
                $("pmEditBtn").classList.remove("hidden");
                break;
            case "logout": logout(); break;
        }
    });

    document.addEventListener("click", function (event) {
        var favBtn = event.target.closest("[data-remove-fav]");
        if (favBtn) { removeFavorite(favBtn.dataset.removeFav); return; }
        var listingBtn = event.target.closest("[data-remove-listing]");
        if (listingBtn) removeListing(listingBtn.dataset.removeListing);
    });

    document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        closeDropdown();
        var authOpen = $("authModal") && $("authModal").classList.contains("show");
        var profOpen = $("profileModal") && $("profileModal").classList.contains("show");
        if (authOpen) closeAuthModal();
        if (profOpen) closeProfileModal();
    });

    /* Til almashganda matnlarni yangilash */
    var langSelect = $("langSelect");
    if (langSelect) {
        langSelect.addEventListener("change", function () {
            renderHeader();
            if ($("profileModal") && $("profileModal").classList.contains("show")) openProfileModal();
        });
    }

    /* ================= ISHGA TUSHIRISH ================= */

    renderHeader();
})();
