/* دكان — product catalogue with a WhatsApp checkout.
   Everything a shop owner needs to change lives in SHOP below.
   The order leaves as a prepared WhatsApp message; nothing is sent from here. */
(function () {
  "use strict";

  var SHOP = {
    name: "دكان",
    tagline: "كل احتياجات البيت",
    whatsapp: "201012345678",
    currency: "ج.م",
    heroTitle: "اطلب من البيت",
    heroText: "اختار اللي تحبه، ابعت السلة على واتساب، وإحنا نجهزه ونكلمك للتأكيد.",
    heroBadge: "توصيل 48 ساعة",
    openNote: "من 10 صباحًا لـ 10 مساءً، الجمعة إجازة",
    deliveryFee: 30,
    freeDeliveryOver: 500,
    minOrder: 100,
    orderPrefix: "DK",
    categories: [
      { id: "all", name: "الكل" },
      { id: "pantry", name: "بقالة" },
      { id: "home", name: "أدوات منزل" },
      { id: "care", name: "عناية" }
    ],
    products: [
      { id: "p1", cat: "pantry", name: "عسل نحل طبيعي", desc: "برطمان 900 جرام، من مناحل الوادي", price: 340, emoji: "🍯" },
      { id: "p2", cat: "pantry", name: "زيت زيتون بكر", desc: "لتر، عصر على البارد", price: 420, emoji: "🫒" },
      { id: "p3", cat: "pantry", name: "تمر مجهول", desc: "كيلو، درجة أولى", price: 180, emoji: "🌴" },
      { id: "p4", cat: "pantry", name: "بن مطحون", desc: "نص كيلو، تحميص وسط", price: 150, emoji: "☕" },
      { id: "p5", cat: "home", name: "طقم سكاكين", desc: "5 قطع ستانلس مع حامل", price: 520, emoji: "🔪" },
      { id: "p6", cat: "home", name: "منظم أدراج", desc: "6 خانات، مقاس قابل للتعديل", price: 210, emoji: "🧺" },
      { id: "p7", cat: "home", name: "ممسحة دوارة", desc: "مع دلو عصر، 2 رأس قماش", price: 390, emoji: "🧽", soldOut: true },
      { id: "p8", cat: "care", name: "صابون زيت زيتون", desc: "قطعة 120 جرام، بدون عطور", price: 65, emoji: "🧼" },
      { id: "p9", cat: "care", name: "زيت جوز هند", desc: "250 مل، بكر عضوي", price: 120, emoji: "🥥" }
    ]
  };

  var CART_KEY = "dokkan.cart.v1";
  var cart = {};
  var activeCat = "all";
  var query = "";

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) {
    return (Math.round((Number(n) || 0) * 100) / 100).toLocaleString("ar-EG", { maximumFractionDigits: 2 }) + " " + SHOP.currency;
  }
  function productById(id) { return SHOP.products.filter(function (p) { return p.id === id; })[0] || null; }
  function cartCount() { return Object.keys(cart).reduce(function (a, k) { return a + cart[k]; }, 0); }
  function cartSubtotal() {
    return Object.keys(cart).reduce(function (a, k) {
      var p = productById(k); return a + (p ? p.price * cart[k] : 0);
    }, 0);
  }
  function shipping(sub) {
    if (!sub) return 0;
    if (SHOP.freeDeliveryOver && sub >= SHOP.freeDeliveryOver) return 0;
    return Number(SHOP.deliveryFee) || 0;
  }
  function cartTotal() { var s = cartSubtotal(); return s + shipping(s); }

  function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* storage off */ } }
  function loadCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      Object.keys(data).forEach(function (k) {
        if (productById(k) && Number(data[k]) > 0) cart[k] = Number(data[k]);
      });
    } catch (e) { cart = {}; }
  }

  function renderShop() {
    document.title = SHOP.name + " — كتالوج وطلب على واتساب";
    $("shopName").textContent = SHOP.name;
    $("shopTag").textContent = SHOP.tagline;
    $("shopLogo").textContent = SHOP.name.charAt(0);
    $("heroTitle").textContent = SHOP.heroTitle;
    $("heroText").textContent = SHOP.heroText;
    $("heroBadge").textContent = SHOP.heroBadge;
    $("cats").innerHTML = SHOP.categories.map(function (c) {
      return '<button class="chip' + (c.id === activeCat ? " on" : "") + '" data-cat="' + c.id + '">' + esc(c.name) + "</button>";
    }).join("");
    Array.prototype.forEach.call($("cats").querySelectorAll("[data-cat]"), function (b) {
      b.addEventListener("click", function () { activeCat = b.getAttribute("data-cat"); renderShop(); renderGrid(); });
    });
  }

  function renderGrid() {
    var q = query.trim();
    var list = SHOP.products.filter(function (p) {
      if (activeCat !== "all" && p.cat !== activeCat) return false;
      if (!q) return true;
      return p.name.indexOf(q) >= 0 || p.desc.indexOf(q) >= 0;
    });
    $("empty").hidden = list.length > 0;
    $("grid").innerHTML = list.map(function (p) {
      var thumb = p.img ? '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '">' : p.emoji;
      return '<article class="card' + (p.soldOut ? " sold" : "") + '">' +
        (p.soldOut ? '<span class="soldtag">خلص</span>' : "") +
        '<div class="thumb">' + thumb + '</div><div class="card-body">' +
        "<h3>" + esc(p.name) + '</h3><p class="desc">' + esc(p.desc) + '</p><div class="row">' +
        '<span class="price">' + money(p.price) + "</span>" +
        '<button class="add" data-add="' + p.id + '"' + (p.soldOut ? " disabled" : "") + ">" +
        (p.soldOut ? "غير متاح" : "أضف") + "</button></div></div></article>";
    }).join("");
    Array.prototype.forEach.call($("grid").querySelectorAll("[data-add]"), function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-add");
        cart[id] = (cart[id] || 0) + 1;
        saveCart();
        renderCart();
        b.textContent = "أُضيف ✓";
        setTimeout(function () { b.textContent = "أضف"; }, 900);
      });
    });
  }

  function renderCart() {
    $("cartCount").textContent = String(cartCount());
    var ids = Object.keys(cart);
    if (!ids.length) {
      $("cartItems").innerHTML = '<p class="empty">السلة فاضية. اختار منتج وابدأ.</p>';
    } else {
      $("cartItems").innerHTML = ids.map(function (id) {
        var p = productById(id);
        return '<div class="ci"><div><strong>' + esc(p.name) + '</strong><br><small>' + money(p.price) + ' × ' + cart[id] + ' = ' + money(p.price * cart[id]) + '</small></div>' +
          '<div class="qty"><button data-minus="' + id + '">−</button><span>' + cart[id] + '</span><button data-plus="' + id + '">+</button></div></div>';
      }).join("");
      Array.prototype.forEach.call($("cartItems").querySelectorAll("[data-plus]"), function (b) {
        b.addEventListener("click", function () { var id = b.getAttribute("data-plus"); cart[id]++; saveCart(); renderCart(); });
      });
      Array.prototype.forEach.call($("cartItems").querySelectorAll("[data-minus]"), function (b) {
        b.addEventListener("click", function () {
          var id = b.getAttribute("data-minus");
          cart[id]--;
          if (cart[id] <= 0) delete cart[id];
          saveCart(); renderCart();
        });
      });
    }
    var sub = cartSubtotal();
    $("cartSub").textContent = money(sub);
    $("cartShip").textContent = shipping(sub) ? money(shipping(sub)) : "مجانًا";
    $("cartTotal").textContent = money(cartTotal());
    var short = SHOP.minOrder && sub > 0 && sub < SHOP.minOrder;
    $("sendHint").textContent = short ? ("الحد الأدنى للطلب " + money(SHOP.minOrder)) : "";
  }

  function openDrawer() { $("drawer").classList.add("open"); $("drawer").setAttribute("aria-hidden", "false"); $("scrim").hidden = false; }
  function closeDrawer() { $("drawer").classList.remove("open"); $("drawer").setAttribute("aria-hidden", "true"); $("scrim").hidden = true; }

  function orderNumber() {
    var d = new Date();
    var stamp = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    var n = (Number(localStorage.getItem("dokkan.orders") || 0) + 1);
    return SHOP.orderPrefix + "-" + stamp + "-" + String(n).padStart(3, "0");
  }
  function orderMessage() {
    var ids = Object.keys(cart);
    var sub = cartSubtotal(), ship = shipping(sub);
    var lines = ["طلب جديد — " + SHOP.name, "رقم الطلب: " + orderNumber(), ""];
    ids.forEach(function (id) {
      var p = productById(id);
      lines.push("• " + p.name + " × " + cart[id] + " = " + (p.price * cart[id]) + " " + SHOP.currency);
    });
    lines.push("");
    lines.push("المنتجات: " + sub + " " + SHOP.currency);
    lines.push("التوصيل: " + (ship ? ship + " " + SHOP.currency : "مجانًا"));
    lines.push("الإجمالي: " + (sub + ship) + " " + SHOP.currency);
    var name = $("custName").value.trim();
    var note = $("custNote").value.trim();
    if (name) lines.push("الاسم: " + name);
    if (note) lines.push("العنوان/ملاحظة: " + note);
    return lines.join("\n");
  }
  function sendOrder() {
    var sub = cartSubtotal();
    if (!sub) { $("sendHint").textContent = "السلة فاضية."; return; }
    if (SHOP.minOrder && sub < SHOP.minOrder) { $("sendHint").textContent = "الحد الأدنى للطلب " + money(SHOP.minOrder); return; }
    var url = "https://wa.me/" + SHOP.whatsapp + "?text=" + encodeURIComponent(orderMessage());
    try { localStorage.setItem("dokkan.orders", String(Number(localStorage.getItem("dokkan.orders") || 0) + 1)); } catch (e) { /* ignore */ }
    $("sendHint").textContent = "بنفتح واتساب بالطلب جاهز — ابعت الرسالة وهنأكد معاك.";
    window.open(url, "_blank", "noopener");
  }

  function printPriceList() {
    var rows = SHOP.categories.filter(function (c) { return c.id !== "all"; }).map(function (c) {
      var items = SHOP.products.filter(function (p) { return p.cat === c.id; });
      if (!items.length) return "";
      return '<tr><th colspan="2">' + esc(c.name) + "</th></tr>" + items.map(function (p) {
        return '<tr><td>' + esc(p.name) + (p.soldOut ? " (غير متاح حاليًا)" : "") + "</td><td class='num'>" + money(p.price) + "</td></tr>";
      }).join("");
    }).join("");
    $("printRoot").innerHTML = '<div class="plist"><h1>' + esc(SHOP.name) + "</h1>" +
      '<div class="sub">' + esc(SHOP.tagline) + " · " + esc(SHOP.openNote) + "</div>" +
      "<table><thead><tr><th>المنتج</th><th class='num'>السعر</th></tr></thead><tbody>" + rows + "</tbody></table></div>";
    window.print();
  }

  function init() {
    loadCart();
    renderShop();
    renderGrid();
    renderCart();
    $("search").addEventListener("input", function () { query = $("search").value; renderGrid(); });
    $("cartBtn").addEventListener("click", openDrawer);
    $("drawerClose").addEventListener("click", closeDrawer);
    $("scrim").addEventListener("click", closeDrawer);
    $("sendOrder").addEventListener("click", sendOrder);
    $("printMenu").addEventListener("click", printPriceList);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
