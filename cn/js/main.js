/**
 * 潘鸣曦个人作品集 · 原生交互脚本
 * 兼容本地 file:// 双击打开与静态托管部署，无外部依赖
 */
(function () {
  "use strict";

  const root = document.documentElement;
  const THEME_STORAGE_KEY = "panmingxi_theme";

  /* --------------------------------------------------------------------------
   * 1. 深色 / 浅色模式切换
   * ----------------------------------------------------------------------- */
  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY);
    } catch (_) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_) {
      // 忽略隐私模式或本地受限环境的存储错误
    }
  }

  function applyTheme(theme) {
    const normalized = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", normalized);
    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      const nextLabel = normalized === "dark" ? "切换到浅色模式" : "切换到深色模式";
      toggleBtn.setAttribute("aria-label", nextLabel);
      toggleBtn.setAttribute("title", nextLabel);
    }
  }

  const savedTheme = getSavedTheme();
  applyTheme(savedTheme || root.getAttribute("data-theme") || "dark");

  const themeToggleBtn = document.getElementById("theme-toggle");
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      saveTheme(next);
    });
  }

  /* --------------------------------------------------------------------------
   * 2. 轻量 Toast 提示
   * ----------------------------------------------------------------------- */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  /* --------------------------------------------------------------------------
   * 3. 图片加载兜底（防止替换路径期间出现破图图标）
   * ----------------------------------------------------------------------- */
  function buildFallbackSvg(label) {
    const safeLabel = (label || "IMAGE PLACEHOLDER").replace(/[<>&"']/g, "");
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750">' +
      '<defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#111827"/><stop offset="100%" stop-color="#1e293b"/>' +
      "</linearGradient></defs>" +
      '<rect width="1200" height="750" fill="url(#g)"/>' +
      '<text x="600" y="385" text-anchor="middle" fill="#94a3b8" ' +
      'font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="28">' +
      safeLabel +
      "</text></svg>";
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  document.querySelectorAll("img[data-fallback-label]").forEach(function (img) {
    img.addEventListener("error", function handleImgError() {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "true";
      img.src = buildFallbackSvg(img.getAttribute("data-fallback-label"));
    });
  });

  /* --------------------------------------------------------------------------
   * 4. 移动端导航菜单
   * ----------------------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const navLinksContainer = document.getElementById("nav-links");

  function setMobileMenu(open) {
    if (!mobileMenuBtn || !navLinksContainer) return;
    navLinksContainer.classList.toggle("is-open", open);
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
  }

  if (mobileMenuBtn && navLinksContainer) {
    mobileMenuBtn.addEventListener("click", function () {
      const isOpen = navLinksContainer.classList.contains("is-open");
      setMobileMenu(!isOpen);
    });

    navLinksContainer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMobileMenu(false);
      });
    });

    document.addEventListener("click", function (event) {
      if (
        navLinksContainer.classList.contains("is-open") &&
        !navLinksContainer.contains(event.target) &&
        !mobileMenuBtn.contains(event.target)
      ) {
        setMobileMenu(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 5. 作品分类筛选
   * ----------------------------------------------------------------------- */
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const workCards = Array.from(document.querySelectorAll(".work-card"));

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const category = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach(function (item) {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      workCards.forEach(function (card) {
        const cardCat = card.getAttribute("data-category") || "";
        const matched = category === "all" || cardCat === category;
        card.classList.toggle("is-hidden", !matched);
      });
    });
  });

  /* --------------------------------------------------------------------------
   * 6. 作品灯箱弹窗（Lightbox）
   * ----------------------------------------------------------------------- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCategory = document.getElementById("lightbox-category");
  const lightboxYear = document.getElementById("lightbox-year");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxDesc = document.getElementById("lightbox-desc");
  const lightboxTags = document.getElementById("lightbox-tags");
  const lightboxDemoBtn = document.getElementById("lightbox-demo-btn");
  const lightboxCloseBtn = document.getElementById("lightbox-close");
  const lightboxPrevBtn = document.getElementById("lightbox-prev");
  const lightboxNextBtn = document.getElementById("lightbox-next");

  let activeCardIndex = -1;
  let lastFocusedEl = null;

  function getVisibleCards() {
    return workCards.filter(function (card) {
      return !card.classList.contains("is-hidden");
    });
  }

  function renderLightbox(card) {
    if (!card || !lightbox) return;

    const imgEl = card.querySelector(".work-cover-btn img");
    const catEl = card.querySelector(".work-category-label");
    const yearEl = card.querySelector(".work-year");
    const titleEl = card.querySelector(".work-title");
    const detailEl = card.querySelector(".work-detail-text");
    const descEl = card.querySelector(".work-desc");
    const tags = Array.from(card.querySelectorAll(".tag-list .tag"));
    const demoLink = card.querySelector(".work-demo-link");

    if (lightboxImg && imgEl) {
      lightboxImg.src = imgEl.currentSrc || imgEl.getAttribute("src") || "";
      lightboxImg.alt = imgEl.getAttribute("alt") || "";
    }
    if (lightboxCategory) {
      lightboxCategory.textContent = catEl ? catEl.textContent.trim() : "";
    }
    if (lightboxYear) {
      lightboxYear.textContent = yearEl ? yearEl.textContent.trim() : "";
    }
    if (lightboxTitle) {
      lightboxTitle.textContent = titleEl ? titleEl.textContent.trim() : "";
    }
    if (lightboxDesc) {
      const fullText = detailEl ? detailEl.textContent.trim() : descEl ? descEl.textContent.trim() : "";
      lightboxDesc.textContent = fullText;
    }
    if (lightboxTags) {
      lightboxTags.innerHTML = "";
      tags.forEach(function (tag) {
        const li = document.createElement("li");
        li.className = "tag";
        li.textContent = tag.textContent.trim();
        lightboxTags.appendChild(li);
      });
    }
    if (lightboxDemoBtn) {
      const href = demoLink ? demoLink.getAttribute("href") : "#";
      const label = demoLink ? demoLink.textContent.trim() : "在线试玩 / 演示";
      lightboxDemoBtn.setAttribute("href", href || "#");
      lightboxDemoBtn.textContent = label;
      if (href && href !== "#") {
        lightboxDemoBtn.setAttribute("target", "_blank");
        lightboxDemoBtn.setAttribute("rel", "noopener noreferrer");
      } else {
        lightboxDemoBtn.removeAttribute("target");
      }
    }
  }

  function openLightbox(card, triggerEl) {
    if (!lightbox || !card) return;
    const visible = getVisibleCards();
    activeCardIndex = visible.indexOf(card);
    lastFocusedEl = triggerEl || document.activeElement;

    renderLightbox(card);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lightboxCloseBtn) lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function stepLightbox(delta) {
    const visible = getVisibleCards();
    if (!visible.length) return;
    activeCardIndex = (activeCardIndex + delta + visible.length) % visible.length;
    renderLightbox(visible[activeCardIndex]);
  }

  workCards.forEach(function (card) {
    const coverBtn = card.querySelector(".work-cover-btn");
    const detailBtn = card.querySelector(".work-detail-btn");
    [coverBtn, detailBtn].forEach(function (trigger) {
      if (!trigger) return;
      trigger.addEventListener("click", function () {
        openLightbox(card, trigger);
      });
    });
  });

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener("click", closeLightbox);
  }
  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener("click", function () {
      stepLightbox(-1);
    });
  }
  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener("click", function () {
      stepLightbox(1);
    });
  }
  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
  });

  /* --------------------------------------------------------------------------
   * 7. 占位演示链接友好提示（href="#" 时不跳回顶部）
   * ----------------------------------------------------------------------- */
  document.addEventListener("click", function (event) {
    const link = event.target.closest(".work-demo-link, #lightbox-demo-btn");
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || href === "#") {
      event.preventDefault();
      showToast("演示地址待配置：请在 index.html 中替换为实际链接");
    }
  });

  /* --------------------------------------------------------------------------
   * 8. 一键复制邮箱（动态拼接，避免纯文本邮箱暴露给爬虫）
   * ----------------------------------------------------------------------- */
  const copyEmailBtn = document.getElementById("copy-email-btn");

  function copyTextFallback(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", function () {
      const user = copyEmailBtn.getAttribute("data-email-user") || "";
      const domain = copyEmailBtn.getAttribute("data-email-domain") || "";
      if (!user || !domain) return;

      const email = user + "@" + domain;

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard
          .writeText(email)
          .then(function () {
            showToast("邮箱已复制：" + email);
          })
          .catch(function () {
            if (copyTextFallback(email)) {
              showToast("邮箱已复制：" + email);
            } else {
              showToast("请手动复制邮箱：" + email);
            }
          });
      } else {
        if (copyTextFallback(email)) {
          showToast("邮箱已复制：" + email);
        } else {
          showToast("请手动复制邮箱：" + email);
        }
      }
    });
  }
})();
