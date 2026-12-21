/* Panda SVG Bench — 展示墙与观看区。
 * 产物是独立 SVG 文档或包装 HTML 页，尺寸固定（如 800×400 / 900×520），
 * 放进任意大小的 iframe 会按原始尺寸裁切。这里在 iframe 加载后注入归一化样式：
 * 独立 SVG 文档把根 svg 缩放到铺满容器（preserveAspectRatio 自动留边），
 * 包装页只压掉滚动条。注入只改展示层，不动产物文件本身。 */
(function () {
  const RAW = Array.isArray(window.PANDA_BENCH) ? window.PANDA_BENCH : [];

  function parseTime(v) {
    if (v === undefined || v === null || v === "") return Infinity;
    if (typeof v === "number") return v;
    const s = String(v).trim();
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
    const d = new Date(s);
    return isNaN(d.getTime()) ? Infinity : d.getTime();
  }

  // 默认按上传时间排序（旧的在前）；数组顺序写乱也不影响展示顺序。
  const models = RAW.map((m, i) => ({ m, i }))
    .sort((a, b) => {
      const da = parseTime(a.m.uploadedAt);
      const db = parseTime(b.m.uploadedAt);
      if (da !== db) return da - db;
      return a.i - b.i;
    })
    .map((x) => x.m);

  const SORTS = {
    time: function (m) { return parseTime(m.uploadedAt); },
    tps: function (m) {
      return typeof m.tps === "number" ? m.tps : -Infinity;
    }
  };

  // 默认：上传时间降序（最新的排在最前）。
  let sortKey = "time";
  let sortDesc = true;
  let viewState = "list";
  let viewBeforePlayer = "list";
  let currentId = null;

  function ordered() {
    const pick = SORTS[sortKey] || SORTS.time;
    const dir = sortDesc ? -1 : 1;
    return models
      .map((m, i) => ({ m, i, k: pick(m) }))
      .sort((a, b) => {
        if (a.k !== b.k) return (a.k - b.k) * dir;
        return a.i - b.i;
      })
      .map((x) => x.m);
  }

  const PREFS_KEY = "panda_bench_prefs";
  const PREFS_VERSION = 1;

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (p.v !== PREFS_VERSION) return;
      if (p.sortKey && SORTS[p.sortKey]) sortKey = p.sortKey;
      if (typeof p.sortDesc === "boolean") sortDesc = p.sortDesc;
      if (["grid", "list", "player"].indexOf(p.view) >= 0) viewState = p.view;
      if (["grid", "list"].indexOf(p.viewBefore) >= 0) viewBeforePlayer = p.viewBefore;
    } catch (e) { /* 忽略 */ }
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        v: PREFS_VERSION,
        sortKey: sortKey, sortDesc: sortDesc,
        view: viewState, viewBefore: viewBeforePlayer
      }));
    } catch (e) { /* 忽略 */ }
  }

  const cardsEl = document.getElementById("cards");
  const playerEl = document.getElementById("player");
  const countEl = document.getElementById("model-count");
  const frame = document.getElementById("player-frame");
  const nameEl = document.getElementById("player-name");
  const pathEl = document.getElementById("player-path");
  const downloadLink = document.getElementById("player-download");
  const reloadBtn = document.getElementById("player-reload");
  const backBtn = document.getElementById("player-back");
  const sortSelect = document.getElementById("sort-key");
  const sortDirBtn = document.getElementById("sort-dir");
  const viewToggle = document.getElementById("view-toggle");
  const focusPlayBtn = document.getElementById("focus-play");
  const playerSelect = document.getElementById("player-select");
  const playerSwitch = document.getElementById("player-switch");
  const playerPrev = document.getElementById("player-prev");
  const playerNext = document.getElementById("player-next");
  const footerNote = document.querySelector(".footer-note");
  const wrapEl = document.querySelector(".wrap");
  const backHome = document.querySelector(".back-home");

  const NO_SCROLL_CSS =
    "html,body{overflow:hidden!important;scrollbar-width:none!important;-ms-overflow-style:none!important}" +
    "::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}";

  if (countEl) countEl.textContent = String(models.length);

  function renderLastUpdated() {
    const box = document.getElementById("last-updated");
    if (!box) return;
    let latest = { t: -Infinity, raw: null };
    models.forEach(function (m) {
      const t = parseTime(m.uploadedAt);
      if (t > latest.t) latest = { t: t, raw: m.uploadedAt };
    });
    if (!latest.raw) return;
    const m = String(latest.raw).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    const text = m ? m[1] + "-" + m[2] + "-" + m[3] : String(latest.raw);
    const strong = box.querySelector("strong");
    if (strong) strong.textContent = text;
    else box.textContent = "最后更新：" + text;
  }

  function quantClass(q) {
    const s = String(q || "").toUpperCase();
    if (s.includes("Q4")) return "quant-q4";
    if (s.includes("Q8") || s.includes("Q6")) return "quant-q8";
    return "";
  }

  function quantLabel(m) {
    if (!m.quant) return m.think || "";
    return m.think ? m.quant + "(" + m.think + ")" : m.quant;
  }

  function modelTitle(m) {
    const bits = [m.name, quantLabel(m), m.variant].filter(Boolean);
    return bits.join(" · ");
  }

  function shortLabel(m) {
    const bits = [m.params, quantLabel(m)].filter(Boolean);
    return bits.join(" · ") || "LOCAL";
  }

  function formatUploadDate(iso) {
    if (!iso) return "";
    const raw = String(iso).trim();
    const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return m[1] + "-" + m[2] + "-" + m[3];
    const d = new Date(raw);
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return y + "-" + mo + "-" + day;
    }
    return raw;
  }

  function formatTps(tps) {
    if (tps === undefined || tps === null || tps === "") return "—";
    const n = Number(tps);
    if (isNaN(n)) return String(tps);
    return n.toFixed(1) + " tok/s";
  }

  // 归一化注入：独立 SVG 文档（documentElement 是 svg）把根元素缩到铺满容器；
  // 包装 HTML 页只压滚动条，版式交给产物自己。
  function injectFit(iframe) {
    if (!iframe) return;
    const apply = () => {
      try {
        const doc = iframe.contentDocument;
        if (!doc || !doc.documentElement) return;
        if (doc.getElementById("__panda_fit__")) return;
        const isSvgDoc = doc.documentElement.tagName.toLowerCase() === "svg";
        const style = doc.createElement("style");
        style.id = "__panda_fit__";
        style.textContent =
          NO_SCROLL_CSS +
          (isSvgDoc ? ":root{position:fixed;inset:0;width:100%;height:100%;display:block}" : "");
        doc.documentElement.appendChild(style);
        doc.documentElement.style.overflow = "hidden";
        if (doc.body) doc.body.style.overflow = "hidden";
      } catch (_) {
        /* 跨域等情况下放弃注入，产物按原始尺寸展示 */
      }
    };
    iframe.addEventListener("load", apply);
    apply();
  }

  function renderCards() {
    if (!cardsEl) return;
    if (!models.length) {
      cardsEl.innerHTML =
        '<div class="howto-item"><h4>暂无产物</h4><p>把模型生成的 SVG / HTML 放进 <code>artifacts/</code>，并在 <code>js/data.js</code> 登记。</p></div>';
      return;
    }

    const list = ordered();

    cardsEl.innerHTML = list
      .map((m, i) => {
        const src = encodeURI(m.file);
        const tags = (m.tags || [])
          .map((t) => `<span class="pill">${escapeHtml(t)}</span>`)
          .join("");
        const uploaded = formatUploadDate(m.uploadedAt);
        const uploadMeta = uploaded
          ? `<div class="upload-meta" title="收录日期">收录 ${escapeHtml(uploaded)}</div>`
          : "";
        return `
<article class="card" data-id="${escapeHtml(m.id)}" data-index="${i}">
  <div class="card-preview">
    <span class="badge ${quantClass(m.quant)}">${escapeHtml(shortLabel(m))}</span>
    <span class="preview-hint">预览</span>
    <iframe
      src="${src}"
      title="${escapeHtml(modelTitle(m))} 预览"
      loading="lazy"
      tabindex="-1"
      scrolling="no"
      sandbox="allow-scripts allow-same-origin"
    ></iframe>
  </div>
  <div class="card-body">
    <div class="card-head">
      <div class="card-id">
        <div class="card-cat">${escapeHtml(m.family || "LOCAL LLM")}</div>
        <h3>${escapeHtml(modelTitle(m))}</h3>
        ${uploadMeta}
      </div>
      <a
        class="download-btn"
        href="${src}"
        download
        title="下载源文件"
        aria-label="下载源文件"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4v11" />
          <path d="M7.5 11.5 12 16l4.5-4.5" />
          <path d="M6 19h12" />
        </svg>
      </a>
      <div class="card-actions">
        <button class="primary-btn" type="button" data-action="play">观看</button>
      </div>
    </div>
    <div class="stat-grid">
      <div class="stat"><span>参数</span><b>${escapeHtml(m.params || "—")}</b></div>
      <div class="stat"><span>量化</span><b>${escapeHtml(m.quant || "—")}</b></div>
      <div class="stat"><span>速度</span><b>${escapeHtml(formatTps(m.tps))}</b></div>
      <div class="stat"><span>格式</span><b>${escapeHtml(m.fmt || "—")}</b></div>
    </div>
    <p>${escapeHtml(m.note || "")}</p>
    ${tags ? `<div class="meta-row">${tags}</div>` : ""}
  </div>
</article>`;
      })
      .join("");

    cardsEl.querySelectorAll("iframe").forEach(injectFit);

    cardsEl.querySelectorAll('[data-action="play"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".card");
        const idx = Number(card && card.getAttribute("data-index"));
        if (!Number.isNaN(idx)) openPlayer(idx);
      });
    });
  }

  function setView(view) {
    const isPlayer = view === "player";
    const isList = view === "list";

    if (isPlayer && !document.body.classList.contains("player-mode")) {
      viewBeforePlayer = viewState === "player" ? viewBeforePlayer : viewState;
    }

    viewState = view;

    if (cardsEl) {
      cardsEl.classList.toggle("hidden", isPlayer);
      cardsEl.classList.toggle("list-mode", isList);
    }
    if (playerEl) {
      playerEl.classList.toggle("active", isPlayer);
      if (isPlayer) playerEl.removeAttribute("hidden");
      else playerEl.setAttribute("hidden", "");
    }
    document.body.classList.toggle("player-mode", isPlayer);
    if (wrapEl) wrapEl.hidden = isPlayer;
    if (footerNote) footerNote.hidden = isPlayer;
    if (backHome) backHome.hidden = isPlayer;

    if (viewToggle) {
      viewToggle.dataset.mode = isList ? "list" : "grid";
      const label = viewToggle.querySelector(".view-label");
      if (label) label.textContent = isList ? "列表" : "卡片";
      const nextName = isList ? "卡片" : "列表";
      viewToggle.title = "切换到" + nextName;
      viewToggle.setAttribute("aria-label", "当前" + (isList ? "列表" : "卡片") + "，点击切换到" + nextName);
      viewToggle.setAttribute("aria-pressed", String(isList));
    }

    if (backBtn) backBtn.textContent = isList ? "← 返回列表" : "← 返回卡片";

    if (isPlayer) injectFit(frame);
    savePrefs();
  }

  function currentIndex() {
    const list = ordered();
    return list.findIndex((m) => m.id === currentId);
  }

  function openPlayer(index) {
    const m = ordered()[index];
    if (!m) return;
    currentId = m.id;
    const src = encodeURI(m.file);
    const uploaded = formatUploadDate(m.uploadedAt);
    nameEl.textContent = modelTitle(m);
    pathEl.textContent = uploaded ? m.file + " · 收录 " + uploaded : m.file;
    if (downloadLink) {
      downloadLink.href = src;
      downloadLink.setAttribute("download", fileBaseName(m.file));
    }
    frame.src = src;
    syncPlayerSwitch();
    setView("player");
    window.scrollTo(0, 0);
  }

  function switchById(id) {
    const list = ordered();
    const idx = list.findIndex((m) => m.id === id);
    if (idx >= 0) openPlayer(idx);
  }

  function step(delta) {
    const list = ordered();
    if (!list.length) return;
    const cur = list.findIndex((m) => m.id === currentId);
    const next = (((cur < 0 ? 0 : cur) + delta) % list.length + list.length) % list.length;
    openPlayer(next);
  }

  function syncPlayerSwitch() {
    if (playerSwitch) playerSwitch.hidden = false;
    if (!playerSelect) return;
    const list = ordered();
    const sig = list.map((m) => m.id).join("|");
    if (playerSelect.dataset.sig !== sig) {
      playerSelect.innerHTML = list
        .map((m) => '<option value="' + escapeHtml(m.id) + '">' + escapeHtml(modelTitle(m)) + "</option>")
        .join("");
      playerSelect.dataset.sig = sig;
    }
    if (currentId) playerSelect.value = currentId;
    const multi = list.length > 1;
    if (playerPrev) playerPrev.disabled = !multi;
    if (playerNext) playerNext.disabled = !multi;
  }

  function closePlayer() {
    setView(viewBeforePlayer === "list" ? "list" : "grid");
    setTimeout(() => {
      if (playerEl && playerEl.hasAttribute("hidden")) {
        frame.src = "about:blank";
      }
    }, 200);
  }

  function fileBaseName(path) {
    return String(path).split("/").pop() || "artifact";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function enterFocusPlayer() {
    if (!models.length) return;
    const cur = currentIndex();
    openPlayer(cur >= 0 ? cur : 0);
  }

  if (viewToggle) {
    viewToggle.addEventListener("click", () => {
      setView(viewState === "list" ? "grid" : "list");
    });
  }

  if (focusPlayBtn) focusPlayBtn.addEventListener("click", enterFocusPlayer);

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      const k = sortSelect.value;
      if (!SORTS[k]) return;
      sortKey = k;
      syncSortUI();
      renderCards();
      syncPlayerSwitch();
      savePrefs();
    });
  }

  function syncSortUI() {
    if (sortSelect) sortSelect.value = sortKey;
    if (sortDirBtn) {
      sortDirBtn.textContent = sortDesc ? "↓ 降序" : "↑ 升序";
      sortDirBtn.classList.toggle("desc", sortDesc);
      sortDirBtn.title = sortDesc
        ? "当前降序，点击切换为升序"
        : "当前升序，点击切换为降序";
      sortDirBtn.setAttribute("aria-label", sortDirBtn.title);
    }
  }

  if (sortDirBtn) {
    sortDirBtn.addEventListener("click", () => {
      sortDesc = !sortDesc;
      syncSortUI();
      renderCards();
      syncPlayerSwitch();
      savePrefs();
    });
  }

  if (playerSelect) {
    playerSelect.addEventListener("change", () => switchById(playerSelect.value));
  }
  if (playerPrev) playerPrev.addEventListener("click", () => step(-1));
  if (playerNext) playerNext.addEventListener("click", () => step(1));

  if (backBtn) backBtn.addEventListener("click", closePlayer);
  if (reloadBtn) {
    reloadBtn.addEventListener("click", () => {
      const href = downloadLink && downloadLink.getAttribute("href");
      if (href && href !== "#") {
        frame.src = "about:blank";
        setTimeout(() => { frame.src = href; }, 40);
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    const inPlayer = document.body.classList.contains("player-mode");
    if (e.key === "Escape" && inPlayer) {
      closePlayer();
      return;
    }
    if (!inPlayer || !models.length) return;
    const t = e.target;
    if (t && (t.tagName === "SELECT" || t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
    if (e.key === "ArrowLeft" || e.key === "k" || e.key === "K") { step(-1); }
    else if (e.key === "ArrowRight" || e.key === "j" || e.key === "J") { step(1); }
  });

  function applyHash() {
    const h = location.hash || "";
    const m = h.match(/m=([^&]+)/);
    if (!m) return;
    switchById(decodeURIComponent(m[1]));
  }

  loadPrefs();
  syncSortUI();
  renderCards();
  renderLastUpdated();
  applyHash();
  if (viewState === "player" && models.length) {
    const cur = currentIndex();
    openPlayer(cur >= 0 ? cur : 0);
  } else {
    setView(viewState);
  }
  window.addEventListener("hashchange", applyHash);
})();