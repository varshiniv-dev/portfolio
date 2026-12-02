(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // Loader
  var loader = $("#loader");
  function hideLoader() { if (loader) loader.classList.add("gone"); }
  window.addEventListener("load", function () { setTimeout(hideLoader, reduce ? 0 : 500); });
  setTimeout(hideLoader, 2500);

  // Mobile Menu
  var btn = $("#menuBtn"), menu = $("#menu");
  var modal = $("#certModal");
  if (btn && menu) {
    btn.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    $$("#menu a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        menu.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        if (modal && !modal.hidden) closeCertModal();
      }
    });
  }

  // Ambient Cursor Spotlight
  var glow = $("#cursorGlow");
  if (glow && !reduce && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", function (e) {
      glow.style.left = e.clientX + "px";
      glow.style.top = e.clientY + "px";
    }, { passive: true });
  }

  // Scroll Reveals
  var rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add("in"); });
  }

  // Dynamic Scroll-Changing Background Words
  var wordA = $("#bgWordA"), wordB = $("#bgWordB");
  var currentWord = "CURIOSITY";
  var useA = true;

  function swapBgWord(nextWord) {
    if (!nextWord || nextWord === currentWord || !wordA || !wordB) return;
    currentWord = nextWord;
    var incoming = useA ? wordB : wordA;
    var outgoing = useA ? wordA : wordB;
    useA = !useA;

    incoming.textContent = nextWord;
    incoming.classList.remove("is-exiting");
    void incoming.offsetWidth;
    incoming.classList.add("is-active");

    outgoing.classList.remove("is-active");
    outgoing.classList.add("is-exiting");
  }

  var wordSections = $$("[data-bg-word]");
  var links = {};
  $$("#menu a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });

  if ("IntersectionObserver" in window) {
    var wordObserver = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          swapBgWord(e.target.getAttribute("data-bg-word"));
        }
      });
    }, { rootMargin: "-35% 0px -45% 0px" });
    wordSections.forEach(function (sec) { wordObserver.observe(sec); });

    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && links[e.target.id]) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("on"); });
          links[e.target.id].classList.add("on");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) so.observe(s);
    });
  }

  // Smooth rAF Loop: Progress Bar, Nav Glass, Orbiting Contents Around Round Portrait & Butterfly Drift
  var bar = $("#bar"), nav = $("#nav");
  var drift = $$("[data-drift]");
  var orbitOuter = $("#orbitOuter");
  var orbitText = $("#orbitText");
  var orbitTags = $$(".orbit-tag");
  var bgStage = $(".bg-word-stage");
  var idleAngle = 0;

  function renderLoop() {
    var y = window.scrollY;
    var h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
    if (nav) nav.classList.toggle("solid", y > 40);

    if (!reduce) {
      idleAngle = (idleAngle + 0.07) % 360;
      var scrollSpin = y * 0.11;
      var outerDeg = scrollSpin + idleAngle;

      if (orbitOuter) {
        orbitOuter.style.transform = "rotate(" + outerDeg + "deg)";
      }
      orbitTags.forEach(function (tag) {
        tag.style.transform = "rotate(" + (-outerDeg) + "deg)";
      });
      if (orbitText) {
        orbitText.style.transform = "rotate(" + (-scrollSpin * 0.7 - idleAngle * 0.55) + "deg)";
      }

      if (bgStage) {
        bgStage.style.transform = "translate3d(0," + (Math.sin(y / 380) * -16) + "px,0)";
      }

      drift.forEach(function (el) {
        var k = parseFloat(el.dataset.drift) || 0.06;
        var tilt = Math.sin(y / 140) * 10 + Math.cos(idleAngle / 16) * 4;
        var sweep = Math.sin(y / 220) * 10;
        el.style.transform = "translate3d(" + sweep + "px," + (-y * k) + "px,0) rotate(" + tilt + "deg)";
      });

      requestAnimationFrame(renderLoop);
    }
  }

  if (!reduce) {
    requestAnimationFrame(renderLoop);
  } else {
    window.addEventListener("scroll", renderLoop, { passive: true });
    renderLoop();
  }

  // Subtle 3D Tilt on Round Portrait & Project Cards
  if (!reduce && window.matchMedia("(pointer: fine)").matches) {
    var portraitStage = $("#portraitStage");
    var portraitArch = $("#portraitArch");
    if (portraitStage && portraitArch) {
      portraitStage.addEventListener("pointermove", function (e) {
        var r = portraitStage.getBoundingClientRect();
        var nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        var ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        portraitArch.style.transform = "perspective(900px) rotateY(" + (nx * 6) + "deg) rotateX(" + (-ny * 6) + "deg)";
      });
      portraitStage.addEventListener("pointerleave", function () {
        portraitArch.style.transform = "";
      });
    }

    $$(".tilt-card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        var ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        card.style.transform = "perspective(900px) rotateY(" + (nx * 4) + "deg) rotateX(" + (-ny * 4) + "deg)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });
  }

  // Verified Certifications Lightbox Modal
  var certBackdrop = $("#certBackdrop");
  var certClose = $("#certClose");
  var certDoneBtn = $("#certDoneBtn");
  var certImg = $("#certModalImg");
  var certPh = $("#certPlaceholder");
  var lastFocusedCard = null;

  function openCertModal(card) {
    if (!modal || !card) return;
    lastFocusedCard = card;

    var title = card.getAttribute("data-title") || "Certificate";
    var issuer = card.getAttribute("data-issuer") || "—";
    var date = card.getAttribute("data-date") || "—";
    var credId = card.getAttribute("data-id") || "—";
    var imgSrc = card.getAttribute("data-img") || "";
    var verifyUrl = card.getAttribute("data-verify") || "#";
    var desc = card.getAttribute("data-desc") || "";

    $("#certModalTitle").textContent = title;
    $("#certModalIssuer").textContent = issuer;
    $("#certModalDate").textContent = date;
    $("#certModalId").textContent = credId;
    $("#certModalDesc").textContent = desc;

    var linkEl = $("#certModalLink");
    if (linkEl) {
      linkEl.href = verifyUrl;
    }

    $("#certPhName").textContent = title;
   

    if (certImg && certPh) {
      certImg.hidden = true;
      certPh.hidden = false;
      certImg.alt = title + " issued by " + issuer;
      certImg.onload = function () {
        certPh.hidden = true;
        certImg.hidden = false;
      };
      certImg.onerror = function () {
        certImg.hidden = true;
        certPh.hidden = false;
      };
      if (imgSrc) {
        certImg.src = imgSrc;
      }
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (certClose) certClose.focus();
  }

  function closeCertModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedCard) lastFocusedCard.focus();
  }

  $$(".cert-card").forEach(function (card) {
    card.addEventListener("click", function () { openCertModal(card); });
  });
  if (certBackdrop) certBackdrop.addEventListener("click", closeCertModal);
  if (certClose) certClose.addEventListener("click", closeCertModal);
  if (certDoneBtn) certDoneBtn.addEventListener("click", closeCertModal);

  // Project Case-Study Toggles
  $$(".more").forEach(function (b) {
    b.addEventListener("click", function () {
      var d = document.getElementById(b.getAttribute("aria-controls"));
      var open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", String(!open));
      d.hidden = open;
      b.textContent = open ? "Case study +" : "Close −";
    });
  });

  // Timeline Keyboard Scroll
  var tr = $("#track");
  if (tr) tr.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") tr.scrollBy({ left: 320, behavior: reduce ? "auto" : "smooth" });
    if (e.key === "ArrowLeft") tr.scrollBy({ left: -320, behavior: reduce ? "auto" : "smooth" });
  });

  // GitHub Live Stats
  var gh = $("#ghStats");
  if (gh && window.fetch) {
    fetch("https://api.github.com/users/varshiniv-dev").then(function (r) {
      if (!r.ok) throw 0;
      return r.json();
    }).then(function (u) {
      gh.textContent = u.public_repos + " public repositories";
      $("#ghSub").textContent = u.followers + " followers · " + u.following + " following";
    }).catch(function () {});
  }

  // Copy Email
  var copy = $("#copy");
  if (copy) copy.addEventListener("click", function () {
    var t = "varshiniv.dev@gmail.com";
    var done = function () {
      copy.textContent = "Copied";
      setTimeout(function () { copy.textContent = "Copy email"; }, 1800);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () { location.href = "mailto:" + t; });
    else location.href = "mailto:" + t;
  });

  var yr = $("#yr");
  if (yr) yr.textContent = new Date().getFullYear();
})();