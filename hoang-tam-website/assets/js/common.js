/* ==========================================================================
   HOÀNG TÂM WEBSITE - SHARED LAYOUT, NAVIGATION, BASKET & FORM UTILITIES
   ========================================================================== */

(function () {
  const DATA = window.HT_DATA;
  const BASKET_KEY = "ht_quote_basket_v1";

  function slugify(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function getParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name) || "";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* --- Quote Basket (localStorage) --- */
  function getBasket() {
    try {
      const raw = localStorage.getItem(BASKET_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveBasket(items) {
    try {
      localStorage.setItem(BASKET_KEY, JSON.stringify(items));
    } catch (e) {}
    updateBadges();
  }

  function addToQuote(product) {
    if (!product || !product.id) return;
    const list = getBasket();
    if (!list.some((x) => x.id === product.id)) {
      list.push({
        id: product.id,
        title: product.title,
        category: product.category,
        image: product.image
      });
      saveBasket(list);
      showToast('Đã thêm "' + product.title + '" vào yêu cầu báo giá');
    } else {
      showToast("Sản phẩm đã có trong danh sách báo giá");
    }
  }

  function removeFromQuote(id) {
    const list = getBasket().filter((x) => x.id !== id);
    saveBasket(list);
  }

  function updateBadges() {
    const list = getBasket();
    const count = list.length;
    document.querySelectorAll("[data-basket-count]").forEach((el) => {
      el.textContent = count;
      if (el.classList.contains("float-badge") || el.classList.contains("cart-badge")) {
        el.classList.toggle("has-items", count > 0);
        if (el.classList.contains("float-badge")) {
          el.classList.toggle("show", count > 0);
        }
      }
    });
    renderCartPopover(list);
    try {
      window.dispatchEvent(new CustomEvent("ht:basket-change", { detail: list }));
    } catch (e) {}
  }

  function renderCartPopover(list) {
    const body = document.getElementById("ht-cart-items");
    const foot = document.getElementById("ht-cart-foot");
    if (!body) return;
    if (!list || !list.length) {
      body.innerHTML = `
        <div class="cart-empty">
          <p>Chưa có sản phẩm nào trong giỏ báo giá.</p>
          <a class="btn sm o" href="san-pham.html">Khám phá sản phẩm</a>
        </div>
      `;
      if (foot) foot.style.display = "none";
      return;
    }
    body.innerHTML = list
      .map(
        (item) => `
        <div class="cart-item">
          <a href="chi-tiet-san-pham.html?id=${encodeURIComponent(item.id)}" class="cart-thumb">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}">
          </a>
          <div class="cart-info">
            <a href="chi-tiet-san-pham.html?id=${encodeURIComponent(item.id)}" class="cart-title">${escapeHtml(item.title)}</a>
            <small>${escapeHtml(item.category)}</small>
          </div>
          <button type="button" class="cart-del" data-cart-remove="${escapeHtml(item.id)}" title="Xóa khỏi giỏ" aria-label="Xóa">×</button>
        </div>`
      )
      .join("");
    if (foot) foot.style.display = "flex";
  }

  /* --- Toast --- */
  let toastTimer = null;
  function showToast(msg) {
    let t = document.getElementById("ht-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "ht-toast";
      t.className = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* --- Shared Header, Topbar, Footer & Floating Dock --- */
  function renderChrome() {
    const active = document.body.getAttribute("data-nav") || "";
    const c = DATA.company;

    const topbarHTML = `
      <div class="topbar">
        <div class="w">
          <span>Hotline: <a href="${c.hotlineHref}">${c.hotline}</a> · Kinh doanh: <a href="${c.salesPhoneHref}">${c.salesPhone}</a></span>
          <span>Giờ làm việc: ${c.hours}</span>
        </div>
      </div>
    `;

    const dropdownLinks = DATA.groups
      .map(
        (g) =>
          `<a href="san-pham.html?nhom=${g.slug}"><i style="background:${g.color}"></i>${escapeHtml(g.name)}</a>`
      )
      .join("");

    const navItem = (key, href, label, extraClass) => {
      const cls = [extraClass || "", active === key ? "on" : ""].filter(Boolean).join(" ");
      return `<a href="${href}"${cls ? ` class="${cls}"` : ""}>${label}</a>`;
    };

    const isCapabilityActive = active === "projects" || active === "bidding" || active === "designs";

    const headerHTML = `
      <header class="site-header">
        <div class="w">
          <a class="logo" href="index.html" aria-label="Trang chủ Hoàng Tâm">
            <div class="logo-box"><img src="${DATA.logo}" alt="Logo Hoàng Tâm"></div>
          </a>
          <nav class="nav-main" aria-label="Điều hướng chính">
            ${navItem("about", "gioi-thieu.html", "Giới thiệu")}
            <div class="nav-dd">
              <a href="san-pham.html" class="${active === "products" ? "on" : ""}">Sản phẩm ▾</a>
              <div class="ddp">
                ${dropdownLinks}
                <a class="all" href="san-pham.html">Xem tất cả sản phẩm →</a>
              </div>
            </div>
            ${navItem("hatami", "giay-nhiet-hatami.html", "Giấy nhiệt HATAMI", "hot")}
            <div class="nav-dd">
              <a href="du-an.html" class="${isCapabilityActive ? "on" : ""}">Dự án &amp; Năng lực ▾</a>
              <div class="ddp ddp-sm">
                <a href="du-an.html" class="${active === "projects" ? "on" : ""}">Dự án</a>
                <a href="nang-luc-dau-thau.html" class="${active === "bidding" ? "on" : ""}">Năng lực đấu thầu</a>
                <a href="mau-thiet-ke.html" class="${active === "designs" ? "on" : ""}">Mẫu thiết kế</a>
              </div>
            </div>
            ${navItem("news", "tin-tuc.html", "Tin tức")}
            ${navItem("contact", "lien-he.html", "Liên hệ")}
          </nav>
          <div class="header-actions">
            <div class="cart-wrap" id="ht-cart-wrap">
              <button type="button" class="cart-btn" id="ht-cart-btn" title="Giỏ sản phẩm báo giá" aria-label="Giỏ hàng báo giá" aria-expanded="false">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2.5 3.5h2.7l2.2 11.2a1.5 1.5 0 0 0 1.5 1.2h9.4a1.5 1.5 0 0 0 1.4-1.1l1.8-7.3H6.2"/></svg>
                <span class="cart-badge" data-basket-count>0</span>
              </button>
              <div class="cart-pop" id="ht-cart-pop" aria-label="Giỏ sản phẩm quan tâm">
                <div class="cart-pop-head">
                  <strong>Giỏ báo giá (<span data-basket-count>0</span>)</strong>
                  <a href="bao-gia.html">Trang báo giá →</a>
                </div>
                <div class="cart-pop-body" id="ht-cart-items"></div>
                <div class="cart-pop-foot" id="ht-cart-foot">
                  <button type="button" class="cart-clear-btn" id="ht-cart-clear">Xóa hết</button>
                  <a class="btn sm" href="bao-gia.html">Gửi yêu cầu báo giá →</a>
                </div>
              </div>
            </div>
            <a class="btn" href="bao-gia.html">Nhận báo giá</a>
            <button type="button" class="mobile-toggle" id="ht-mobile-btn" aria-label="Mở menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>
          </div>
        </div>
        <div class="mobile-drawer" id="ht-mobile-drawer" aria-hidden="true">
          <nav class="m-nav" aria-label="Menu di động">
            <a href="gioi-thieu.html" class="m-link${active === "about" ? " on" : ""}">Giới thiệu</a>

            <div class="m-acc">
              <div class="m-acc-head">
                <a href="san-pham.html" class="m-link${active === "products" ? " on" : ""}">Sản phẩm</a>
                <button type="button" class="m-acc-toggle" data-m-acc="products" aria-expanded="false" aria-label="Mở danh mục sản phẩm">
                  <svg class="m-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
                </button>
              </div>
              <div class="m-acc-panel" data-m-panel="products">
                ${DATA.groups.map((g) => `<a href="san-pham.html?nhom=${g.slug}">${escapeHtml(g.name)}</a>`).join("")}
                <a href="san-pham.html" class="m-all">Xem tất cả sản phẩm →</a>
              </div>
            </div>

            <a href="giay-nhiet-hatami.html" class="m-link${active === "hatami" ? " on" : ""}">Giấy nhiệt HATAMI</a>

            <div class="m-acc">
              <div class="m-acc-head">
                <a href="du-an.html" class="m-link${isCapabilityActive ? " on" : ""}">Dự án &amp; Năng lực</a>
                <button type="button" class="m-acc-toggle" data-m-acc="capability" aria-expanded="false" aria-label="Mở menu Dự án & Năng lực">
                  <svg class="m-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
                </button>
              </div>
              <div class="m-acc-panel" data-m-panel="capability">
                <a href="du-an.html" class="${active === "projects" ? "on" : ""}">Dự án</a>
                <a href="nang-luc-dau-thau.html" class="${active === "bidding" ? "on" : ""}">Năng lực đấu thầu</a>
                <a href="mau-thiet-ke.html" class="${active === "designs" ? "on" : ""}">Mẫu thiết kế</a>
              </div>
            </div>

            <a href="tin-tuc.html" class="m-link${active === "news" ? " on" : ""}">Tin tức</a>

            <div class="m-acc">
              <div class="m-acc-head">
                <a href="lien-he.html" class="m-link${active === "contact" ? " on" : ""}">Liên hệ</a>
                <button type="button" class="m-acc-toggle" data-m-acc="more" aria-expanded="false" aria-label="Mở menu khác">
                  <svg class="m-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
                </button>
              </div>
              <div class="m-acc-panel" data-m-panel="more">
                <a href="qua-tang-theo-dip.html">Quà tặng theo dịp</a>
                <a href="quy-trinh-dat-hang.html">Quy trình đặt hàng</a>
                <a href="cau-hoi-thuong-gap.html">Câu hỏi thường gặp</a>
                <a href="tuyen-dung.html">Tuyển dụng</a>
                <a href="chinh-sach.html">Chính sách</a>
              </div>
            </div>
          </nav>

          <div class="m-actions">
            <a href="${c.hotlineHref}" class="btn out">Gọi ${c.hotline}</a>
            <a href="bao-gia.html" class="btn">Nhận báo giá</a>
          </div>
        </div>
        <div class="mobile-backdrop" id="ht-mobile-backdrop"></div>
      </header>
    `;

    const footerHTML = `
      <footer class="site-footer">
        <div class="w">
          <div class="footer-grid">
            <div>
              <b>${c.name}</b>
              <p>Mã số thuế: ${c.taxCode}</p>
              <p>Website: <a href="index.html">${c.website}</a></p>
              <p>Email: <a href="mailto:${c.email}">${c.email}</a></p>
              <p>Hotline: <a href="${c.hotlineHref}">${c.hotline}</a></p>
              <p>Kinh doanh: <a href="${c.salesPhoneHref}">${c.salesPhone}</a></p>
            </div>
            <div>
              <b>Địa chỉ</b>
              <p>Trụ sở: ${c.hqAddress}</p>
              <p>Văn phòng: ${c.officeAddress}</p>
            </div>
            <div>
              <b>Xưởng sản xuất</b>
              <p>${c.factoryAddress}</p>
              <p>Fanpage: <a href="${c.fanpage}" target="_blank" rel="noopener">${c.fanpageText}</a></p>
              <p>Giấy nhiệt: <a href="giay-nhiet-hatami.html">${c.hatamiWebsite}</a></p>
            </div>
            <div>
              <b>Danh mục</b>
              <p><a href="san-pham.html?nhom=qua-tang-doanh-nghiep">Quà tặng doanh nghiệp</a></p>
              <p><a href="san-pham.html?nhom=in-an-gia-cong">In ấn gia công</a></p>
              <p><a href="san-pham.html?nhom=hop-gio-qua-tet">Hộp giỏ quà Tết</a></p>
              <p><a href="san-pham.html?nhom=qua-tang-trung-thu">Quà tặng Trung Thu</a></p>
              <p><a href="giay-nhiet-hatami.html">Giấy in nhiệt HATAMI</a></p>
            </div>
          </div>
          <div class="footer-cp">
            <a href="giay-nhiet-hatami.html">Giấy in nhiệt HATAMI</a> ·
            <a href="du-an.html">Dự án</a> ·
            <a href="tin-tuc.html">Tin tức</a> ·
            <a href="qua-tang-theo-dip.html">Quà tặng theo dịp</a> ·
            <a href="quy-trinh-dat-hang.html">Quy trình đặt hàng</a> ·
            <a href="cau-hoi-thuong-gap.html">Câu hỏi thường gặp</a> ·
            <a href="tuyen-dung.html">Tuyển dụng</a> ·
            <a href="chinh-sach.html">Chính sách</a> ·
            <a href="lien-he.html">Liên hệ</a> ·
            <span>© Công ty TNHH SX TM DV Hoàng Tâm</span>
          </div>
        </div>
      </footer>
      <div class="float-dock" aria-label="Liên hệ nhanh">
        <a class="float-btn call" href="${c.hotlineHref}" title="Gọi hotline ${c.hotline}" aria-label="Gọi hotline">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></svg>
        </a>
        <a class="float-btn zalo" href="${c.zaloUrl}" target="_blank" rel="noopener" title="Chat Zalo Hoàng Tâm" aria-label="Chat Zalo">Zalo</a>
        <a class="float-btn quote" href="bao-gia.html" title="Yêu cầu báo giá" aria-label="Yêu cầu báo giá">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>
          <span class="float-badge" data-basket-count>0</span>
        </a>
      </div>
    `;

    const headerMount = document.getElementById("ht-header");
    if (headerMount) headerMount.innerHTML = topbarHTML + headerHTML;
    else document.body.insertAdjacentHTML("afterbegin", topbarHTML + headerHTML);

    const footerMount = document.getElementById("ht-footer");
    if (footerMount) footerMount.innerHTML = footerHTML;
    else document.body.insertAdjacentHTML("beforeend", footerHTML);

    const mBtn = document.getElementById("ht-mobile-btn");
    const mDrawer = document.getElementById("ht-mobile-drawer");
    const mBackdrop = document.getElementById("ht-mobile-backdrop");
    const iconMenu = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`;
    const iconClose = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
    function setMobileOpen(open) {
      if (!mBtn || !mDrawer) return;
      mDrawer.classList.toggle("open", open);
      mDrawer.setAttribute("aria-hidden", String(!open));
      mBtn.setAttribute("aria-expanded", String(open));
      mBtn.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
      mBtn.innerHTML = open ? iconClose : iconMenu;
      document.body.classList.toggle("m-menu-open", open);
      if (mBackdrop) mBackdrop.classList.toggle("open", open);
    }
    if (mBtn && mDrawer) {
      mBtn.setAttribute("aria-expanded", "false");
      mBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = !mDrawer.classList.contains("open");
        setMobileOpen(willOpen);
      });
      if (mBackdrop) {
        mBackdrop.addEventListener("click", () => setMobileOpen(false));
      }
      mDrawer.addEventListener("click", (e) => {
        const toggleBtn = e.target.closest(".m-acc-toggle");
        if (!toggleBtn) return;
        e.preventDefault();
        const key = toggleBtn.getAttribute("data-m-acc");
        const acc = toggleBtn.closest(".m-acc");
        const panel = mDrawer.querySelector(`[data-m-panel="${key}"]`);
        const isOpen = acc && acc.classList.contains("open");
        mDrawer.querySelectorAll(".m-acc.open").forEach((el) => {
          el.classList.remove("open");
          const tb = el.querySelector(".m-acc-toggle");
          if (tb) tb.setAttribute("aria-expanded", "false");
        });
        if (!isOpen && acc && panel) {
          acc.classList.add("open");
          toggleBtn.setAttribute("aria-expanded", "true");
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && mDrawer.classList.contains("open")) {
          setMobileOpen(false);
        }
      });
    }

    const cartWrap = document.getElementById("ht-cart-wrap");
    const cartBtn = document.getElementById("ht-cart-btn");
    const cartPop = document.getElementById("ht-cart-pop");
    const cartClear = document.getElementById("ht-cart-clear");
    if (cartBtn && cartPop && cartWrap) {
      cartBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = cartPop.classList.toggle("open");
        cartBtn.setAttribute("aria-expanded", String(isOpen));
      });
      cartPop.addEventListener("click", (e) => {
        const delBtn = e.target.closest("[data-cart-remove]");
        if (delBtn) {
          removeFromQuote(delBtn.getAttribute("data-cart-remove"));
        }
      });
      if (cartClear) {
        cartClear.addEventListener("click", () => {
          saveBasket([]);
          showToast("Đã xóa toàn bộ sản phẩm trong giỏ báo giá");
        });
      }
      document.addEventListener("click", (e) => {
        if (!cartWrap.contains(e.target) && cartPop.classList.contains("open")) {
          cartPop.classList.remove("open");
          cartBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    updateBadges();
  }

  /* --- Render Reusable Product Card --- */
  function renderProductCard(p, opts) {
    opts = opts || {};
    const pos = p.objectPosition ? ` style="object-position:${escapeHtml(p.objectPosition)}"` : "";
    const metaHtml = opts.showMeta && p.meta ? `<div class="meta-line">${escapeHtml(p.meta)}</div>` : "";
    const quoteBtnHtml = opts.showQuoteBtn
      ? `<div class="card-actions"><button type="button" class="btn-card-quote" data-add-quote="${escapeHtml(p.id)}">Nhận báo giá →</button></div>`
      : "";

    return `
      <div class="pc" data-product-card="${escapeHtml(p.id)}">
        <a href="chi-tiet-san-pham.html?id=${encodeURIComponent(p.id)}" class="ph">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy"${pos}>
        </a>
        <div class="pb">
          <small>${escapeHtml(p.category)}</small>
          <h3><a href="chi-tiet-san-pham.html?id=${encodeURIComponent(p.id)}">${escapeHtml(p.title)}</a></h3>
          ${metaHtml}
          <span class="pr-label">${escapeHtml(p.price || "Giá: Liên hệ")}</span>
          ${quoteBtnHtml}
        </div>
      </div>
    `;
  }

  /* --- Category SVG Icon Helper --- */
  function getCategorySvg(catName) {
    const n = catName.toLowerCase();
    if (n.includes("gốm")) return '<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17"/>';
    if (n.includes("thủy tinh")) return '<path d="M7 4h10l-1 14a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2zM8 10h8"/>';
    if (n.includes("mạ vàng") || n.includes("cúp")) return '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>';
    if (n.includes("giữ nhiệt")) return '<path d="M10 3h4M10 3v3M14 3v3M8 6h8v3H8zM8 9v10a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V9"/>';
    if (n.includes("kỷ niệm") || n.includes("biểu trưng")) return '<circle cx="12" cy="9" r="5"/><path d="M9 13l-2 8 5-3 5 3-2-8"/>';
    if (n.includes("sổ tay")) return '<path d="M6 4h11a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6zM6 4v16M9 8h6"/>';
    if (n.includes("gift set") || n.includes("hộp quà tặng") || n.includes("hộp quà tết")) return '<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M7.5 8a2.5 2.5 0 1 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 1 1 0 5"/>';
    if (n.includes("giỏ quà")) return '<path d="M4 10h16l-2 10H6zM8 10l4-6 4 6"/>';
    if (n.includes("áo mưa")) return '<path d="M7 15a4 4 0 0 1 0-8 5 5 0 0 1 9.5 1A3.5 3.5 0 0 1 16 15zM8 18l-1 2M12 18l-1 2M16 18l-1 2"/>';
    if (n.includes("dù")) return '<path d="M4 12a8 8 0 0 1 16 0zM12 12v6a2 2 0 0 0 4 0"/>';
    if (n.includes("nón")) return '<path d="M4 15a8 8 0 0 1 16 0v2H4zM4 13h9a3 3 0 0 0 3-3"/>';
    if (n.includes("đồng hồ")) return '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
    if (n.includes("vali")) return '<rect x="5" y="8" width="14" height="12" rx="2"/><path d="M9 8V5h6v3M5 13h14"/>';
    if (n.includes("áo thun")) return '<path d="M8 4l-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 0 1-8 0"/>';
    if (n.includes("đồ gia dụng")) return '<path d="M4 11l8-7 8 7M6 10v10h12V10"/>';
    if (n.includes("điện gia dụng")) return '<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>';
    if (n.includes("namecard")) return '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 11h6M7 14h4"/>';
    if (n.includes("bao thư")) return '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 8l9 6 9-6"/>';
    if (n.includes("nhãn dán")) return '<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1"/>';
    if (n.includes("bìa trình ký")) return '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
    if (n.includes("túi giấy")) return '<path d="M6 8h12l1 12H5zM9 8a3 3 0 0 1 6 0"/>';
    if (n.includes("catalogue")) return '<path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>';
    if (n.includes("lịch")) return '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M4 11h16M8 3v4M16 3v4"/>';
    if (n.includes("poster") || n.includes("standee")) return '<rect x="4" y="3" width="16" height="12" rx="1"/><path d="M12 15v6M8 21h8"/>';
    if (n.includes("hộp") && n.includes("bánh")) return '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>';
    if (n.includes("giấy in nhiệt")) return '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>';
    return '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18"/>';
  }

  /* --- Global Form Validation & Submission --- */
  function bindForm(formSelector, config) {
    const form = typeof formSelector === "string" ? document.querySelector(formSelector) : formSelector;
    if (!form) return;
    config = config || {};

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      let valid = true;
      const alertBox = form.querySelector(".form-alert");
      if (alertBox) {
        alertBox.className = "form-alert";
        alertBox.textContent = "";
      }

      form.querySelectorAll("[data-required]").forEach((field) => {
        const err = field.parentElement.querySelector(".er");
        const val = (field.value || "").trim();
        let msg = "";
        if (!val) {
          msg = field.getAttribute("data-msg") || "Vui lòng nhập thông tin này";
        } else if (field.type === "tel" && !/^[0-9+\s().-]{8,15}$/.test(val)) {
          msg = "Số điện thoại chưa đúng định dạng";
        } else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          msg = "Email chưa đúng định dạng";
        }

        if (msg) {
          valid = false;
          field.classList.add("invalid");
          if (err) err.textContent = msg;
        } else {
          field.classList.remove("invalid");
          if (err) err.textContent = "";
        }
      });

      // Validate optional email if filled
      form.querySelectorAll('input[type="email"]:not([data-required])').forEach((field) => {
        const err = field.parentElement.querySelector(".er");
        const val = (field.value || "").trim();
        if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          valid = false;
          field.classList.add("invalid");
          if (err) err.textContent = "Email chưa đúng định dạng";
        } else {
          field.classList.remove("invalid");
          if (err) err.textContent = "";
        }
      });

      if (!valid) {
        if (alertBox) {
          alertBox.className = "form-alert error";
          alertBox.textContent = "Vui lòng kiểm tra lại các trường thông tin được đánh dấu đỏ.";
        }
        return;
      }

      if (alertBox) {
        alertBox.className = "form-alert success";
        alertBox.textContent =
          config.successMessage ||
          "Cảm ơn bạn! Yêu cầu đã được ghi nhận. Đội ngũ Hoàng Tâm sẽ liên hệ tư vấn trong giờ làm việc (8h – 17h).";
      }
      if (typeof config.onSuccess === "function") config.onSuccess(form);
      form.reset();
    });
  }

  /* --- Global Event Delegation for "Nhận báo giá →" buttons --- */
  document.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-add-quote]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const id = btn.getAttribute("data-add-quote");
    const prod = DATA.products.find((x) => x.id === id);
    if (prod) {
      addToQuote(prod);
    }
  });

  document.addEventListener("DOMContentLoaded", renderChrome);

  window.HT = {
    slugify,
    getParam,
    escapeHtml,
    getBasket,
    saveBasket,
    addToQuote,
    removeFromQuote,
    updateBadges,
    showToast,
    renderProductCard,
    getCategorySvg,
    bindForm
  };
})();
