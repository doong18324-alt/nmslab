(function () {
  const page = document.body.dataset.page || "";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const yr = (p) => String(p.date || p.year).slice(0, 4);
  const pubs = PUBLICATIONS.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const chev = '<svg viewBox="0 0 10 10"><path d="M3 1l4 4-4 4"/></svg>';
  const more = (href, label, ext) => `<a class="more" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${label}${chev}</a>`;
  const initials = (n) => n.split(",")[0].split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  const NAV = [
    { id: "about", label: UI("nav.about"), href: "about.html" },
    { id: "research", label: UI("nav.research"), href: "research.html" },
    { id: "people", label: UI("nav.people"), children: [
      { id: "pi", label: UI("nav.pi"), href: "pi.html" },
      { id: "members", label: UI("nav.members"), href: "members.html" }
    ] },
    { id: "publications", label: UI("nav.publications"), href: "publications.html" },
    { id: "news", label: UI("nav.news"), href: "news.html" }
  ];

  function nav() {
    const items = NAV.map((n) => {
      if (!n.children) return `<a href="${n.href}"${n.id === page ? ' aria-current="page"' : ""}>${n.label}</a>`;
      const on = n.children.some((c) => c.id === page);
      return `<div class="dd${on ? " on" : ""}"><button type="button" aria-haspopup="true">${n.label}</button><div class="dd-panel">${n.children.map((c) => `<a href="${c.href}"${c.id === page ? ' aria-current="page"' : ""}>${c.label}</a>`).join("")}</div></div>`;
    }).join("");
    $("#site-header").outerHTML = `
      <header class="gnav"><div class="wrap-wide">
        <a class="logo" href="index.html"><img src="assets/img/logo-lockup.png" alt="NMS Lab, Novel Medical Science" width="140" height="40"></a>
        <nav aria-label="${UI("nav.main")}">${items}<a class="btn sm cta-nav" href="contact.html">${UI("nav.contact")}</a></nav>
        <div class="lang" role="group" aria-label="${UI("nav.lang")}">${[["en", "EN", "English"], ["ko", "KO", "한국어"], ["ja", "JA", "日本語"]].map(([l, s, n]) => `<button type="button" data-lang="${l}" lang="${l}" title="${n}" aria-label="${n}"${l === LANG ? ' aria-current="true"' : ""}>${s}</button>`).join("")}</div>
        <button class="burger" aria-label="${UI("nav.menu")}" aria-expanded="false"><i></i><i></i></button>
      </div></header>`;
    document.querySelectorAll(".gnav .lang button").forEach((x) => x.addEventListener("click", () => { if (x.dataset.lang !== LANG) setLang(x.dataset.lang); }));
    const b = $(".burger");
    b.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      b.setAttribute("aria-expanded", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
  }

  function foot() {
    $("#site-footer").outerHTML = `
      <footer class="gfoot"><div class="wrap">
        <div class="cols">
          <div><a class="mark" href="index.html"><img src="assets/img/logo-lockup.png" alt="NMS Lab, Novel Medical Science"></a>
            <p>${esc(T(SITE.department))}<br>${esc(T(SITE.address))}</p></div>
          <div><h4>${UI("foot.lab")}</h4><ul><li><a href="about.html">${UI("nav.about")}</a></li><li><a href="research.html">${UI("nav.research")}</a></li><li><a href="research.html#projects">${UI("nav.projects")}</a></li><li><a href="news.html">${UI("nav.news")}</a></li></ul></div>
          <div><h4>${UI("nav.people")}</h4><ul><li><a href="pi.html">${UI("nav.pi")}</a></li><li><a href="members.html">${UI("nav.members")}</a></li><li><a href="publications.html">${UI("nav.publications")}</a></li></ul></div>
          <div><h4>${UI("nav.contact")}</h4><ul><li><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></li><li><a href="https://orcid.org/${SITE.orcid}" target="_blank" rel="noopener">ORCID ${SITE.orcid}</a></li><li><a href="schedule.html">${UI("foot.area")}</a></li></ul></div>
        </div>
        <div class="legal"><span>Copyright © ${new Date().getFullYear()} NMS Lab, Novel Medical Science. All rights reserved.</span><span>${UI("foot.place")}</span></div>
      </div></footer>`;
  }

  const R = {
    tiles(el) {
      const cls = ["wide ink", "", "", "wide"];
      el.innerHTML = RESEARCH.map((r, i) => `
        <article class="tile ${cls[i] || ""}">
          <div class="tile-txt"><p class="tag">${esc(r.tag)}</p><h3 class="title">${esc(r.title)}</h3><p class="desc">${esc(T(r.text))}</p>${more("research.html#" + r.id, UI("explore"))}</div>
          <ul class="tile-studies">${r.studies.map((s) => `<li><a href="${esc(s.doi)}" target="_blank" rel="noopener"><span>${esc(s.journal)}, ${s.year}</span>${esc(s.title)}</a></li>`).join("")}</ul>
        </article>`).join("");
    },
    rows(el) {
      el.innerHTML = pubs.slice(0, +(el.dataset.limit || 5)).map(row).join("");
    },
    numbers(el) {
      const recent = pubs.filter((p) => +yr(p) >= 2025).length;
      const cells = [[pubs.length, "num.papers"], [recent, "num.recent"], [41, "num.reviews"], [19, "num.journals"]];
      el.innerHTML = cells.map(([n, k]) => `<div><b>${n}</b><span>${UI(k)}</span></div>`).join("");
    },
    news(el) {
      const list = el.dataset.limit ? NEWS.slice(0, +el.dataset.limit) : NEWS;
      el.innerHTML = list.length ? list.map((n) => `
        <li class="nrow rv">
          <div class="n-when"><span class="d">${esc(n.date)}</span>${n.tag ? `<span class="n-tag">${esc(T(n.tag))}</span>` : ""}</div>
          <div class="n-body"><h3>${esc(T(n.title))}</h3><p>${esc(T(n.text))}</p></div>
          <div class="n-go">${n.link ? more(n.link, UI(n.linkLabel || "viewpaper"), /^https?:/.test(n.link)) : ""}</div>
        </li>`).join("") : `<li class="empty">${UI("news.empty")}</li>`;
    },
    areas(el) {
      el.innerHTML = RESEARCH.map((r, i) => `
        <section class="area${i % 2 ? " flip" : ""}" id="${r.id}">
          <div class="area-txt">
            <p class="area-tag">${esc(r.tag)}</p>
            <h2 class="title">${esc(r.title)}</h2><p class="desc">${esc(T(r.text))}</p>
            <h3>${UI("research.key")}</h3><ul class="studies">${r.studies.map((s) => `<li><a href="${esc(s.doi)}" target="_blank" rel="noopener">${esc(s.title)}</a><span>${esc(s.journal)}, ${s.year}</span></li>`).join("")}</ul>
          </div>
          <figure class="viz" data-viz="${r.id}"><figcaption></figcaption></figure>
        </section>`).join("");
      if (window.mountViz) mountViz();
    },
    tools(el) {
      el.innerHTML = TOOLS.map((x) => `
        <article class="tool rv">
          <div class="tool-top"><span class="tool-kind">${esc(x.kind)}</span><span class="tool-st st-${x.status}">${UI("tool." + x.status)}</span></div>
          <h3>${esc(x.name)}</h3><p>${esc(T(x.text))}</p>
          ${x.link ? more(x.link, UI("visit"), true) : ""}
        </article>`).join("");
    },
    projects(el) {
      const won = (n) => "₩" + n.toLocaleString("en-US");
      const big = (n) => n >= 1e8 ? "₩" + (n / 1e8).toFixed(n % 1e8 ? 2 : 0).replace(/\.?0+$/, "") + "억" : "₩" + (n / 1e4).toLocaleString("en-US") + "만";
      const fmt = (n) => LANG === "ko" ? big(n) : "₩" + (n >= 1e7 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : (n / 1e6).toFixed(2).replace(/0$/, "") + "M");
      const live = (on) => on ? `<em class="live"><i></i>${UI("proj.progress")}</em>` : "";
      const role = (r) => `<span class="role r-${r}">${UI("proj." + r)}</span>`;
      const G = PROJECTS.grants;
      const f = G.find((g) => g.flagship), rest = G.filter((g) => !g.flagship);
      const flag = f ? `
        <article class="pj-flag rv">
          <div class="pj-top"><span class="pj-tag">${UI("proj.flag")}</span>${role(f.role)}${live(f.ongoing)}${f.site ? `<a class="pj-site" href="${esc(f.site)}">${UI("proj.site")}<span aria-hidden="true">↗</span></a>` : ""}</div>
          <h3>${esc(f.title)}</h3>
          <div class="pj-flag-row">
            <div><b>${fmt(f.amount)}</b><span>${UI("proj.amount")}, ${won(f.amount)}</span></div>
            <div><b>${esc(f.period)}</b><span>${esc(T(f.program))}</span></div>
            <div><b>NRF</b><span>${esc(T(f.funder))}</span></div>
          </div>
        </article>` : "";
      const rows = rest.map((g) => `
        <li class="pj-row rv">
          <div class="pj-when">${esc(g.period)}${live(g.ongoing)}</div>
          <div class="pj-main"><h4>${esc(g.title)}</h4><p>${esc(T(g.funder))}</p></div>
          <div class="pj-side">${role(g.role)}<b>${won(g.amount)}</b></div>
        </li>`).join("");
      const svc = PROJECTS.services.map((s) => `
        <article class="pj-svc rv">
          <div class="pj-top"><span class="pj-tag">${esc(T(s.kind))}</span>${role(s.role)}${live(s.ongoing)}</div>
          <h3>${esc(T(s.title))}</h3>
          <dl class="pj-meta"><dt>${UI("proj.client")}</dt><dd>${esc(T(s.client))}</dd>
            ${s.partners ? `<dt>${UI("proj.partners")}</dt><dd>${s.partners.map((x) => esc(T(x))).join(", ")}</dd>` : ""}
            <dt>${UI("proj.period")}</dt><dd>${esc(s.period)}</dd>
            ${s.amount ? `<dt>${UI("proj.amount")}</dt><dd>${won(s.amount)}</dd>` : ""}</dl>
          <ul class="pj-scope">${s.scope.map((x) => `<li>${esc(T(x))}</li>`).join("")}</ul>
        </article>`).join("");
      el.innerHTML = `${flag}<h3 class="p-label">${UI("proj.grants")}</h3><ul class="pj-list">${rows}</ul><h3 class="p-label">${UI("proj.contracts")}</h3><div class="pj-svcs">${svc}</div>`;
    },
    pi(el) {
      el.innerHTML = `
        <div class="portrait" style="background-image:url('${esc(PI.photo)}')" role="img" aria-label="${esc(PI.name)}"></div>
        <div><p class="eyebrow">${UI("pi.label")}</p>
          <h1 class="headline" style="margin-top:10px">${esc(PI.name)}</h1>
          ${LANG !== "en" ? `<p class="sub" style="margin-top:6px">${esc(PI.nameKo)}</p>` : ""}
          <p class="sub" style="margin-top:14px">${esc(T(PI.title))}</p>
          <ul class="roles">${PI.roles.map((r) => `<li>${esc(T(r))}</li>`).join("")}</ul>
          <dl class="meta">
            <dt>Email</dt><dd><a href="mailto:${esc(PI.email)}">${esc(PI.email)}</a></dd>
            <dt>ORCID</dt><dd><a href="https://orcid.org/${SITE.orcid}" target="_blank" rel="noopener">${SITE.orcid}</a></dd>
            <dt>Keywords</dt><dd>${PI.keywords.map(esc).join(", ")}</dd>
          </dl></div>`;
    },
    cv(el) {
      const ol = (a) => `<ol>${a.map((x) => `<li><b>${esc(x.period)}</b><span>${esc(x.text)}</span></li>`).join("")}</ol>`;
      el.innerHTML = `<div><h2 class="title">${UI("pi.exp")}</h2>${ol(PI.experience)}</div><div><h2 class="title">${UI("pi.edu")}</h2>${ol(PI.education)}</div>`;
    },
    selected(el) {
      el.innerHTML = PI.selected.map((d) => pubs.find((p) => p.doi.endsWith(d))).filter(Boolean).map(row).join("");
    },
    members(el) {
      el.innerHTML = MEMBERS.map((g) => `
        <section class="group"><h2>${esc(T(g.group))}</h2><div class="people">
        ${g.people.map((p) => `
          <div class="person">${p.photo ? `<div class="ph" style="background-image:url('${esc(p.photo)}')"></div>` : `<div class="ph">${esc(initials(p.name))}</div>`}
            <h3>${esc(p.name)}${LANG !== "en" && p.nameKo ? ` <small>${esc(p.nameKo)}</small>` : ""}</h3><div class="role">${esc(p.role)}</div>
            <div class="info">${p.position ? esc(T(p.position)) + "<br>" : ""}${p.interests ? esc(p.interests) : ""}${p.email ? `<br><a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ""}</div></div>`).join("")}
        </div></section>`).join("");
    },
    pubapp(el) {
      const years = [...new Set(pubs.map(yr))];
      const tools = $("#ptools");
      tools.innerHTML = `<div class="wrap">
        <label class="search"><svg viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l5 5"/></svg><input type="search" placeholder="${UI("pubs.search")}" aria-label="${UI("pubs.searchA")}"></label>
        <div class="seg" role="group" aria-label="${UI("pubs.year")}"><button aria-pressed="true" data-y="">${UI("pubs.all")}</button>${years.map((y) => `<button aria-pressed="false" data-y="${y}">${y}</button>`).join("")}</div></div>`;
      const q = $("input", tools);
      let yf = "";
      const draw = () => {
        const k = q.value.trim().toLowerCase();
        const list = pubs.filter((p) => (!yf || yr(p) === yf) && (!k || (p.title + " " + p.journal).toLowerCase().includes(k)));
        const by = {};
        list.forEach((p) => (by[yr(p)] = by[yr(p)] || []).push(p));
        el.innerHTML = `<p class="ycount">${UI("pubs.count", list.length, pubs.length)}</p>` +
          (Object.keys(by).sort().reverse().map((y) => `<div class="ygroup"><h2>${y}<small>${UI("pubs.n", by[y].length)}</small></h2><ul class="rows">${by[y].map(row).join("")}</ul></div>`).join("") || `<p class="empty">${UI("pubs.none")}</p>`);
      };
      q.addEventListener("input", draw);
      tools.querySelectorAll(".seg button").forEach((b) => b.addEventListener("click", () => {
        tools.querySelectorAll(".seg button").forEach((x) => x.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true"); yf = b.dataset.y; draw();
      }));
      draw();
    },
    contact(el) {
      el.innerHTML = `<dt>${UI("contact.lab")}</dt><dd>NMS Lab, Novel Medical Science</dd><dt>${UI("contact.dept")}</dt><dd>${esc(T(SITE.department))}</dd><dt>${UI("contact.addr")}</dt><dd>${esc(T(SITE.address))}</dd><dt>${UI("contact.email")}</dt><dd><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></dd><dt>ORCID</dt><dd><a href="https://orcid.org/${SITE.orcid}" target="_blank" rel="noopener">${SITE.orcid}</a></dd>`;
      const m = $("#mail"); if (m) m.href = "mailto:" + SITE.email;
    },
    map(el) {
      el.innerHTML = `<iframe class="map" src="${esc(SITE.map)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="${UI("contact.map")}"></iframe>`;
    }
  };

  function row(p) {
    return `<li class="row-pub"><span class="y">${yr(p)}</span><a href="${esc(p.doi)}" target="_blank" rel="noopener">${esc(p.title)}</a><span class="j">${esc(p.journal)}</span></li>`;
  }

  nav();
  foot();
  document.querySelectorAll("[data-render]").forEach((el) => R[el.dataset.render] && R[el.dataset.render](el));
  applyI18n();

  /* reveal on scroll */
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
    document.querySelectorAll(".rv").forEach((x) => io.observe(x));
  } else document.querySelectorAll(".rv").forEach((x) => x.classList.add("in"));
  const g = $(".gnav"); if (g) addEventListener("scroll", () => g.classList.toggle("scrolled", scrollY > 8), { passive: true });

  /* password gate for the BPS-PPIS study site */
  (() => {
    const H = "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4";
    const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
    let dlg = null, target = "";
    const build = () => {
      dlg = document.createElement("div");
      dlg.className = "pw-wrap"; dlg.hidden = true;
      dlg.innerHTML = `<form class="pw-box" role="dialog" aria-modal="true" aria-labelledby="pw-h">
        <h3 id="pw-h">${UI("pw.h")}</h3><p>${UI("pw.p")}</p>
        <input type="password" inputmode="numeric" autocomplete="off" aria-label="${UI("pw.h")}">
        <p class="pw-err" aria-live="polite"></p>
        <div class="pw-act"><button type="button" class="pw-x">${UI("pw.cancel")}</button><button type="submit" class="pw-ok">${UI("pw.ok")}</button></div>
      </form>`;
      document.body.appendChild(dlg);
      const f = dlg.querySelector("form"), inp = dlg.querySelector("input"), err = dlg.querySelector(".pw-err");
      const close = () => { dlg.hidden = true; inp.value = ""; err.textContent = ""; };
      dlg.querySelector(".pw-x").onclick = close;
      dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
      addEventListener("keydown", (e) => { if (e.key === "Escape" && !dlg.hidden) close(); });
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (await sha(inp.value.trim()) === H) { close(); location.href = target; }
        else { err.textContent = UI("pw.err"); inp.select(); }
      });
    };
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a.pj-site"); if (!a) return;
      e.preventDefault(); target = a.href;
      if (!dlg) build();
      dlg.hidden = false; setTimeout(() => dlg.querySelector("input").focus(), 30);
    });
  })();
})();
