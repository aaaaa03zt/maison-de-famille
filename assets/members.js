// Discordのキャラ登録と同期される名簿・目録データ（data/members.json）を描画する
(async () => {
  let members = [];
  try {
    const cached = sessionStorage.getItem("members-cache");
    if (cached) {
      members = JSON.parse(cached);
    } else {
      const res = await fetch("https://aaaaa03zt.github.io/musee-de-famille/data/members.json?t=" + Date.now(), { cache: "no-store" });
      if (res.ok) {
        members = (await res.json()).members || [];
        sessionStorage.setItem("members-cache", JSON.stringify(members));
      }
    }
  } catch (e) { /* データが無ければ空表示のまま */ }

  const esc = (s) => String(s || "").replace(/[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nl = (s) => esc(s).replace(/\n/g, "<br>");

  // 展示室タブの件数
  document.querySelectorAll("[data-count]").forEach((el) => {
    const n = members.filter((m) => m.kind === "exhibit" && m.division === el.dataset.count).length;
    el.textContent = n + "点";
  });

  document.querySelectorAll("[data-members]").forEach((box) => {
    const kind = box.dataset.members;
    const division = box.dataset.division || "";
    const list = members.filter((m) => m.kind === kind && (!division || m.division === division));
    if (!list.length) {
      box.innerHTML = '<p class="empty">' +
        (kind === "staff" ? "まだ従業員はいません。" : "まだ展示品はいません。最初の家族を待っています。") + "</p>";
      return;
    }
    if (true) {
      box.innerHTML = list.map((m) => {
        const photo = m.image
          ? '<img class="face" src="' + esc(m.image) + '" alt="">'
          : '<div class="face face-empty">' + esc((m.name || "?").slice(0, 1)) + "</div>";
        return '<a class="card staff-card" href="member.html?id=' + encodeURIComponent(m.channelId || m.name) + '">' +
          photo + '<p class="small">' + esc(m.kind === "exhibit" ? (m.type || "") : m.division) + "</p><h3>" +
          esc(m.name) + "</h3></a>";
      }).join("");
      return;
    }
    box.innerHTML = list.map((m) => {
      const title = m.reading
        ? "<ruby>" + esc(m.name) + "<rt>" + esc(m.reading) + "</rt></ruby>"
        : esc(m.name);
      const meta = [m.division, m.gender, m.height || m.type].filter(Boolean).join(" / ");
      const relCats = ["犬猿", "友情", "異性恋愛", "同性恋愛", "異種族恋愛"];
      const relTags = relCats.map((c) => {
        const ok = (m.relationships || []).includes(c);
        const short = { "異性恋愛": "異性", "同性恋愛": "同性", "異種族恋愛": "異種族" }[c] || c;
        return '<span class="tag ' + (ok ? "tag-ok" : "tag-ng") + '">' + short + (ok ? " OK" : " NG") + "</span>";
      }).join("");
      const parts = [
        '<div class="card">',
        "<h3>" + title + "</h3>",
        '<p class="small">' + esc(meta) + "<br>作者：" + esc(m.authorName) + "</p>",
      ];
      if (m.plotUrl) parts.push('<p><a href="' + esc(m.plotUrl) + '" target="_blank" rel="noopener"><strong>このプロットはこちら</strong></a></p>');
      if (m.appearance) parts.push('<p class="small">' + nl(m.appearance) + "</p>");
      if (m.appearanceSleep) parts.push('<p class="small">就寝時：' + nl(m.appearanceSleep) + "</p>");
      if (m.appearanceWake) parts.push('<p class="small">起床時：' + nl(m.appearanceWake) + "</p>");
      if (m.personality) parts.push('<p class="small">' + nl(m.personality) + "</p>");
      if (m.history) parts.push('<p class="small">' + nl(m.history) + "</p>");
      const rel = (m.relationships || []).length ? m.relationships.map((r) => r + "OK").join(" / ") : "なし";
      parts.push('<p class="small">関係構築：' + esc(rel) + "</p>");
      if (m.note) parts.push('<p class="small">' + nl(m.note) + "</p>");
      if (m.prompt) parts.push('<p class="prompt">' + esc(m.prompt) + "</p>");
      if (m.promptSpare) parts.push('<p class="prompt">' + esc(m.promptSpare) + "</p>");
      parts.push("</div>");
      return parts.join("");
    }).join("");
  });

  const detailBox = document.querySelector("[data-member-detail]");
  if (detailBox) {
    const id = new URLSearchParams(location.search).get("id");
    const m = members.find((x) => String(x.channelId) === id || x.name === id);
    if (!m) {
      detailBox.innerHTML = '<p class="empty">見つかりませんでした。</p>';
    } else {
      const title = m.reading
        ? "<ruby>" + esc(m.name) + "<rt>" + esc(m.reading) + "</rt></ruby>"
        : esc(m.name);
      const meta = [m.division, m.gender, m.height || m.type].filter(Boolean).join(" / ");
      const relCats = ["犬猿", "友情", "異性恋愛", "同性恋愛", "異種族恋愛"];
      const relTags = relCats.map((c) => {
        const ok = (m.relationships || []).includes(c);
        const short = { "異性恋愛": "異性", "同性恋愛": "同性", "異種族恋愛": "異種族" }[c] || c;
        return '<span class="tag ' + (ok ? "tag-ok" : "tag-ng") + '">' + short + (ok ? " OK" : " NG") + "</span>";
      }).join("");
      const parts = [
        "<h2>" + title + "</h2>", '<div class="rule"></div>',
        m.image ? '<p style="text-align:center"><img class="wide" src="' + esc(m.image) + '" alt=""></p>' : "",
        '<p class="small" style="text-align:center">' + esc(meta) + "<br>作者：" + esc(m.authorName) + "</p>",
        '<p class="tags">' + relTags + "</p>",
      ];
      if (m.plotUrl) parts.push('<p style="text-align:center"><a class="meet" href="' + esc(m.plotUrl) + '" target="_blank" rel="noopener">会いに行く</a></p>');
      const sec = (h, v) => { if (v) parts.push("<h3>" + h + '</h3><p class="small">' + nl(v) + "</p>"); };
      sec("外見", m.appearance); sec("就寝時", m.appearanceSleep); sec("起床時", m.appearanceWake);
      sec("一人称／二人称", m.pronoun); sec("愛称", m.nickname); sec("性格", m.personality); sec("来歴", m.history);
      sec("備考", m.note);
      const promptBox = (label, v) =>
        "<h3>" + label + '</h3><p class="prompt">' + esc(v) +
        '</p><p><button class="copy" data-copy="' + esc(v) + '">コピー</button></p>';
      if (m.prompt) parts.push(promptBox("外見プロンプト", m.prompt));
      if (m.promptSpare) parts.push(promptBox("予備プロンプト", m.promptSpare));
      detailBox.innerHTML = parts.join("");
      const roomPages = { "ギャラリー": "exhibits-gallery.html", "キャビネ": "exhibits-cabinet.html", "アーカイブ": "exhibits-archive.html", "ブドワール": "exhibits-boudoir.html" };
      document.querySelectorAll("[data-back]").forEach((back) => {
        if (m.kind === "exhibit") { back.href = roomPages[m.division] || "exhibits.html"; back.textContent = "展示品目録へ戻る"; }
      });
      detailBox.querySelectorAll("[data-copy]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = "コピーしたよ"; }
          catch (e) { btn.textContent = "コピーできなかった"; }
          setTimeout(() => { btn.textContent = "コピー"; }, 2000);
        });
      });
    }
  }
})();

