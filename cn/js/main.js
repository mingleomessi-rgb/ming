/**
 * 潘鸣曦个人作品集 · 原生交互与动态渲染引擎（panmingxi.cn）
 * 零外部依赖，兼容 file:// 本地预览与 Cloudflare Pages 静态托管
 */
(function () {
  "use strict";

  var data = window.PORTFOLIO_DATA || {};
  var root = document.documentElement;
  var THEME_STORAGE_KEY = "panmingxi_theme";
  var reducedMotionQuery =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var colorSchemeQuery =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: light)");

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  /* --------------------------------------------------------------------------
   * 1. 通用工具函数
   * ----------------------------------------------------------------------- */
  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function buildFallbackSvg(label) {
    var safeLabel = (label || "PORTFOLIO").replace(/[<>&"']/g, "");
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750">' +
      '<defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#111827"/><stop offset="100%" stop-color="#1e293b"/>' +
      "</linearGradient></defs>" +
      '<rect width="1200" height="750" fill="url(#g)"/>' +
      '<text x="600" y="385" text-anchor="middle" fill="#94a3b8" ' +
      'font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="24">' +
      safeLabel +
      "</text></svg>";
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function bindImageFallback(img, label) {
    if (!img) return;
    img.addEventListener("error", function () {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "true";
      img.src = buildFallbackSvg(label || img.getAttribute("data-fallback-label"));
    });
  }

  /* --------------------------------------------------------------------------
   * 2. 轻量底部 Toast 提示
   * ----------------------------------------------------------------------- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl || !message) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  function copyToClipboard(text, successMsg) {
    if (!text) return;
    function fallback() {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (_) {
        ok = false;
      }
      document.body.removeChild(textarea);
      showToast(ok ? successMsg : "请手动复制：" + text);
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          showToast(successMsg);
        })
        .catch(fallback);
    } else {
      fallback();
    }
  }

  /* --------------------------------------------------------------------------
   * 3. 深色 / 浅色主题系统（默认跟随系统 + localStorage 持久化）
   * ----------------------------------------------------------------------- */
  var heroCanvasApi = null;

  function getSavedTheme() {
    try {
      var val = localStorage.getItem(THEME_STORAGE_KEY);
      return val === "light" || val === "dark" ? val : null;
    } catch (_) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_) {
      // 忽略受限环境下的存储异常
    }
  }

  function getSystemTheme() {
    return colorSchemeQuery && colorSchemeQuery.matches ? "light" : "dark";
  }

  function applyTheme(theme) {
    var normalized = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", normalized);

    var metaTheme = document.getElementById("meta-theme-color");
    if (metaTheme) {
      metaTheme.setAttribute("content", normalized === "light" ? "#f6f5f2" : "#0a0c10");
    }

    var toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      var nextLabel = normalized === "dark" ? "切换到浅色模式" : "切换到深色模式";
      toggleBtn.setAttribute("aria-label", nextLabel);
      toggleBtn.setAttribute("title", nextLabel);
    }

    if (heroCanvasApi) {
      heroCanvasApi.syncTheme(normalized);
    }
  }

  applyTheme(getSavedTheme() || getSystemTheme());

  var themeToggleBtn = document.getElementById("theme-toggle");
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      var current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      var next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      saveTheme(next);
    });
  }

  if (colorSchemeQuery && typeof colorSchemeQuery.addEventListener === "function") {
    colorSchemeQuery.addEventListener("change", function (event) {
      if (!getSavedTheme()) {
        applyTheme(event.matches ? "light" : "dark");
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 4. Hero 首屏轻量化互动微光画布（适配 reduced-motion 与可见性节流）
   * ----------------------------------------------------------------------- */
  function initHeroCanvas() {
    var canvas = document.getElementById("hero-canvas");
    var heroSection = document.getElementById("about");
    if (!canvas || !heroSection) return null;

    var ctx = canvas.getContext("2d");
    if (!ctx) return null;

    var width = 0;
    var height = 0;
    var dpr = 1;
    var rafId = null;
    var isHeroVisible = true;
    var currentTheme = root.getAttribute("data-theme") === "light" ? "light" : "dark";

    var pointer = {
      x: -9999,
      y: -9999,
      tx: -9999,
      ty: -9999,
      nx: 0,
      ny: 0,
      active: false
    };

    var particles = [];
    var PARTICLE_COUNT = 36;

    function createParticles() {
      particles = [];
      for (var i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.24,
          radius: 1 + Math.random() * 1.4,
          depth: 0.4 + Math.random() * 0.8,
          alpha: 0.2 + Math.random() * 0.42
        });
      }
    }

    function resize() {
      var rect = heroSection.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!particles.length) createParticles();
      if (prefersReducedMotion()) drawFrame(false);
    }

    function getPalette() {
      if (currentTheme === "light") {
        return {
          gridDot: "rgba(20, 22, 26, 0.085)",
          gridGlow: "rgba(37, 99, 235, ",
          particle: "rgba(37, 99, 235, ",
          line: "rgba(37, 99, 235, ",
          halo: "rgba(37, 99, 235, 0.065)"
        };
      }
      return {
        gridDot: "rgba(255, 255, 255, 0.065)",
        gridGlow: "rgba(122, 162, 247, ",
        particle: "rgba(148, 179, 253, ",
        line: "rgba(122, 162, 247, ",
        halo: "rgba(122, 162, 247, 0.08)"
      };
    }

    function drawFrame(animateParticles) {
      ctx.clearRect(0, 0, width, height);
      var palette = getPalette();

      // 指针平滑动效跟随
      if (pointer.active) {
        pointer.x += (pointer.tx - pointer.x) * 0.12;
        pointer.y += (pointer.ty - pointer.y) * 0.12;
      }

      // 1. 柔和光标微光晕
      if (pointer.active) {
        var glowGrad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          240
        );
        glowGrad.addColorStop(0, palette.halo);
        glowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glowGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. 克制建筑点阵网格（随光标产生微弱高亮与视差）
      var gap = 42;
      var offsetX = pointer.active ? -pointer.nx * 6 : 0;
      var offsetY = pointer.active ? -pointer.ny * 6 : 0;

      for (var gx = gap * 0.5; gx < width; gx += gap) {
        for (var gy = gap * 0.5; gy < height; gy += gap) {
          var dx = gx - pointer.x;
          var dy = gy - pointer.y;
          var distSq = dx * dx + dy * dy;

          if (pointer.active && distSq < 25600) {
            var strength = 1 - Math.sqrt(distSq) / 160;
            ctx.fillStyle = palette.gridGlow + (0.1 + strength * 0.36).toFixed(3) + ")";
            ctx.beginPath();
            ctx.arc(gx + offsetX, gy + offsetY, 1.05 + strength * 0.9, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = palette.gridDot;
            ctx.fillRect(gx + offsetX - 0.6, gy + offsetY - 0.6, 1.2, 1.2);
          }
        }
      }

      // 3. 低饱和星尘粒子与邻近微弱连线
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (animateParticles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        var px = p.x + (pointer.active ? pointer.nx * 14 * p.depth : 0);
        var py = p.y + (pointer.active ? pointer.ny * 14 * p.depth : 0);

        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = palette.particle + p.alpha.toFixed(2) + ")";
        ctx.fill();

        if (pointer.active) {
          var pdx = px - pointer.x;
          var pdy = py - pointer.y;
          var pDist = Math.sqrt(pdx * pdx + pdy * pdy);
          if (pDist < 150) {
            var lineAlpha = (1 - pDist / 150) * 0.22;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = palette.line + lineAlpha.toFixed(3) + ")";
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    }

    function tick() {
      if (!isHeroVisible || document.hidden || prefersReducedMotion()) {
        rafId = null;
        return;
      }
      drawFrame(true);
      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (prefersReducedMotion()) {
        drawFrame(false);
        return;
      }
      if (!rafId && isHeroVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    heroSection.addEventListener("pointermove", function (event) {
      var rect = heroSection.getBoundingClientRect();
      pointer.tx = event.clientX - rect.left;
      pointer.ty = event.clientY - rect.top;
      if (!pointer.active) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
        pointer.active = true;
      }
      pointer.nx = (pointer.tx / Math.max(1, rect.width) - 0.5) * 2;
      pointer.ny = (pointer.ty / Math.max(1, rect.height) - 0.5) * 2;
      if (prefersReducedMotion()) drawFrame(false);
    });

    heroSection.addEventListener("pointerleave", function () {
      pointer.active = false;
      pointer.nx = 0;
      pointer.ny = 0;
      if (prefersReducedMotion()) drawFrame(false);
    });

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          isHeroVisible = entries[0] ? entries[0].isIntersecting : true;
          if (isHeroVisible) startLoop();
          else stopLoop();
        },
        { threshold: 0.02 }
      );
      io.observe(heroSection);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopLoop();
      else startLoop();
    });

    if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", function () {
        if (prefersReducedMotion()) {
          stopLoop();
          drawFrame(false);
        } else {
          startLoop();
        }
      });
    }

    window.addEventListener("resize", resize);
    resize();
    startLoop();

    return {
      syncTheme: function (theme) {
        currentTheme = theme;
        if (prefersReducedMotion() || !rafId) {
          drawFrame(false);
        }
      }
    };
  }

  heroCanvasApi = initHeroCanvas();

  /* --------------------------------------------------------------------------
   * 5. 个人资料、履历、技能与联系方式动态水合
   * ----------------------------------------------------------------------- */
  function hydrateProfileAndMeta() {
    var meta = data.meta || {};
    var profile = data.profile || {};

    if (meta.siteTitle) document.title = meta.siteTitle;
    var descMeta = document.querySelector('meta[name="description"]');
    if (descMeta && meta.siteDescription) {
      descMeta.setAttribute("content", meta.siteDescription);
    }

    var brandName = document.getElementById("brand-name");
    var brandDomain = document.getElementById("brand-domain");
    if (brandName && meta.brandName) brandName.textContent = meta.brandName;
    if (brandDomain && meta.brandDomain) brandDomain.textContent = meta.brandDomain;

    var mapText = {
      "hero-badge-text": profile.badgeText,
      "hero-name": profile.name,
      "hero-name-en": profile.nameEn,
      "hero-role": profile.role,
      "hero-bio": profile.bio,
      "profile-city": profile.city,
      "profile-focus": profile.focus
    };

    Object.keys(mapText).forEach(function (id) {
      var el = document.getElementById(id);
      if (el && mapText[id]) el.textContent = mapText[id];
    });

    var avatarImg = document.getElementById("profile-avatar");
    if (avatarImg && profile.avatar) {
      avatarImg.src = profile.avatar;
      avatarImg.alt = profile.avatarAlt || profile.name || "个人形象";
      bindImageFallback(avatarImg, "PMX · DIGITAL STUDIO");
    }

    var resumeBtn = document.getElementById("resume-download-btn");
    if (resumeBtn) {
      if (profile.resumeUrl) {
        resumeBtn.setAttribute("href", profile.resumeUrl);
        if (profile.resumeFilename) {
          resumeBtn.setAttribute("download", profile.resumeFilename);
        }
        resumeBtn.hidden = false;
      } else {
        resumeBtn.hidden = true;
      }
    }

    var statsWrap = document.getElementById("profile-stats");
    if (statsWrap && Array.isArray(profile.stats)) {
      statsWrap.innerHTML = "";
      profile.stats.forEach(function (item) {
        var box = createEl("div", "profile-stat");
        box.appendChild(createEl("span", "profile-stat-label", item.label || ""));
        box.appendChild(createEl("span", "profile-stat-value", item.value || ""));
        statsWrap.appendChild(box);
      });
    }

    var footerCopy = document.getElementById("footer-copyright");
    if (footerCopy && meta.brandName) {
      footerCopy.textContent =
        "© " +
        (meta.copyrightYear || "2026") +
        " " +
        meta.brandName +
        (meta.brandDomain ? " · " + meta.brandDomain : "");
    }
  }

  function renderTimeline() {
    var list = document.getElementById("timeline-list");
    var items = Array.isArray(data.timeline) ? data.timeline : [];
    if (!list) return;

    list.innerHTML = "";
    items.forEach(function (entry) {
      var li = createEl("li", "timeline-item");
      li.appendChild(createEl("span", "timeline-period", entry.period || ""));
      li.appendChild(createEl("h4", "timeline-title", entry.title || ""));
      li.appendChild(createEl("p", "timeline-org", entry.org || ""));
      li.appendChild(createEl("p", "timeline-detail", entry.detail || ""));
      list.appendChild(li);
    });
  }

  function renderSkills() {
    var skills = data.skills || {};
    var capWrap = document.getElementById("core-capabilities");
    var toolkitWrap = document.getElementById("toolkit-groups");

    if (capWrap && Array.isArray(skills.coreCapabilities)) {
      capWrap.innerHTML = "";
      skills.coreCapabilities.forEach(function (cap, idx) {
        var card = createEl("article", "capability-card");
        var num = String(idx + 1).padStart(2, "0");
        card.appendChild(createEl("span", "capability-index", num));

        var body = createEl("div");
        body.appendChild(createEl("h4", "capability-title", cap.title || ""));
        body.appendChild(createEl("p", "capability-desc", cap.description || ""));
        card.appendChild(body);
        capWrap.appendChild(card);
      });
    }

    if (toolkitWrap && Array.isArray(skills.toolkitGroups)) {
      toolkitWrap.innerHTML = "";
      skills.toolkitGroups.forEach(function (group) {
        var box = createEl("div", "toolkit-group");
        box.appendChild(createEl("h4", "toolkit-group-title", group.title || ""));

        var ul = createEl("ul", "skill-pills");
        (group.items || []).forEach(function (skill) {
          ul.appendChild(createEl("li", "skill-pill", skill));
        });
        box.appendChild(ul);
        toolkitWrap.appendChild(box);
      });
    }
  }

  function getSocialIconSvg(id) {
    if (id === "github") {
      return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"></path></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M7 7h10v10"></path></svg>';
  }

  function renderContact() {
    var contact = data.contact || {};
    var headingEl = document.getElementById("contact-heading");
    var descEl = document.getElementById("contact-desc");
    if (headingEl && contact.heading) headingEl.textContent = contact.heading;
    if (descEl && contact.description) descEl.textContent = contact.description;

    // 邮箱采用 JS 动态拼接渲染：页面明文展示同时降低静态 HTML 爬虫抓取风险
    var emailDisplay = document.getElementById("email-display");
    var copyEmailBtn = document.getElementById("copy-email-btn");
    var user = (contact.emailUser || "").trim();
    var domain = (contact.emailDomain || "").trim();
    var fullEmail = user && domain ? user + "@" + domain : "";

    if (emailDisplay) {
      emailDisplay.textContent = fullEmail;
    }
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener("click", function () {
        if (!fullEmail) return;
        copyToClipboard(fullEmail, "已复制邮箱：" + fullEmail);
      });
    }

    // 社交平台入口：url 与 copyText 均为空的项自动隐藏
    var socialWrap = document.getElementById("social-links");
    if (socialWrap && Array.isArray(contact.socials)) {
      socialWrap.innerHTML = "";
      var visibleSocials = contact.socials.filter(function (item) {
        return Boolean((item.url && item.url.trim()) || (item.copyText && item.copyText.trim()));
      });

      if (!visibleSocials.length) {
        socialWrap.hidden = true;
        return;
      }

      socialWrap.hidden = false;
      visibleSocials.forEach(function (item) {
        if (item.url && item.url.trim()) {
          var anchor = createEl("a", "social-link");
          anchor.href = item.url.trim();
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
          anchor.innerHTML = getSocialIconSvg(item.id);
          anchor.appendChild(createEl("span", "", item.label || ""));
          if (item.handle) {
            anchor.appendChild(createEl("span", "social-handle", item.handle));
          }
          socialWrap.appendChild(anchor);
        } else if (item.copyText && item.copyText.trim()) {
          var btn = createEl("button", "social-link");
          btn.type = "button";
          btn.innerHTML = getSocialIconSvg(item.id);
          btn.appendChild(createEl("span", "", item.label || ""));
          btn.appendChild(createEl("span", "social-handle", item.handle || item.copyText));
          btn.addEventListener("click", function () {
            copyToClipboard(
              item.copyText.trim(),
              "已复制" + (item.label || "账号") + "：" + item.copyText.trim()
            );
          });
          socialWrap.appendChild(btn);
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 6. 精选作品集渲染、筛选与 Case Study 弹窗
   * ----------------------------------------------------------------------- */
  var allWorks = Array.isArray(data.works) ? data.works : [];
  var categories = Array.isArray(data.categories) ? data.categories : [];
  var currentFilter = "all";

  var filterTabsEl = document.getElementById("filter-tabs");
  var worksGridEl = document.getElementById("works-grid");

  function getFilteredWorks() {
    if (currentFilter === "all") return allWorks;
    return allWorks.filter(function (item) {
      return item.category === currentFilter;
    });
  }

  function renderFilterTabs() {
    if (!filterTabsEl) return;
    filterTabsEl.innerHTML = "";

    categories.forEach(function (cat) {
      var count =
        cat.id === "all"
          ? allWorks.length
          : allWorks.filter(function (w) {
              return w.category === cat.id;
            }).length;

      var btn = createEl("button", "filter-btn");
      btn.type = "button";
      btn.setAttribute("data-filter", cat.id);
      var isActive = cat.id === currentFilter;
      if (isActive) btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", String(isActive));

      btn.appendChild(createEl("span", "", cat.label));
      btn.appendChild(createEl("span", "filter-count", String(count)));

      btn.addEventListener("click", function () {
        if (currentFilter === cat.id) return;
        currentFilter = cat.id;
        Array.from(filterTabsEl.querySelectorAll(".filter-btn")).forEach(function (item) {
          var matched = item.getAttribute("data-filter") === currentFilter;
          item.classList.toggle("is-active", matched);
          item.setAttribute("aria-pressed", String(matched));
        });
        applyWorksFilter(true);
      });

      filterTabsEl.appendChild(btn);
    });
  }

  function buildWorkCard(work) {
    var card = createEl("article", "work-card");
    card.setAttribute("data-category", work.category || "");
    card.setAttribute("data-work-id", work.id || "");

    // 封面按钮
    var coverBtn = createEl("button", "work-cover-btn");
    coverBtn.type = "button";
    coverBtn.setAttribute("aria-label", "查看《" + (work.title || "") + "》Case Study");

    var img = document.createElement("img");
    img.src = work.cover || "";
    img.alt = work.coverAlt || work.title || "";
    img.loading = "lazy";
    img.decoding = "async";
    bindImageFallback(img, (work.index || "") + " · " + (work.title || ""));

    coverBtn.appendChild(img);
    coverBtn.appendChild(createEl("span", "work-cover-hint", "阅读 Case Study ↗"));
    card.appendChild(coverBtn);

    // 卡片主体（瘦身：分类/年份 + 标题 + 1句核心亮点 + 最多3个标签）
    var body = createEl("div", "work-body");

    var metaRow = createEl("div", "work-meta-row");
    var metaLeft = createEl("span", "work-meta-left");
    if (work.index) metaLeft.appendChild(createEl("span", "work-index", work.index));
    metaLeft.appendChild(createEl("span", "work-category-label", work.categoryLabel || ""));
    metaRow.appendChild(metaLeft);
    metaRow.appendChild(createEl("span", "work-year", work.year || ""));
    body.appendChild(metaRow);

    body.appendChild(createEl("h3", "work-title", work.title || ""));
    body.appendChild(createEl("p", "work-desc", work.summary || ""));

    var tags = Array.isArray(work.tags) ? work.tags.slice(0, 3) : [];
    if (tags.length) {
      var tagList = createEl("ul", "tag-list");
      tags.forEach(function (t) {
        tagList.appendChild(createEl("li", "tag", t));
      });
      body.appendChild(tagList);
    }

    // 按钮按 demoUrl 动态渲染
    var actions = createEl("div", "work-actions");
    var detailBtn = createEl("button", "btn btn-secondary btn-sm work-detail-btn", "查看详情");
    detailBtn.type = "button";
    actions.appendChild(detailBtn);

    var demoUrl = (work.demoUrl || "").trim();
    if (demoUrl) {
      var demoLink = createEl("a", "btn btn-primary btn-sm work-demo-link");
      demoLink.href = demoUrl;
      demoLink.target = "_blank";
      demoLink.rel = "noopener noreferrer";
      var label =
        work.demoLabel || (work.type === "game" ? "在线试玩" : "访问演示");
      demoLink.textContent = label;
      demoLink.insertAdjacentHTML(
        "beforeend",
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M7 7h10v10"></path></svg>'
      );
      actions.appendChild(demoLink);
    }

    body.appendChild(actions);
    card.appendChild(body);

    coverBtn.addEventListener("click", function () {
      openCaseModal(work.id, coverBtn);
    });
    detailBtn.addEventListener("click", function () {
      openCaseModal(work.id, detailBtn);
    });

    return card;
  }

  function renderWorks() {
    if (!worksGridEl) return;
    worksGridEl.innerHTML = "";
    allWorks.forEach(function (work) {
      worksGridEl.appendChild(buildWorkCard(work));
    });
  }

  function applyWorksFilter(animate) {
    if (!worksGridEl) return;
    var cards = Array.from(worksGridEl.querySelectorAll(".work-card"));
    var visibleOrder = 0;

    cards.forEach(function (card) {
      var cat = card.getAttribute("data-category") || "";
      var matched = currentFilter === "all" || cat === currentFilter;
      card.classList.remove("is-entering");
      card.style.animationDelay = "";
      card.classList.toggle("is-hidden", !matched);

      if (matched && animate && !prefersReducedMotion()) {
        // 强制重排以重新触发轻盈进场过渡
        void card.offsetWidth;
        card.style.animationDelay = Math.min(visibleOrder * 45, 180) + "ms";
        card.classList.add("is-entering");
        visibleOrder += 1;
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 7. Case Study 详情弹窗（锁定背景滚动 + ESC + 左右键切换）
   * ----------------------------------------------------------------------- */
  var modal = document.getElementById("case-modal");
  var modalImg = document.getElementById("modal-img");
  var modalIndex = document.getElementById("modal-index");
  var modalCategory = document.getElementById("modal-category");
  var modalYear = document.getElementById("modal-year");
  var modalTitle = document.getElementById("modal-title");
  var modalTags = document.getElementById("modal-tags");
  var modalOverview = document.getElementById("modal-overview");
  var modalApproach = document.getElementById("modal-approach");
  var modalHighlights = document.getElementById("modal-highlights");
  var modalCounter = document.getElementById("modal-counter");
  var modalDemoBtn = document.getElementById("modal-demo-btn");
  var modalDemoLabel = document.getElementById("modal-demo-label");
  var modalCloseBtn = document.getElementById("modal-close");
  var modalPrevBtn = document.getElementById("modal-prev");
  var modalNextBtn = document.getElementById("modal-next");

  var activeVisibleIndex = -1;
  var lastTriggerEl = null;

  function populateCaseModal(work, idx, total) {
    if (!work || !modal) return;

    if (modalImg) {
      modalImg.dataset.fallbackApplied = "";
      modalImg.src = work.cover || "";
      modalImg.alt = work.coverAlt || work.title || "";
      bindImageFallback(modalImg, (work.index || "") + " · " + (work.title || ""));
    }
    if (modalIndex) modalIndex.textContent = work.index || String(idx + 1).padStart(2, "0");
    if (modalCategory) modalCategory.textContent = work.categoryLabel || "";
    if (modalYear) modalYear.textContent = work.year || "";
    if (modalTitle) modalTitle.textContent = work.title || "";

    if (modalTags) {
      modalTags.innerHTML = "";
      (work.tags || []).slice(0, 3).forEach(function (t) {
        modalTags.appendChild(createEl("li", "tag", t));
      });
    }

    var cs = work.caseStudy || {};
    if (modalOverview) modalOverview.textContent = cs.overview || work.summary || "";
    if (modalApproach) modalApproach.textContent = cs.roleAndApproach || "";
    if (modalHighlights) {
      modalHighlights.innerHTML = "";
      (cs.highlights || []).forEach(function (point) {
        modalHighlights.appendChild(createEl("li", "", point));
      });
    }

    if (modalCounter) {
      modalCounter.textContent =
        String(idx + 1).padStart(2, "0") + " / " + String(total).padStart(2, "0");
    }

    if (modalPrevBtn) modalPrevBtn.disabled = total <= 1;
    if (modalNextBtn) modalNextBtn.disabled = total <= 1;

    if (modalDemoBtn) {
      var demoUrl = (work.demoUrl || "").trim();
      if (demoUrl) {
        modalDemoBtn.href = demoUrl;
        if (modalDemoLabel) {
          modalDemoLabel.textContent =
            work.demoLabel || (work.type === "game" ? "在线试玩" : "访问演示");
        }
        modalDemoBtn.hidden = false;
      } else {
        modalDemoBtn.href = "#";
        modalDemoBtn.hidden = true;
      }
    }

    var dialog = modal.querySelector(".modal-dialog");
    if (dialog) dialog.scrollTop = 0;
  }

  function openCaseModal(workId, triggerEl) {
    if (!modal) return;
    var visible = getFilteredWorks();
    var idx = visible.findIndex(function (w) {
      return w.id === workId;
    });
    if (idx === -1) return;

    activeVisibleIndex = idx;
    lastTriggerEl = triggerEl || document.activeElement;
    populateCaseModal(visible[idx], idx, visible.length);

    var scrollbarGap = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarGap > 0) {
      document.body.style.paddingRight = scrollbarGap + "px";
    }
    document.body.style.overflow = "hidden";

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeCaseModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  function stepCaseModal(delta) {
    var visible = getFilteredWorks();
    if (visible.length <= 1) return;
    activeVisibleIndex = (activeVisibleIndex + delta + visible.length) % visible.length;
    populateCaseModal(visible[activeVisibleIndex], activeVisibleIndex, visible.length);
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeCaseModal);
  if (modalPrevBtn) {
    modalPrevBtn.addEventListener("click", function () {
      stepCaseModal(-1);
    });
  }
  if (modalNextBtn) {
    modalNextBtn.addEventListener("click", function () {
      stepCaseModal(1);
    });
  }
  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeCaseModal();
    });
  }

  /* --------------------------------------------------------------------------
   * 8. 导航栏吸顶滚动状态、Scrollspy 与移动端菜单
   * ----------------------------------------------------------------------- */
  var siteHeader = document.getElementById("site-header");
  var mobileMenuBtn = document.getElementById("mobile-menu-btn");
  var navLinksContainer = document.getElementById("nav-links");
  var navLinks = Array.from(document.querySelectorAll(".nav-link[data-nav-section]"));

  function setMobileMenu(open) {
    if (!mobileMenuBtn || !navLinksContainer) return;
    navLinksContainer.classList.toggle("is-open", open);
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    mobileMenuBtn.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
  }

  if (mobileMenuBtn && navLinksContainer) {
    mobileMenuBtn.addEventListener("click", function () {
      var isOpen = navLinksContainer.classList.contains("is-open");
      setMobileMenu(!isOpen);
    });

    navLinks.forEach(function (link) {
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

  function updateScrollState() {
    var scrollY = window.scrollY || window.pageYOffset || 0;
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollY > 12);
    }

    // Scrollspy：兼顾页面底部 contact 区域短高度的情况
    var sectionIds = ["about", "works", "resume", "contact"];
    var activeId = "about";
    var nearBottom =
      window.innerHeight + scrollY >= document.documentElement.scrollHeight - 48;

    if (nearBottom) {
      activeId = "contact";
    } else {
      var pivot = scrollY + 140;
      sectionIds.forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.offsetTop <= pivot) {
          activeId = id;
        }
      });
    }

    navLinks.forEach(function (link) {
      var isMatched = link.getAttribute("data-nav-section") === activeId;
      link.classList.toggle("is-active", isMatched);
    });
  }

  var scrollTicking = false;
  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(function () {
          updateScrollState();
          scrollTicking = false;
        });
      }
    },
    { passive: true }
  );

  // 全局键盘快捷键
  document.addEventListener("keydown", function (event) {
    if (modal && modal.classList.contains("is-open")) {
      if (event.key === "Escape") closeCaseModal();
      if (event.key === "ArrowLeft") stepCaseModal(-1);
      if (event.key === "ArrowRight") stepCaseModal(1);
      return;
    }

    if (
      event.key === "Escape" &&
      navLinksContainer &&
      navLinksContainer.classList.contains("is-open")
    ) {
      setMobileMenu(false);
    }
  });

  /* --------------------------------------------------------------------------
   * 9. 初始化执行
   * ----------------------------------------------------------------------- */
  hydrateProfileAndMeta();
  renderFilterTabs();
  renderWorks();
  renderTimeline();
  renderSkills();
  renderContact();
  updateScrollState();
})();
