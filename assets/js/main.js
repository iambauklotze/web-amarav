/* =====================================================================
   AMARAV — interações e renderização do conteúdo (content/data.js)
   Script clássico (não-módulo) de propósito: funciona até abrindo o
   index.html direto do computador (file://), sem servidor.
   ===================================================================== */
(function () {
  "use strict";

  var $ = function (s, ctx) { return (ctx || document).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Helpers ---------- */
  // "[[CAMPO]]" ou vazio = pendente
  function isPending(v) { return v == null || v === "" || /^\s*\[\[.+\]\]\s*$/.test(String(v)); }
  function pendingName(v) { return String(v || "").replace(/[\[\]]/g, ""); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function icon(name, cls) {
    return '<svg class="icon ' + (cls || "") + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }
  function pendingTag(v) {
    return '<span class="tag tag--pending" data-review-only>' + esc(v) + "</span>";
  }
  // Troca "[[X]]" dentro de textos por uma etiqueta (só visível no modo revisão)
  function inlinePending(text, fallback) {
    return String(text).replace(/\[\[([A-Z0-9_]+)\]\]/g, function (m) {
      return (fallback ? esc(fallback) + " " : "") + pendingTag(m);
    });
  }
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function parseDate(iso) { var p = String(iso).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmtDate(iso) {
    if (isPending(iso)) return null;
    var d = parseDate(iso);
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
  }
  function emptyState(iconName, title, text, extra) {
    return '<div class="empty">' + icon(iconName, "icon--lg") +
      '<h3 class="empty__title">' + title + "</h3><p>" + text + "</p>" + (extra || "") + "</div>";
  }

  var data = window.AMARAV;
  var root = document.documentElement;

  /* ---------- Falha ao carregar o conteúdo: estado de erro em todas as áreas dinâmicas ---------- */
  if (!data) {
    var err = emptyState("alert", "Não foi possível carregar esta parte",
      "Tente atualizar a página. Se o problema continuar, fale com a gente pelo contato abaixo.");
    ["[data-docs]", "[data-board]", "[data-assembly]", "[data-guide]", "[data-faq]"].forEach(function (s) {
      var el = $(s); if (el) { el.outerHTML = err.replace('class="empty"', 'class="empty empty--error"'); }
    });
    initUI({ org: {} });
    return;
  }

  var org = data.org;
  if (data.config && data.config.modoRevisao) root.classList.add("is-review");

  renderYears();
  renderDocs();
  renderBoard();
  renderAssembly();
  renderNotices();
  renderAccordion($("[data-guide]"), data.guia, "guia", true);
  renderAccordion($("[data-faq]"), data.faq, "faq", false);
  renderFaqJsonLd();
  renderJoin();
  renderChannels();
  renderSocial();
  initUI(data);

  /* =================================================================
     RENDERIZAÇÃO
     ================================================================= */

  // Anos de atuação calculados a partir da fundação (16/06/2023)
  function renderYears() {
    var el = $("[data-years]"); if (!el) return;
    var f = parseDate(org.fundacao), now = new Date();
    var y = now.getFullYear() - f.getFullYear();
    if (now.getMonth() < f.getMonth() || (now.getMonth() === f.getMonth() && now.getDate() < f.getDate())) y--;
    el.textContent = y < 1 ? "Menos de 1 ano" : y === 1 ? "1 ano" : y + " anos";
  }

  function renderDocs() {
    var list = $("[data-docs]"); if (!list) return;
    list.innerHTML = data.documentos.map(function (d) {
      var updated = fmtDate(d.atualizado);
      var meta = "";
      if (d.formato) meta += "<dt>Formato</dt><dd>" + esc(d.formato) + (d.tamanho && !isPending(d.tamanho) ? ", " + esc(d.tamanho) : "") + "</dd>";
      if (updated) meta += "<dt>Atualização</dt><dd>" + icon("clock", "icon--sm") + "Atualizado em " + updated + "</dd>";
      else if (d.atualizado) meta += "<dt>Atualização</dt><dd>" + pendingTag(d.atualizado) + "</dd>";

      var action;
      if (isPending(d.url)) {
        action = '<span class="doc__soon">' + icon("clock", "icon--sm") + "Em publicação</span>" + pendingTag(d.url);
      } else {
        var external = /^https?:/.test(d.url) && d.url.indexOf(location.host || "§") === -1;
        var internal = d.url.charAt(0) === "#";
        var size = d.tamanho && !isPending(d.tamanho) ? ", " + d.tamanho : "";
        var label = d.acao + (internal || external ? "" : " (" + d.formato + size + ")");
        action = '<a class="btn btn--secondary btn--sm" href="' + esc(d.url) + '"' +
          (external ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" +
          (external ? "" : internal ? icon("arrow-right", "icon--sm") : icon("download", "icon--sm")) +
          esc(label) + (external ? icon("external", "icon--sm") + '<span class="sr-only">(abre em nova aba)</span>' : "") + "</a>";
      }
      return '<li class="doc reveal">' + icon(d.icone, "doc__icon") +
        '<div class="doc__body"><h3 class="doc__title">' + esc(d.titulo) + '</h3><p class="doc__desc">' + esc(d.descricao) + "</p>" +
        (meta ? '<dl class="doc__meta">' + meta + "</dl>" : "") + "</div>" +
        '<div class="doc__action">' + action + "</div></li>";
    }).join("");
    list.removeAttribute("aria-busy");
  }

  function renderBoard() {
    var el = $("[data-board]"); if (!el) return;
    var b = data.diretoria;
    var lead = $("[data-mandato]");
    if (lead) {
      lead.innerHTML = "Pessoas eleitas em assembleia para coordenar o trabalho da AMARAV." +
        (isPending(b.mandato) ? " " + pendingTag(b.mandato) : " <strong>Mandato " + esc(b.mandato) + ".</strong>");
    }
    if (!b.membros || !b.membros.length) {
      var ghost = '<ul class="board-ghost" aria-hidden="true">' + [1, 2, 3, 4].map(function () {
        return '<li><span class="ph-circle">' + icon("user") + '</span><span class="ph-line"></span><span class="ph-line ph-line--s"></span></li>';
      }).join("") + "</ul>";
      el.innerHTML = ghost + emptyState("users", "Composição em atualização",
        "Estamos organizando as informações da diretoria. Em breve você verá aqui quem é quem e como falar com cada pessoa.",
        pendingTag("[[DIRETORIA]]"));
      return;
    }
    el.innerHTML = '<ul class="board">' + b.membros.map(function (m) {
      var photo = m.foto
        ? '<img class="member__photo" src="' + esc(m.foto) + '" alt="Foto de ' + esc(m.nome) + '" width="120" height="120" loading="lazy" decoding="async">'
        : '<span class="member__photo member__photo--ph" aria-hidden="true">' + icon("user", "icon--lg") + "</span>";
      return '<li class="card member reveal">' + photo + '<h3 class="card__title">' + esc(m.nome) + '</h3><p class="member__role">' + esc(m.cargo) + "</p></li>";
    }).join("") + "</ul>";
  }

  function renderAssembly() {
    var el = $("[data-assembly]"); if (!el) return;
    var a = data.proximaAssembleia;
    if (!a) {
      el.innerHTML = '<h3 class="subhead">Próxima assembleia</h3>' + emptyState("calendar", "Nenhuma assembleia marcada",
        "Quando houver uma nova data, ela aparece aqui com local e pauta. O edital também é divulgado nos canais da associação.",
        pendingTag("[[PROXIMA_ASSEMBLEIA]]"));
      return;
    }
    var d = parseDate(a.data);
    el.innerHTML = '<h3 class="subhead">Próxima assembleia</h3><article class="assembly">' +
      '<p class="assembly__kicker">' + esc(a.tipo || "Assembleia") + "</p>" +
      '<div class="assembly__date"><span class="datebox" aria-hidden="true"><span class="datebox__d">' + d.getDate() + '</span><span class="datebox__m">' + MESES[d.getMonth()] + "</span></span>" +
      "<p><strong>" + fmtDate(a.data) + "</strong><br>" + d.toLocaleDateString("pt-BR", { weekday: "long" }) + "</p></div>" +
      '<ul class="assembly__info"><li>' + icon("clock") + "<span>" + esc(a.horario) + "</span></li><li>" + icon("map-pin") + "<span>" + esc(a.local) + "</span></li></ul>" +
      (a.pauta && a.pauta.length ? "<p><strong>Pauta:</strong></p><ol class=\"assembly__pauta\">" + a.pauta.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ol>" : "") +
      (a.edital ? '<a class="btn btn--primary" href="' + esc(a.edital) + '">' + icon("download", "icon--sm") + "Baixar edital de convocação</a>" : "") +
      "</article>";
  }

  function renderNotices() {
    var el = $("[data-notices]"); if (!el) return;
    var av = data.avisos || [];
    if (!av.length) {
      el.innerHTML = emptyState("bell", "Sem avisos no momento",
        "Tudo tranquilo por aqui. Comunicados novos aparecem nesta lista, do mais recente para o mais antigo.",
        pendingTag("[[COMUNICADOS]]"));
      return;
    }
    el.innerHTML = '<ol class="timeline">' + av.map(function (n) {
      return '<li class="notice reveal"><p class="notice__meta"><time datetime="' + esc(n.data) + '">' + fmtDate(n.data) + "</time>" +
        (n.categoria ? '<span class="tag tag--status">' + esc(n.categoria) + "</span>" : "") + "</p>" +
        '<h4 class="notice__title">' + esc(n.titulo) + "</h4><p>" + esc(n.texto) + "</p></li>";
    }).join("") + "</ol>";
  }

  // Guia aceita HTML simples (negrito) vindo do data.js; FAQ é texto puro
  function renderAccordion(el, items, prefix, allowHtml) {
    if (!el) return;
    el.innerHTML = items.map(function (it, i) {
      var paras = Array.isArray(it.resposta) ? it.resposta : [it.resposta];
      var body = paras.map(function (p) { return "<p>" + inlinePending(allowHtml ? p : esc(p)) + "</p>"; }).join("");
      return '<details class="acc reveal" id="' + prefix + "-" + (i + 1) + '"><summary class="acc__q"><span>' + esc(it.pergunta) +
        (it.revisar ? ' <span class="tag tag--review" data-review-only>revisar</span>' : "") + "</span>" + icon("chevron") + "</summary>" +
        '<div class="acc__a">' + body + "</div></details>";
    }).join("");
  }

  // Gera o JSON-LD FAQPage a partir do mesmo conteúdo (fonte única)
  function renderFaqJsonLd() {
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: data.faq.map(function (f) {
        return { "@type": "Question", name: f.pergunta, acceptedAnswer: { "@type": "Answer", text: f.resposta.replace(/\[\[[A-Z0-9_]+\]\]/g, "a definir") } };
      }),
    });
    document.head.appendChild(s);
  }

  function renderJoin() {
    var a = $("[data-join-link]"), hint = $("[data-join-hint]"); if (!a) return;
    if (isPending(org.linkAssociacao)) {
      a.setAttribute("href", "#contato");
      hint.innerHTML = "Enquanto o formulário on-line não fica pronto, mande uma mensagem pela seção Contato escolhendo “Quero me associar”. " + pendingTag(org.linkAssociacao);
    } else {
      a.setAttribute("href", org.linkAssociacao);
      a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener noreferrer");
      a.insertAdjacentHTML("beforeend", '<span class="sr-only">(abre em nova aba)</span>');
      hint.textContent = "Leva cerca de 3 minutos. Seus dados ficam protegidos.";
    }
  }

  function waLink() {
    return "https://wa.me/" + String(org.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent(org.mensagemWhatsapp || "");
  }

  function renderChannels() {
    var el = $("[data-channels]"); if (!el) return;
    function row(ic, label, value, extra) {
      return '<li class="channel">' + icon(ic) + "<div><span class=\"channel__label\">" + label + '</span><span class="channel__value">' + value + "</span>" + (extra || "") + "</div></li>";
    }
    var soon = '<span class="doc__soon">Em breve</span> ';
    var html = "";
    html += row("message", "WhatsApp",
      isPending(org.whatsapp) ? soon + pendingTag(org.whatsapp) : esc(formatPhone(org.whatsapp)),
      isPending(org.whatsapp) ? "" : '<a class="btn btn--primary btn--sm" href="' + waLink() + '" target="_blank" rel="noopener noreferrer">' + icon("message", "icon--sm") + "Conversar no WhatsApp<span class=\"sr-only\">(abre em nova aba)</span></a>");
    html += row("mail", "E-mail",
      isPending(org.email) ? soon + pendingTag(org.email) : '<a href="mailto:' + esc(org.email) + '">' + esc(org.email) + "</a>");
    var addr = isPending(org.endereco)
      ? "Vitória (ES) " + pendingTag(org.endereco) + " " + pendingTag(org.bairro) + " " + pendingTag(org.cep)
      : esc(org.endereco) + " – " + esc(org.bairro) + ", Vitória (ES), CEP " + esc(org.cep);
    html += row("map-pin", "Endereço", addr);
    html += row("clock", "Horário de atendimento", isPending(org.horario) ? soon + pendingTag(org.horario) : esc(org.horario));
    el.innerHTML = html;
  }

  function formatPhone(n) {
    var d = String(n).replace(/\D/g, "").replace(/^55/, "");
    return d.length === 11 ? "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7) : n;
  }

  function renderSocial() {
    var el = $("[data-social]"); if (!el) return;
    var items = [];
    if (!isPending(org.instagram)) items.push('<li><a href="' + esc(org.instagram) + '" target="_blank" rel="noopener noreferrer">' + icon("instagram", "icon--sm") + 'Instagram<span class="sr-only">(abre em nova aba)</span></a></li>');
    if (!isPending(org.whatsapp)) items.push('<li><a href="' + waLink() + '" target="_blank" rel="noopener noreferrer">' + icon("message", "icon--sm") + 'WhatsApp<span class="sr-only">(abre em nova aba)</span></a></li>');
    el.innerHTML = items.length ? items.join("") : '<li class="footer__pending">Redes sociais em breve ' + pendingTag("[[INSTAGRAM]]") + "</li>";
  }

  /* =================================================================
     INTERAÇÕES
     ================================================================= */
  function initUI(d) {
    initHeader();
    initMenu();
    initActiveSection();
    initFontSize();
    initReveal();
    initCopy();
    initMap(d.org || {});
    initWhatsFloat(d.org || {});
    initForm(d);
    initAccordionHash();
  }

  function initHeader() {
    var h = $("[data-header]"); if (!h) return;
    var onScroll = function () { h.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  // Menu mobile: clona os links do menu desktop, prende o foco, Esc fecha, devolve o foco
  function initMenu() {
    var menu = $("[data-menu]"), openBtn = $("[data-menu-open]"), list = $("[data-mobile-list]");
    if (!menu || !openBtn) return;
    // Copia o índice lateral (número + rótulo) para a gaveta do celular
    list.innerHTML = $$("[data-index] a").map(function (a) {
      return '<li><a href="' + a.getAttribute("href") + '" data-menu-link>' + a.innerHTML + "</a></li>";
    }).join("");

    function focusables() { return $$('a[href], button:not([disabled])', menu).filter(function (e) { return e.offsetParent !== null; }); }
    function open() {
      menu.hidden = false; openBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      var f = focusables(); if (f[0]) f[0].focus();
      document.addEventListener("keydown", onKey);
    }
    function close(returnFocus) {
      menu.hidden = true; openBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      if (returnFocus !== false) openBtn.focus();
    }
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab") return;
      var f = focusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    openBtn.addEventListener("click", open);
    $$("[data-menu-close]", menu).forEach(function (b) { b.addEventListener("click", function () { close(); }); });
    menu.addEventListener("click", function (e) { if (e.target.closest("[data-menu-link]")) close(false); });
    // Se a tela crescer com o menu aberto (girar o celular), fecha
    window.matchMedia("(min-width: 75rem)").addEventListener("change", function (m) { if (m.matches && !menu.hidden) close(false); });
  }

  // Destaca no menu a seção visível (aria-current + sublinhado)
  function initActiveSection() {
    if (!("IntersectionObserver" in window)) return;
    var links = $$("[data-nav-list] a, [data-mobile-list] a, [data-index] a");
    // No menu do topo (mais curto), algumas seções "pertencem" a outra
    var topAlias = { "o-que-fazemos": "quem-somos", diretoria: "transparencia", participar: "agenda", faq: "guia" };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        links.forEach(function (a) {
          var href = a.getAttribute("href");
          var isTop = !!a.closest("[data-nav-list]");
          var on = href === "#" + id || (isTop && topAlias[id] && href === "#" + topAlias[id]);
          if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $$("main section[id]").forEach(function (s) { io.observe(s); });
  }

  // A−/A+: 5 níveis (-1 a 3), salvo no navegador
  function initFontSize() {
    var btns = $$("[data-fs-step]"); if (!btns.length) return;
    var MIN = -1, MAX = 3;
    function current() { return parseInt(root.dataset.fs || "0", 10) || 0; }
    function sync() {
      var c = current();
      btns.forEach(function (b) {
        var step = +b.dataset.fsStep;
        b.disabled = (step < 0 && c <= MIN) || (step > 0 && c >= MAX);
      });
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var n = Math.min(MAX, Math.max(MIN, current() + +b.dataset.fsStep));
        if (n === 0) delete root.dataset.fs; else root.dataset.fs = n;
        try { n === 0 ? localStorage.removeItem("amarav-fs") : localStorage.setItem("amarav-fs", n); } catch (e) {}
        sync();
      });
    });
    sync();
  }

  function initReveal() {
    var els = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  function initCopy() {
    var fb = $("[data-copy-feedback]");
    $$("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var v = btn.dataset.copy;
        var done = function () { fb.textContent = "CNPJ copiado! Agora é só colar no site da Receita."; setTimeout(function () { fb.textContent = ""; }, 5000); };
        if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, function () { fb.textContent = "Não deu para copiar. O CNPJ é 51.076.186/0001-01."; });
        else fb.textContent = "O CNPJ é 51.076.186/0001-01.";
      });
    });
  }

  // Mapa só carrega sob demanda (economiza dados e não envia nada a terceiros sem o clique)
  function initMap(o) {
    var btn = $("[data-map-load]"), box = $("[data-map]"), txt = $("[data-map-text]"); if (!btn) return;
    if (isPending(o.endereco)) {
      btn.disabled = true; btn.textContent = "Mapa indisponível";
      txt.innerHTML = "O mapa aparece aqui assim que o endereço da sede for confirmado. " + pendingTag("[[ENDERECO_COMPLETO]]");
      return;
    }
    btn.addEventListener("click", function () {
      var q = encodeURIComponent(o.endereco + ", " + o.bairro + ", Vitória - ES, " + o.cep);
      box.innerHTML = '<iframe title="Mapa com a localização da sede da AMARAV" src="https://www.google.com/maps?q=' + q + '&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>';
    });
  }

  // WhatsApp flutuante: some perto do rodapé e do formulário (não cobre o botão Enviar)
  function initWhatsFloat(o) {
    var fab = $("[data-wa-float]"); if (!fab) return;
    if (!isPending(o.whatsapp)) { fab.href = waLink(); fab.target = "_blank"; fab.rel = "noopener noreferrer"; }
    if (!("IntersectionObserver" in window)) return;
    var hidden = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.isIntersecting ? hidden.add(en.target) : hidden.delete(en.target); });
      fab.classList.toggle("is-hidden", hidden.size > 0);
    });
    ["[data-footer]", "[data-submit]"].forEach(function (s) { var el = $(s); if (el) io.observe(el); });
  }

  // Abre o item do acordeão se o link vier com #faq-3, por exemplo
  function initAccordionHash() {
    var h = location.hash && document.getElementById(location.hash.slice(1));
    if (h && h.tagName === "DETAILS") h.open = true;
  }

  /* ---------- Formulário de contato ---------- */
  function initForm(d) {
    var form = $("[data-form]"); if (!form) return;
    var o = d.org || {};
    var submit = $("[data-submit]", form), status = $("[data-form-status]", form);
    var msg = form.elements.mensagem, count = $("[data-count]", form);

    var rules = {
      nome: function (v) { return v.trim().length < 2 ? "Conte pra gente seu nome." : ""; },
      contato: function (v) {
        v = v.trim(); if (!v) return "Informe um e-mail ou telefone para podermos responder.";
        var email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), phone = v.replace(/\D/g, "").length >= 10;
        return email || phone ? "" : "Confira: parece que falta algo no e-mail ou no telefone (com DDD).";
      },
      assunto: function (v) { return v ? "" : "Escolha o assunto que mais combina com sua mensagem."; },
      mensagem: function (v) { return v.trim().length < 10 ? "Escreva um pouco mais (pelo menos 10 caracteres) para entendermos seu pedido." : ""; },
      consentimento: function (_, el) { return el.checked ? "" : "Para enviar, precisamos da sua autorização para usar estes dados."; },
    };

    function validate(el) {
      var rule = rules[el.name]; if (!rule) return true;
      var m = rule(el.value, el);
      var errEl = document.getElementById(el.id + "-err");
      if (m) { el.setAttribute("aria-invalid", "true"); errEl.textContent = m; }
      else { el.removeAttribute("aria-invalid"); errEl.textContent = ""; }
      return !m;
    }

    // Valida ao sair do campo; depois do primeiro erro, revalida enquanto digita
    Object.keys(rules).forEach(function (n) {
      var el = form.elements[n];
      el.addEventListener("blur", function () { if (el.value || el.type === "checkbox") validate(el); });
      el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", function () {
        if (el.getAttribute("aria-invalid") === "true") validate(el);
      });
    });

    msg.addEventListener("input", function () { count.textContent = msg.value.length + " de 1500 caracteres"; });

    function setStatus(type, html) {
      status.className = "form__status" + (type ? " is-" + type : "");
      status.innerHTML = html ? icon(type === "success" ? "check" : "alert") + "<div>" + html + "</div>" : "";
    }
    function loading(on) {
      submit.disabled = on; submit.classList.toggle("is-loading", on);
      $(".btn__label", submit).textContent = on ? "Enviando…" : "Enviar mensagem";
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      setStatus("", "");
      var firstBad = null;
      Object.keys(rules).forEach(function (n) { var el = form.elements[n]; if (!validate(el) && !firstBad) firstBad = el; });
      if (firstBad) {
        setStatus("error", "<strong>Faltam alguns ajustes.</strong> Confira os campos destacados.");
        firstBad.focus();
        return;
      }
      if (form.elements._gotcha.value) return; // robô

      var fd = new FormData(form);
      var success = function () {
        loading(false); form.reset(); count.textContent = "0 de 1500 caracteres";
        setStatus("success", "<strong>Mensagem enviada!</strong> Obrigado por falar com a AMARAV. Vamos responder pelo contato que você informou.");
        status.setAttribute("tabindex", "-1"); status.focus();
      };
      var fail = function () {
        loading(false);
        setStatus("error", "<strong>Não conseguimos enviar agora.</strong> Verifique sua internet e tente de novo" +
          (isPending(o.email) ? "." : ', ou escreva para <a href="mailto:' + esc(o.email) + '">' + esc(o.email) + "</a>."));
      };

      // 1) Serviço de formulários configurado (Formspree, Getform…)
      if (!isPending(o.endpointFormulario)) {
        loading(true);
        fetch(o.endpointFormulario, { method: "POST", body: fd, headers: { Accept: "application/json" } })
          .then(function (r) { r.ok ? success() : fail(); }, fail);
        return;
      }
      // 2) Sem serviço, mas com e-mail: abre o app de e-mail já preenchido
      if (!isPending(o.email)) {
        var body = "Nome: " + fd.get("nome") + "\nUnidade: " + (fd.get("unidade") || "-") + "\nContato: " + fd.get("contato") + "\n\n" + fd.get("mensagem");
        location.href = "mailto:" + o.email + "?subject=" + encodeURIComponent("[Site] " + fd.get("assunto")) + "&body=" + encodeURIComponent(body);
        setStatus("success", "<strong>Abrimos seu aplicativo de e-mail</strong> com a mensagem pronta. É só tocar em enviar por lá.");
        return;
      }
      // 3) Modo revisão: simula o envio para validar os estados visuais
      if (root.classList.contains("is-review")) {
        loading(true);
        setTimeout(success, 1200);
        return;
      }
      setStatus("error", "<strong>O envio pelo site ainda não está disponível.</strong> Por favor, procure a diretoria pessoalmente.");
    });
  }
})();
