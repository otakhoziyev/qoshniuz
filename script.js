/* =====================================================
   QOSHNI UZZ — BOSH SAHIFA (index.html)
   Vanilla JavaScript
   Yangi: localStorage'dan mahsulotlarni yuklash,
   karusel, va dinamik card qo'llab-quvvatlash
===================================================== */


/* ================= ELEMENTS ================= */

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const productsGrid = document.getElementById("productsGrid");
const categories = document.querySelectorAll(".category-card");
const searchBtn = document.getElementById("searchBtn");

initLanguageSwitcher();
initThemeSwitcher();


/* ================= HELPER: SAFE JSON PARSE ================= */

function safeJSONParse(raw, fallback) {
    if (!raw) return fallback;
    try {
        const parsed = JSON.parse(raw);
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


/* ================= SESSION-AWARE FAVORITES KEY ================= */

/* Sevimlilar har bir foydalanuvchiga alohida (privacy).
   Mehmon uchun umumiy kalit ishlatiladi. */

function getSessionUserIdLocal() {
    var session = safeJSONParse(localStorage.getItem("qoshni_session"), null);
    return session && session.userId ? session.userId : null;
}

function favoritesKey() {
    var uid = getSessionUserIdLocal();
    return uid ? "qoshni_favorites_u_" + uid : "qoshni_favorites";
}

function readFavorites() {
    var list = safeJSONParse(localStorage.getItem(favoritesKey()), []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (item) { return item && typeof item === "object"; });
}

function writeFavorites(list) {
    localStorage.setItem(favoritesKey(), JSON.stringify(list));
}


/* ================= LISTINGS SANITIZATION ================= */

/* localStorage dan kelayotgan har qanday ma'lumot dushman deb qaraladi:
   faqat kutilgan turdagi, chegaralangan va xavfsiz qiymatlar qabul qilinadi. */

var VISUAL_TYPES = ["drill", "bicycle", "laptop", "camera", "box"];

function isSafeImageUrl(url) {
    if (typeof url !== "string" || !url || url.length > 500) return false;
    return /^(https?:\/\/|data:image\/(png|jpe?g|gif|webp|svg\+xml);)/i.test(url);
}

function sanitizeListings(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
        .filter(function (it) { return it && typeof it === "object"; })
        .map(function (it) {
            var title = String(it.title == null ? "" : it.title).trim().slice(0, 80);
            var category = String(it.category == null ? "" : it.category).trim().slice(0, 40) || "Boshqa";
            var visual = VISUAL_TYPES.indexOf(it.visual) >= 0 ? it.visual : "box";
            var image = isSafeImageUrl(it.image) ? String(it.image).trim() : "";
            return {
                id: typeof it.id === "string" && it.id.length <= 60 ? it.id : null,
                title: title || "Nomsiz e'lon",
                category: category,
                price: Math.max(0, Math.round(Number(it.price) || 0)),
                period: it.period === "soat" ? "soat" : "kun",
                visual: visual,
                image: image,
                ownerPhone: typeof it.ownerPhone === "string" && it.ownerPhone.length <= 12 ? it.ownerPhone : undefined
            };
        });
}


/* ================= LOAD USER LISTINGS FROM LOCALSTORAGE ================= */

function loadUserListings() {
    var userListings = sanitizeListings(safeJSONParse(localStorage.getItem("qoshni_listings"), []));
    if (userListings.length === 0) return;

    userListings.forEach(function(item) {
        var article = document.createElement("article");
        article.className = "product-card";
        article.dataset.name = item.title;
        article.dataset.category = item.category;
        article.dataset.userListing = "1";

        var priceFormatted = String(item.price).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
        var periodText = item.period === "soat" ? "/ soat" : "/ kun";
        var location = "Toshkent";

        var imageHTML = "";
        if (item.image) {
            /* URL allaqachon isSafeImageUrl orqali tekshirilgan */
            imageHTML = '<img src="' + escapeHTML(item.image) + '" alt="' + escapeHTML(item.title) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:8px;">';
        } else {
            var visual = item.visual;
            if (visual === "drill") {
                imageHTML = '<div class="drill-mini" style="width:80px;height:80px;"></div>';
            } else if (visual === "bicycle") {
                imageHTML = '<div class="bicycle-mini" style="width:80px;height:80px;"></div>';
            } else if (visual === "laptop") {
                imageHTML = '<div class="laptop-mini" style="width:80px;height:80px;"></div>';
            } else if (visual === "camera") {
                imageHTML = '<div class="camera-mini" style="width:80px;height:80px;"></div>';
            } else {
                imageHTML = '<div class="box-mini" style="width:80px;height:80px;"></div>';
            }
        }

        article.innerHTML =
            '<button class="favorite-btn" aria-label="Sevimlilarga qo\'shish">\u2661</button>' +
            '<div class="product-image">' + imageHTML + '</div>' +
            '<div class="product-info">' +
                '<h3>' + escapeHTML(item.title) + '</h3>' +
                '<strong class="product-price">' + priceFormatted + ' so\'m <small>' + periodText + '</small></strong>' +
                '<div class="product-meta">' +
                    '<svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">' +
                        '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>' +
                        '<circle cx="12" cy="10" r="3"></circle>' +
                    '</svg>' +
                    '<span>' + location + '</span>' +
                '</div>' +
            '</div>';

        productsGrid.appendChild(article);
    });
}

loadUserListings();


/* ================= DYNAMIC PRODUCTS REFERENCE ================= */

function getAllProducts() {
    return document.querySelectorAll(".product-card");
}


/* ================= SEARCH ================= */

function searchProducts(query) {
    var value = query.trim().toLowerCase();
    var allProducts = getAllProducts();
    var found = 0;
    allProducts.forEach(function(product) {
        var name = product.dataset.name.toLowerCase();
        var category = product.dataset.category.toLowerCase();
        var matches = value === "" || name.includes(value) || category.includes(value);
        if (matches) { product.classList.remove("hidden"); found++; } else { product.classList.add("hidden"); }
    });
    updateNoResults(found);
}


/* ================= NO RESULTS ================= */

function updateNoResults(found) {
    var message = document.querySelector(".no-results");
    if (!message) {
        message = document.createElement("div");
        message.className = "no-results";
        message.textContent = "Bu narsani hozircha topa olmadik.";
        productsGrid.appendChild(message);
    }
    message.classList.toggle("show", found === 0);
}


/* ================= SEARCH FORM ================= */

searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    searchProducts(searchInput.value);
    document.querySelector(".popular-section").scrollIntoView({ behavior: "smooth" });
});


