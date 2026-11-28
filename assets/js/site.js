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
          <div><h4>${UI("foot.lab")}</h4><ul><li><a href="about.html">${UI("nav.about")}</a></li><li><a href="research.html">${UI("nav.research")}</a></li><li><a href="news.html">${UI("nav.news")}</a></li></ul></div>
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
        <article class="news"><span class="d">${esc(n.date)}</span><h3>${esc(T(n.title))}</h3><p>${esc(T(n.text))}</p>
        ${n.link ? more(n.link, UI(n.linkLabel || "viewpaper"), /^https?:/.test(n.link)) : ""}</article>`).join("") : `<p class="empty">${UI("news.empty")}</p>`;
      const ctrl = document.querySelector(`[data-scroll="${el.id}"]`);
      if (ctrl) ctrl.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => el.scrollBy({ left: (+b.dataset.d) * 420, behavior: "smooth" })));
    },
    areas(el) {
      el.innerHTML = RESEARCH.map((r, i) => `
        <section class="area" id="${r.id}">
          <div class="area-num"><b>0${i + 1}</b><span>${esc(r.tag)}</span></div>
          <div><h2 class="title">${esc(r.title)}</h2><p class="desc">${esc(T(r.text))}</p>
            <h3>${UI("research.key")}</h3><ul class="studies">${r.studies.map((s) => `<li><a href="${esc(s.doi)}" target="_blank" rel="noopener">${esc(s.title)}</a><span>${esc(s.journal)}, ${s.year}</span></li>`).join("")}</ul></div>
        </section>`).join("");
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
})();
