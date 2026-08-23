/* =====================================================
   QOSHNI UZZ — UMUMIY (SHARED) MODUL
   Tarjimalar, til svitcher va tema svitcher (Oq/Tungi)
   index.html da ishlatiladi.
===================================================== */

/* ================= CLICKJACKING HIMoyASI =================
   CSP meta'tagida frame-ancestors ishlamaydi (faqat HTTP header),
   shuning uchun sahifaning iframe ichiga o'rashidan JS orqali saqlaymiz. */
(function () {
    "use strict";
    try {
        if (window.top && window.top !== window.self) {
            window.top.location.href = window.self.location.href;
        }
    } catch (err) {
        /* Cross-origin iframe: breakout imkonsiz — sahifani yashiramiz */
        document.documentElement.style.display = "none";
    }
})();

/* ================= MULTI-LANGUAGE TRANSLATIONS (UZ, RU) ================= */
const translations = {
    uz: {
        theme_dark: "Tungi",
        theme_light: "Oq",
        hero_title: "Kerakli narsani ijaraga ol.",
        hero_subtitle: "Qoshningizdagidan osongina toping va ijaraga oling.",
        search_placeholder: "Nima kerak? Masalan: Velosiped, Drel, Kamera...",
        cat_elec: "Elektronika",
        cat_gaming: "Gaming",
        cat_camera: "Kamera",
        cat_tools: "Asboblar",
        cat_transport: "Transport",
        cat_other: "Boshqa",
        popular_title: "Mashhur ijaralar",
        btn_view_all: "Barchasini ko'rish",
        per_hour: "/ soat",
        per_day: "/ kun",
        benq_projector: "Proyektor BenQ",
        slide1_badge: "🔥 Eng mashhur asboblar",
        slide1_title: "Drel va Perforatorlar",
        slide1_subtitle: "Uy va qurilish ishlari uchun baquvvat drel va perforatorlarni kuniga 50,000 so'mdan ijaraga oling.",
        slide2_badge: "⚡️ Ta'mirlash uchun",
        slide2_title: "Balgarka va Silliqlash mashinasi",
        slide2_subtitle: "Metall va tosh kesish uchun burchakli silliqlash uskunalarini qulay narxlarda toping.",
        slide3_badge: "🎵 Bayram & Tadbirlar",
        slide3_title: "JBL va Partybox Kalonkalar",
        slide3_subtitle: "Tug'ilgan kun, bayram va pikniklar uchun kuchli basli akustik kalonkalarni ijaralang.",
        slide4_badge: "🚲 Faol dam olish",
        slide4_title: "Tog' velosipedlari & Samokat",
        slide4_subtitle: "Shahar va tabiat qo'ynida sayr qilish uchun sifatli velosipedlarni ijaraga oling.",
        btn_rent_now: "Ijaraga olish",
        footer_slogan: "Kerakli narsani ijaraga ol.",
        footer_help: "Yordam",
        footer_about: "Biz haqimizda",
        footer_contact: "Aloqa"
    },
    ru: {
        theme_dark: "Тёмная",
        theme_light: "Светлая",
        hero_title: "Арендуйте то, что вам нужно.",
        hero_subtitle: "Легко находите и арендуйте у соседей в вашем районе.",
        search_placeholder: "Что вы ищете? Например: Велосипед, Дрель...",
        cat_elec: "Электроника",
        cat_gaming: "Игры",
        cat_camera: "Камеры",
        cat_tools: "Инструменты",
        cat_transport: "Транспорт",
        cat_other: "Другое",
        popular_title: "Популярная аренда",
        btn_view_all: "Смотреть все",
        per_hour: "/ час",
        per_day: "/ день",
        benq_projector: "Проектор BenQ",
        slide1_badge: "🔥 Самые популярные инструменты",
        slide1_title: "Дрели и Перфораторы",
        slide1_subtitle: "Арендуйте мощные дрели и перфораторы от 50,000 сумов в день.",
        slide2_badge: "⚡️ Для ремонта",
        slide2_title: "Болгарки и Шлифмашины",
        slide2_subtitle: "Найдите угловые шлифмашины для резки металла и камня по выгодным ценам.",
        slide3_badge: "🎵 Праздники и Мероприятия",
        slide3_title: "Колонки JBL и Partybox",
        slide3_subtitle: "Арендуйте акустические колонки с сильными басами для праздников и пикников.",
        slide4_badge: "🚲 Активный отдых",
        slide4_title: "Горные велосипеды и Самокаты",
        slide4_subtitle: "Арендуйте качественные велосипеды для прогулок по городу и природе.",
        btn_rent_now: "Арендовать",
        footer_slogan: "Арендуйте то, что вам нужно.",
        footer_help: "Помощь",
        footer_about: "О нас",
        footer_contact: "Контакты"
    }
};

function applyTranslations(lang) {
    const dict = translations[lang] || translations.uz;
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (dict[key]) el.placeholder = dict[key];
    });
}

/* ================= LANGUAGE SWITCHER ================= */
function initLanguageSwitcher(onLanguageChange) {
    const langSelect = document.getElementById("langSelect");
    let currentLang = localStorage.getItem("qoshni_lang") || "uz";

    if (langSelect) {
        langSelect.value = currentLang;
        langSelect.addEventListener("change", (e) => {
            const lang = e.target.value;
            localStorage.setItem("qoshni_lang", lang);
            applyTranslations(lang);
            initThemeSwitcher();
            if (typeof onLanguageChange === "function") onLanguageChange(lang);
        });
    }
    applyTranslations(currentLang);
}

/* ================= THEME SWITCHER (Oq / Tungi) ================= */
function initThemeSwitcher() {
    const themeToggleBtn = document.getElementById("themeToggleBtn");
    const themeBadge = document.getElementById("themeBadge");
    const currentLang = localStorage.getItem("qoshni_lang") || "uz";
    const dict = translations[currentLang] || translations.uz;

    const themes = ["light", "dark"];
    const themeNames = {
        light: dict.theme_light || "Oq",
        dark: dict.theme_dark || "Tungi"
    };

    let currentTheme = localStorage.getItem("qoshni_theme") || "light";

    function applyTheme(theme) {
        if (!themes.includes(theme)) theme = "light";
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("qoshni_theme", theme);
        if (themeBadge) {
            themeBadge.textContent = themeNames[theme];
        }
    }

    applyTheme(currentTheme);

    if (themeToggleBtn) {
        themeToggleBtn.onclick = function () {
            let activeTheme = document.documentElement.getAttribute("data-theme") || "light";
            let nextIndex = (themes.indexOf(activeTheme) + 1) % themes.length;
            applyTheme(themes[nextIndex]);
        };
    }
}