/* ================= LIVE SEARCH ================= */

searchInput.addEventListener("input", function () { searchProducts(this.value); });


/* ================= HEADER SEARCH ================= */

searchBtn.addEventListener("click", function () {
    searchInput.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
});


/* ================= CATEGORIES ================= */

categories.forEach(function(category) {
    category.addEventListener("click", function () {
        categories.forEach(function(item) { item.classList.remove("active"); });
        category.classList.add("active");
        var selectedCategory = category.dataset.category.toLowerCase();
        var allProducts = getAllProducts();
        var found = 0;
        allProducts.forEach(function(product) {
            var productCategory = product.dataset.category.toLowerCase();
            if (productCategory === selectedCategory) { product.classList.remove("hidden"); found++; }
            else { product.classList.add("hidden"); }
        });
        updateNoResults(found);
        document.querySelector(".popular-section").scrollIntoView({ behavior: "smooth" });
    });
});


/* ================= FAVORITES ================= */

function setupFavoriteButton(button) {
    var card = button.closest(".product-card");
    if (!card) return;
    var name = card.dataset.name;
    var isFav = readFavorites().some(function(item) { return item.title === name; });
    button.classList.toggle("active", isFav);
    button.textContent = isFav ? "\u2665" : "\u2661";

    button.addEventListener("click", function (event) {
        event.stopPropagation();
        var card = button.closest(".product-card");
        if (!card) return;
        var name = card.dataset.name;
        var category = card.dataset.category;
        var priceNode = card.querySelector(".product-price");
        var priceVal = priceNode ? (parseInt(priceNode.textContent.replace(/\D/g, ""), 10) || 0) : 0;
        var periodText = priceNode && priceNode.querySelector("small") ? priceNode.querySelector("small").textContent : "/ kun";
        var period = periodText.includes("soat") ? "soat" : "kun";
        var locationNode = card.querySelector(".product-meta span");
        var visual = "box";

        /* Har safar localStorage'dan yangi nusxa olinadi (sessiya almashinishiga qarshi) */
        var favorites = readFavorites();

        button.classList.toggle("active");
        if (button.classList.contains("active")) {
            button.textContent = "\u2665";
            if (!favorites.some(function(item) { return item.title === name; })) {
                favorites.push({ id: "fav-" + Date.now(), title: name, price: priceVal, period: period, category: category, visual: visual, location: locationNode ? locationNode.textContent : "" });
            }
        } else {
            button.textContent = "\u2661";
            favorites = favorites.filter(function(item) { return item.title !== name; });
        }
        writeFavorites(favorites);
    });
}

// Setup favorites for all existing product cards
document.querySelectorAll(".favorite-btn").forEach(function(btn) {
    setupFavoriteButton(btn);
});


/* ================= PRODUCT DETAIL MODAL ================= */

var productDescriptions = {
    "MacBook Pro 14": "Apple MacBook Pro 14\" \u2014 M3 Pro protsessor, 18 GB RAM, 512 GB SSD. Professionallar uchun yuqori samarali noutbuk.",
    "PlayStation 5": "Sony PlayStation 5 \u2014 Diskov versiya, DualSense controller bilan. Ultra HD 4K o\u02BByinlar.",
    "Canon EOS R6": "Canon EOS R6 \u2014 Full-frame mirrorless kamera, 20.1 MP, 4K video.",
    "BenQ Proyektor": "BenQ W1070 \u2014 Full HD 1080p proyektor, 2000 ANSI lumen.",
    "default": "Bu mahsulotni ijaraga olish uchun Telegram orqali bog\u02BBlaning."
};