// Webアプリ用更新ボタン（右上）
(() => {
  const btn = document.createElement("button");
  btn.textContent = "↻";
  btn.setAttribute("aria-label", "更新");
  btn.style.cssText = "position:fixed;top:14px;right:14px;z-index:50;width:42px;height:42px;border-radius:50%;border:1px solid #554a36;background:rgba(25,25,27,.85);color:var(--gold,#F7D59B);font-size:20px;cursor:pointer";
  btn.addEventListener("click", () => { sessionStorage.removeItem("members-cache"); location.reload(); });
  document.body.appendChild(btn);
})();

// 展示室カルーセル: フリックで横移動、タブと連動
(() => {
  const rooms = document.querySelector(".rooms");
  if (!rooms) return;
  const tabs = [...document.querySelectorAll("[data-room]")];
  const slugs = ["gallery", "cabinet", "archive", "boudoir"];
  const setActive = (i) => tabs.forEach((tab, j) => tab.classList.toggle("active", i === j));
  const go = (i, smooth = true) => {
    rooms.scrollTo({ left: i * rooms.clientWidth, behavior: smooth ? "smooth" : "auto" });
    setActive(i);
  };
  tabs.forEach((tab, i) => tab.addEventListener("click", (e) => { e.preventDefault(); go(i); }));
  let timer;
  rooms.addEventListener("scroll", () => {
    clearTimeout(timer);
    timer = setTimeout(() => setActive(Math.round(rooms.scrollLeft / rooms.clientWidth)), 60);
  }, { passive: true });
  const start = slugs.indexOf(location.hash.slice(1));
  if (start > 0) requestAnimationFrame(() => go(start, false)); else setActive(0);
})();

// 上部フリックで従業員名簿⇔展示品目録
(() => {
  const here = location.pathname.split("/").pop();
  const target = here === "staff.html" ? "exhibits-gallery.html"
    : here === "exhibits-gallery.html" ? "staff.html" : null;
  if (!target) return;
  const dir = here === "staff.html" ? -1 : 1; // 左フリックで目録へ、右フリックで名簿へ
  let startX = null, startY = null;
  const zone = (y) => y < 320;
  document.addEventListener("touchstart", (e) => {
    if (!zone(e.touches[0].clientY)) return;
    startX = e.touches[0].clientX; startY = e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (startX === null) return;
    const dx = e.touches[0].clientX - startX;
    if (Math.sign(dx) === dir) document.body.style.transform = `translateX(${dx * 0.35}px)`;
  }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.sign(dx) === dir && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      document.body.style.transition = "transform .25s ease, opacity .25s ease";
      document.body.style.transform = `translateX(${dir * 60}px)`;
      document.body.style.opacity = "0";
      setTimeout(() => { location.href = target; }, 240);
    } else {
      document.body.style.transition = "transform .2s ease";
      document.body.style.transform = "";
      setTimeout(() => { document.body.style.transition = ""; }, 220);
    }
  }, { passive: true });
})();
