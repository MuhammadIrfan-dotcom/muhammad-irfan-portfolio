(() => {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "✕" : "☰";
    });
    links.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "☰";
      });
    });
  }

  const sections = [...document.querySelectorAll("section[id], #top")];
  const navAnchors = [...document.querySelectorAll(".nav-links a")];
  const setActive = () => {
    const y = window.scrollY + 110;
    let current = "top";
    sections.forEach((sec) => {
      if (sec.offsetTop <= y) current = sec.id || "top";
    });
    navAnchors.forEach((a) => {
      const href = a.getAttribute("href") || "";
      a.classList.toggle("is-active", href === `#${current}`);
    });
  };
  window.addEventListener("scroll", setActive, { passive: true });
  setActive();

  const revealEls = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          entry.target.classList.remove("is-waiting");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
  );
  revealEls.forEach((el) => io.observe(el));
  const hero = document.querySelector(".hero.reveal");
  if (hero) {
    requestAnimationFrame(() => {
      hero.classList.add("is-in");
      hero.classList.remove("is-waiting");
    });
  }

  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const statsIo = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statsIo.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  document.querySelectorAll("[data-count]").forEach((el) => statsIo.observe(el));

  // Render work grid from shared project data → detail pages
  const workGrid = document.getElementById("work-grid");
  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  if (workGrid && Array.isArray(window.PORTFOLIO_PROJECTS)) {
    workGrid.innerHTML = window.PORTFOLIO_PROJECTS.map((p) => {
      const media = p.image
        ? `<img src="${escHtml(p.image)}" alt="${escHtml(p.title)}" loading="lazy" />`
        : `<div class="work-icon-fallback"><i class="${escHtml(p.icon || "fa-solid fa-layer-group")}"></i></div>`;
      return `<a class="work-card" data-type="${escHtml(p.type || "web")}" href="project.html?id=${escHtml(p.id)}">
          ${media}
          <div class="work-body"><h3>${escHtml(p.title)}</h3><p>${escHtml(p.summary)}</p><span class="tag">${escHtml(p.tag || "")}</span></div>
        </a>`;
    }).join("");
  }

  // Force work section + cards visible (reveal animation must not hide them)
  document.querySelectorAll("#work .work-card").forEach((card) => {
    card.classList.remove("pop");
    card.style.opacity = "1";
    card.style.visibility = "visible";
  });
  const workSection = document.querySelector("#work");
  if (workSection) {
    workSection.classList.add("is-in");
    workSection.classList.remove("is-waiting");
    workSection.querySelectorAll(".kicker, .section-title, .lead, .filters").forEach((el) => {
      el.classList.remove("pop");
      el.style.opacity = "1";
      el.style.visibility = "visible";
      el.style.transform = "none";
    });
  }

  // Project filters
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("is-on"));
      btn.classList.add("is-on");
      const f = btn.dataset.filter || "all";
      document.querySelectorAll(".work-card").forEach((card) => {
        const type = card.dataset.type || "";
        const show = f === "all" || type === f;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  const successModal = document.getElementById("success-modal");
  const modalClose = document.getElementById("success-modal-close");
  const modalOk = document.getElementById("success-modal-ok");
  const quoteModal = document.getElementById("quote-modal");

  function openSuccessModal() {
    if (!successModal) return;
    successModal.hidden = false;
    document.body.classList.add("modal-open");
    (modalOk || modalClose)?.focus?.();
  }

  function closeSuccessModal() {
    if (!successModal) return;
    successModal.hidden = true;
    if (!quoteModal?.classList.contains("open")) {
      document.body.classList.remove("modal-open");
    }
  }

  if (modalClose) modalClose.addEventListener("click", closeSuccessModal);
  if (modalOk) modalOk.addEventListener("click", closeSuccessModal);
  if (successModal) {
    successModal.addEventListener("click", (e) => {
      if (e.target === successModal) closeSuccessModal();
    });
  }

  function wrapField(form, name) {
    const control = form.querySelector(`[name='${name}']`);
    if (!control) return null;
    let label = control.previousElementSibling;
    if (!label || label.tagName !== "LABEL") {
      return control.closest(".field");
    }
    const wrap = document.createElement("div");
    wrap.className = "field";
    form.appendChild(wrap);
    wrap.appendChild(label);
    wrap.appendChild(control);
    return wrap;
  }

  function addChips(target, options, onPick) {
    const grid = document.createElement("div");
    grid.className = "choice-grid";
    options.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-chip";
      btn.textContent = item.label;
      if (item.value) btn.dataset.value = item.value;
      btn.addEventListener("click", () => {
        onPick(item.value || item.label, btn, grid);
      });
      grid.appendChild(btn);
    });
    if (target) {
      const input = target.querySelector("input, textarea, select");
      target.insertBefore(grid, input);
    }
    return grid;
  }

  function makeStepWizard(form, config) {
    if (!form || form.dataset.wizard === "1") return;
    form.dataset.wizard = "1";
    form.classList.add("step-form");

    const shell = document.createElement("div");
    shell.className = "step-shell";
    shell.innerHTML = `
      <p class="step-kicker">One question at a time</p>
      <div class="step-progress"><span></span></div>
      <p class="step-meta"></p>
      <h4 class="step-title"></h4>
      <p class="step-lead">${config.lead}</p>
    `;
    form.insertBefore(shell, form.firstChild);

    const panels = config.steps.map((step, index) => {
      const panel = document.createElement("div");
      panel.className = "step-panel";
      panel.dataset.step = String(index);
      step.fields.forEach((field) => {
        if (field) panel.appendChild(field);
      });
      form.appendChild(panel);
      return panel;
    });

    const nav = document.createElement("div");
    nav.className = "step-nav";
    const back = document.createElement("button");
    back.type = "button";
    back.className = "ghost step-back";
    back.textContent = "Back";
    const next = document.createElement("button");
    next.type = "button";
    next.className = "btn step-next";
    next.textContent = "Continue";
    const submit = form.querySelector('[type="submit"]');
    const closeBtn = form.querySelector("[data-close-quote]");
    if (submit) {
      submit.classList.add("btn-wide");
      if (config.submitLabel) submit.textContent = config.submitLabel;
    }
    nav.appendChild(back);
    if (closeBtn) nav.appendChild(closeBtn);
    nav.appendChild(next);
    if (submit) nav.appendChild(submit);
    form.appendChild(nav);

    const note = form.querySelector(".form-note");
    if (note) form.appendChild(note);

    const meta = shell.querySelector(".step-meta");
    const title = shell.querySelector(".step-title");
    const bar = shell.querySelector(".step-progress span");
    let current = 0;

    function show(index) {
      current = Math.max(0, Math.min(index, panels.length - 1));
      panels.forEach((panel, i) => {
        panel.hidden = i !== current;
      });
      title.textContent = config.steps[current].title;
      meta.textContent = `Step ${current + 1} of ${panels.length}`;
      bar.style.width = `${((current + 1) / panels.length) * 100}%`;
      back.hidden = current === 0;
      next.hidden = current === panels.length - 1;
      if (submit) submit.hidden = current !== panels.length - 1;
      if (closeBtn) closeBtn.hidden = current !== 0;
      if (note) note.hidden = true;
      const focusable = panels[current].querySelector("input, textarea, select, .choice-chip");
      focusable?.focus?.();
    }

    function validStep() {
      const controls = panels[current].querySelectorAll("input, textarea, select");
      for (const el of controls) {
        if (el.classList.contains("native-select") && el.dataset.chips === "1") {
          if (el.required && !el.value) {
            if (note) {
              note.hidden = false;
              note.textContent = "Pick what you need first.";
            }
            return false;
          }
          continue;
        }
        if (!el.checkValidity()) {
          el.reportValidity();
          return false;
        }
      }
      if (note) note.hidden = true;
      return true;
    }

    back.addEventListener("click", () => show(current - 1));
    next.addEventListener("click", () => {
      if (!validStep()) return;
      show(current + 1);
    });
    form.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      if (event.target?.tagName === "TEXTAREA") return;
      if (current < panels.length - 1) {
        event.preventDefault();
        next.click();
      }
    });

    form._wizardReset = () => show(0);
    form._wizardGo = (index) => show(index);
    show(0);
  }

  function dressContactForm(form) {
    if (!form || form.dataset.dressed === "1") return;
    form.dataset.dressed = "1";
    const fields = {};
    ["subject", "message", "name", "email", "phone"].forEach((name) => {
      fields[name] = wrapField(form, name);
    });
    if (fields.subject) {
      const input = fields.subject.querySelector("input");
      addChips(
        fields.subject,
        [
          { label: "Web App" },
          { label: "APIs" },
          { label: "Ecommerce" },
          { label: "AI Chatbot" },
          { label: "AI Calling" },
          { label: "Fix & Maintain" },
        ],
        (value, btn, grid) => {
          if (input) input.value = value;
          [...grid.children].forEach((chip) => chip.classList.toggle("is-on", chip === btn));
        }
      );
    }
    const cta = form.querySelector(".cta");
    if (cta) {
      const send = cta.querySelector('[type="submit"]');
      if (send) form.appendChild(send);
      cta.remove();
    }
    makeStepWizard(form, {
      lead: "One short step at a time. I reply within 1 business day.",
      submitLabel: "Send message",
      steps: [
        ...(fields.subject ? [{ title: "What do you need?", fields: [fields.subject] }] : []),
        ...(fields.message ? [{ title: "Tell me a little more", fields: [fields.message] }] : []),
        {
          title: "How can I reach you?",
          fields: [fields.name, fields.email, fields.phone].filter(Boolean),
        },
      ],
    });
  }

  function dressQuoteForm(form) {
    if (!form || form.dataset.dressed === "1") return;
    form.dataset.dressed = "1";
    const fields = {};
    ["category", "budget", "description", "name", "email", "phone"].forEach((name) => {
      fields[name] = wrapField(form, name);
    });
    const select = form.querySelector("select[name='category']");
    if (select) {
      select.classList.add("native-select");
      select.dataset.chips = "1";
      select.required = true;
      addChips(
        fields.category,
        [
          { value: "Web App", label: "Web App" },
          { value: "APIs", label: "APIs" },
          { value: "Ecommerce", label: "Ecommerce" },
          { value: "AI Chatbot", label: "AI Chatbot" },
          { value: "AI Calling", label: "AI Calling" },
          { value: "Fix & Maintain", label: "Fix & Maintain" },
        ],
        (value, btn, grid) => {
          select.value = value;
          [...grid.children].forEach((chip) => chip.classList.toggle("is-on", chip === btn));
        }
      );
    }
    if (fields.budget) {
      const budgetInput = fields.budget.querySelector("input");
      if (budgetInput) budgetInput.classList.add("budget-input");
      addChips(
        fields.budget,
        [
          { label: "Under $5k" },
          { label: "$5k – $15k" },
          { label: "$15k – $40k" },
          { label: "$40k+" },
          { label: "Not sure yet" },
        ],
        (value, btn, grid) => {
          if (budgetInput) budgetInput.value = value;
          [...grid.children].forEach((chip) => chip.classList.toggle("is-on", chip === btn));
        }
      );
    }
    makeStepWizard(form, {
      lead: "Fill a few boxes. I reply by email within 1 business day.",
      submitLabel: "Request a quote",
      steps: [
        { title: "What do you need?", fields: [fields.category].filter(Boolean) },
        {
          title: "Tell me a little more",
          fields: [fields.budget, fields.description].filter(Boolean),
        },
        {
          title: "How can I reach you?",
          fields: [fields.name, fields.email, fields.phone].filter(Boolean),
        },
      ],
    });
  }

  async function sendInquiry(payload, form, note) {
    const submitBtn = form.querySelector('[type="submit"]');
    if (note) {
      note.hidden = true;
      note.textContent = "";
    }
    if (submitBtn) submitBtn.disabled = true;
    try {
      const res = await fetch("https://formsubmit.co/ajax/mirfanmanzoor238@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...payload,
          _template: "table",
          _captcha: "false",
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.message || "Send failed");
      form.reset();
      form.querySelectorAll(".choice-chip.is-on").forEach((chip) => chip.classList.remove("is-on"));
      if (form._wizardReset) form._wizardReset();
      if (note) note.hidden = true;
      if (quoteModal?.classList.contains("open")) {
        quoteModal.classList.remove("open");
      }
      openSuccessModal();
    } catch (err) {
      if (note) {
        note.hidden = false;
        note.textContent =
          "Could not send. Please try again or email mirfanmanzoor238@gmail.com.";
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    dressContactForm(contactForm);
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(contactForm);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const message = String(data.get("message") || "").trim();
      const subject = String(data.get("subject") || "").trim();
      if (!name || !email || !phone || !message) return;
      sendInquiry(
        {
          name,
          email,
          phone,
          subject: subject || "Portfolio inquiry",
          message,
          _subject: `Portfolio inquiry from ${name}`,
        },
        contactForm,
        document.getElementById("form-note")
      );
    });
  }

  const quoteForm = document.getElementById("quote-form");
  if (quoteForm) {
    dressQuoteForm(quoteForm);
    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(quoteForm);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const category = String(data.get("category") || "").trim();
      const budget = String(data.get("budget") || "").trim();
      const description = String(data.get("description") || "").trim();
      if (!name || !email || !phone || !category) return;
      sendInquiry(
        {
          name,
          email,
          phone,
          category,
          budget,
          description,
          _subject: `Quote request from ${name} · ${category}`,
        },
        quoteForm,
        document.getElementById("quote-note")
      );
    });
  }

  function openQuote() {
    if (!quoteModal) return;
    if (quoteForm?._wizardReset) quoteForm._wizardReset();
    quoteModal.classList.add("open");
    document.body.classList.add("modal-open");
  }
  function closeQuote() {
    if (!quoteModal) return;
    quoteModal.classList.remove("open");
    if (successModal?.hidden !== false) {
      document.body.classList.remove("modal-open");
    }
  }

  document.querySelectorAll("[data-open-quote]").forEach((el) => {
    el.addEventListener("click", openQuote);
  });
  document.querySelectorAll("[data-close-quote]").forEach((el) => {
    el.addEventListener("click", closeQuote);
  });
  if (quoteModal) {
    quoteModal.addEventListener("click", (e) => {
      if (e.target === quoteModal) closeQuote();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (successModal && !successModal.hidden) closeSuccessModal();
    else if (quoteModal?.classList.contains("open")) closeQuote();
  });
})();