var modal = document.getElementById("productModal");
var modalCloseBtn = document.getElementById("modalCloseBtn");
var modalImage = document.getElementById("modalImage");
var modalTitle = document.getElementById("modalTitle");
var modalCategory = document.getElementById("modalCategory");
var modalPrice = document.getElementById("modalPrice");
var modalPeriod = document.getElementById("modalPeriod");
var modalLocation = document.getElementById("modalLocation");
var modalDescription = document.getElementById("modalDescription");
var modalTelegram = document.getElementById("modalTelegram");
var modalFavoriteBtn = document.getElementById("modalFavoriteBtn");

function openProductModal(card) {
    var name = card.dataset.name;
    var category = card.dataset.category;
    var priceText = card.querySelector(".product-price").textContent.trim();
    var priceParts = priceText.split("\n");
    var price = priceParts[0].trim();
    var period = priceParts[1] ? priceParts[1].trim() : "";
    var location = card.querySelector(".product-meta span").textContent;
    var description = productDescriptions[name] || productDescriptions["default"];
    var productImage = card.querySelector(".product-image").innerHTML;

    modalImage.innerHTML = productImage;
    modalTitle.textContent = name;
    modalCategory.textContent = category;
    modalPrice.textContent = price;
    modalPeriod.textContent = period;
    modalLocation.textContent = location;
    modalDescription.textContent = description;

    var tgMessage = encodeURIComponent("Assalomu alaykum! \"" + name + "\" mahsulotini ijaraga olishni xohlayman.");
    modalTelegram.href = "https://t.me/otakoz1yev?text=" + tgMessage;

    var isFav = readFavorites().some(function(item) { return item.title === name; });
    modalFavoriteBtn.textContent = isFav ? "\u2665 Sevimlilardan o\u02BBchirish" : "\u2661 Sevimlilarga qo\u02BBshish";
    modalFavoriteBtn.dataset.productName = name;
    modalFavoriteBtn.dataset.productCategory = category;
    modalFavoriteBtn.dataset.productPrice = price;
    modalFavoriteBtn.dataset.productPeriod = period;
    modalFavoriteBtn.dataset.productLocation = location;

    modal.classList.add("show");
    document.body.style.overflow = "hidden";
}

function closeProductModal() {
    modal.classList.remove("show");
    document.body.style.overflow = "";
}

modalCloseBtn.addEventListener("click", closeProductModal);

modal.addEventListener("click", function (e) {
    if (e.target === modal) closeProductModal();
});

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("show")) {
        closeProductModal();
    }
});

// Use event delegation on the grid for product card clicks (works for dynamic cards)
productsGrid.addEventListener("click", function (event) {
    var card = event.target.closest(".product-card");
    if (!card) return;
    if (event.target.closest(".favorite-btn")) return;
    openProductModal(card);
});

modalFavoriteBtn.addEventListener("click", function () {
    var name = this.dataset.productName;
    var category = this.dataset.productCategory;
    var priceText = this.dataset.productPrice;
    var periodText = this.dataset.productPeriod;
    var location = this.dataset.productLocation;
    var priceVal = parseInt(priceText.replace(/\D/g, ""), 10) || 0;
    var period = periodText.includes("soat") ? "soat" : "kun";

    /* Har safar localStorage'dan yangi nusxa olinadi (sessiya almashinishiga qarshi) */
    var favorites = readFavorites();

    var isFav = favorites.some(function(item) { return item.title === name; });
    if (isFav) {
        favorites = favorites.filter(function(item) { return item.title !== name; });
        this.textContent = "\u2661 Sevimlilarga qo\u02BBshish";
    } else {
        favorites.push({ id: "fav-" + Date.now(), title: name, price: priceVal, period: period, category: category, visual: "box", location: location });
        this.textContent = "\u2665 Sevimlilardan o\u02BBchirish";
    }
    writeFavorites(favorites);
});



/* ================= INITIAL STATE ================= */

searchProducts("");


/* ================= PROFILE MODULE SYNC (profile.js) ================= */

// Sevimlilar o'zgarganda (profil yoki sessiya) — barcha yurakchalarni yangilash
window.addEventListener("qoshni:favorites-updated", function () {
    var favorites = readFavorites();
    document.querySelectorAll(".favorite-btn").forEach(function (btn) {
        var card = btn.closest(".product-card");
        if (!card) return;
        var isFav = favorites.some(function (item) { return item.title === card.dataset.name; });
        btn.classList.toggle("active", isFav);
        btn.textContent = isFav ? "\u2665" : "\u2661";
    });
});

// E'lon profildan o'chirilsa — kartani grid'dan ham olib tashlash
window.addEventListener("qoshni:listings-updated", function () {
    document.querySelectorAll('.product-card[data-user-listing="1"]').forEach(function (card) {
        card.remove();
    });
    loadUserListings();
    searchProducts(searchInput.value);
});


