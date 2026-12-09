(function () {
  const root = document.getElementById("project-root");
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const id = (params.get("id") || "").trim();
  const projects = window.PORTFOLIO_PROJECTS || [];
  const project = projects.find((p) => p.id === id);

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hostLabel(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch (_) {
      return url;
    }
  }

  if (!project) {
    document.title = "Project not found | Muhammad Irfan";
    root.innerHTML = `
      <section class="project-missing">
        <p class="kicker">Case study</p>
        <h1>Project not found</h1>
        <p class="lead">That project id is missing or moved. Browse the full portfolio instead.</p>
        <div class="cta">
          <a class="btn" href="index.html#work">Back to work</a>
        </div>
      </section>`;
    return;
  }

  document.title = `${project.title} | Muhammad Irfan`;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", project.summary || project.purpose || project.title);

  const media = project.image
    ? `<img class="project-hero-img" src="${esc(project.image)}" alt="${esc(project.title)}" />`
    : `<div class="project-hero-fallback"><i class="${esc(project.icon || "fa-solid fa-layer-group")}"></i></div>`;

  const gallery = (project.gallery || [])
    .map(
      (src) =>
        `<figure class="project-gallery-item"><img src="${esc(src)}" alt="${esc(project.title)} extra view" loading="lazy" /></figure>`
    )
    .join("");

  const stack = (project.stack || [])
    .map((item) => `<li>${esc(item)}</li>`)
    .join("");

  const features = (project.features || [])
    .map((item) => `<li><i class="fa-solid fa-check"></i><span>${esc(item)}</span></li>`)
    .join("");

  const work = (project.work || [])
    .map((item) => `<li><i class="fa-solid fa-arrow-right"></i><span>${esc(item)}</span></li>`)
    .join("");

  const links = (project.links || [])
    .map((link) => {
      const url = esc(link.url);
      const label = esc(link.label || "Open link");
      return `
        <a class="project-link-card" href="${url}" target="_blank" rel="noopener noreferrer">
          <span class="project-link-card__label">${label}</span>
          <span class="project-link-card__url"><i class="fa-solid fa-arrow-up-right-from-square"></i> ${esc(hostLabel(link.url))}</span>
        </a>`;
    })
    .join("");

  const linksBlock = links
    ? `<section class="project-panel">
         <h2>Live links</h2>
         <p class="project-panel-lead">Open the real website, app store, demo, or portfolio case study.</p>
         <div class="project-links">${links}</div>
       </section>`
    : `<section class="project-panel">
         <h2>Live links</h2>
         <p class="project-panel-lead">No public URL for this build — ask me for a private walkthrough.</p>
       </section>`;

  const idx = projects.findIndex((p) => p.id === project.id);
  const prev = idx > 0 ? projects[idx - 1] : null;
  const next = idx >= 0 && idx < projects.length - 1 ? projects[idx + 1] : null;

  root.innerHTML = `
    <a class="project-back" href="index.html#work"><i class="fa-solid fa-arrow-left"></i> All projects</a>

    <header class="project-hero">
      <div class="project-hero-copy">
        <p class="kicker">${esc((project.type || "web").toUpperCase())} · Case study</p>
        <h1>${esc(project.title)}</h1>
        <p class="project-summary">${esc(project.summary)}</p>
        <span class="tag">${esc(project.tag || "")}</span>
        <div class="cta project-hero-cta">
          ${
            project.links && project.links[0]
              ? `<a class="btn" href="${esc(project.links[0].url)}" target="_blank" rel="noopener noreferrer">Visit site <i class="fa-solid fa-arrow-up-right-from-square"></i></a>`
              : ""
          }
          <button class="ghost" type="button" data-open-quote>Discuss a similar build</button>
        </div>
      </div>
      <div class="project-hero-media">${media}</div>
    </header>

    <div class="project-layout">
      <section class="project-panel">
        <h2>Purpose</h2>
        <p>${esc(project.purpose)}</p>
      </section>

      <section class="project-panel">
        <h2>My role</h2>
        <p>${esc(project.role || "Full stack delivery.")}</p>
      </section>

      <section class="project-panel project-panel--wide">
        <h2>What I built</h2>
        <ul class="project-list">${work || "<li><span>End-to-end delivery across product and engineering.</span></li>"}</ul>
      </section>

      <section class="project-panel project-panel--wide">
        <h2>Features</h2>
        <ul class="project-features">${features || "<li><span>Core product features tailored to the client brief.</span></li>"}</ul>
      </section>

      <section class="project-panel">
        <h2>Stack</h2>
        <ul class="project-stack">${stack || "<li>Custom stack</li>"}</ul>
      </section>

      ${linksBlock}
    </div>

    ${gallery ? `<section class="project-gallery"><h2>More screens</h2><div class="project-gallery-grid">${gallery}</div></section>` : ""}

    <nav class="project-pager" aria-label="Nearby projects">
      ${
        prev
          ? `<a class="project-pager__link" href="project.html?id=${esc(prev.id)}"><span>Previous</span><strong>${esc(prev.title)}</strong></a>`
          : `<span></span>`
      }
      ${
        next
          ? `<a class="project-pager__link project-pager__link--next" href="project.html?id=${esc(next.id)}"><span>Next</span><strong>${esc(next.title)}</strong></a>`
          : `<span></span>`
      }
    </nav>
  `;
})();
