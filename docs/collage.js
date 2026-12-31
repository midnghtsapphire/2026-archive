/* Collage of the 2026 GitHub year. Builds the mosaic from data/collage.json.
   Tiles fly in once when the collage scrolls into view, then drift slowly.
   With reduced motion, or without JavaScript, the collage is shown still (the fallback image or the static grid). */
(function () {
  "use strict";
  var board = document.getElementById("collage-board");
  if (!board || !window.fetch) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motion = !reduce && !!window.gsap && !!window.ScrollTrigger;

  function label(t) {
    if (t.kind === "page") return t.name + " live site";
    if (t.kind === "repo") return t.name + " on GitHub";
    return "";
  }

  fetch("data/collage.json").then(function (r) { return r.json(); }).then(function (data) {
    var frag = document.createDocumentFragment();
    var tiles = [];
    var list = document.getElementById("collage-list");
    var links = [];
    data.tiles.forEach(function (t, i) {
      var node;
      var linked = !!t.url && (t.kind === "repo" || t.kind === "page");
      if (linked) {
        node = document.createElement("a");
        node.href = t.url;
        node.rel = "noopener";
      } else {
        node = document.createElement("span");
        node.setAttribute("aria-hidden", "true");
      }
      node.className = "collage-tile collage-" + t.kind;
      node.style.left = t.x + "%";
      node.style.top = t.y + "%";
      node.style.width = t.w + "%";
      node.style.height = t.h + "%";
      var img = document.createElement("img");
      img.src = "assets/collage/" + t.src;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      node.appendChild(img);
      if (linked) {
        var lab = document.createElement("span");
        lab.className = "tile-label";
        lab.textContent = label(t);
        node.appendChild(lab);
        links.push({ name: t.name, url: t.url, kind: t.kind });
      }
      frag.appendChild(node);
      tiles.push(node);
    });
    board.appendChild(frag);
    board.classList.add("is-built");

    if (list) {
      links.sort(function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; });
      links.forEach(function (l) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = l.url;
        a.rel = "noopener";
        a.textContent = l.kind === "page" ? l.name + " (live site)" : l.name;
        li.appendChild(a);
        list.appendChild(li);
      });
    }

    if (!motion) return;
    var cols = 34;
    tiles.forEach(function (node, i) {
      var ang = (i * 137.5) * Math.PI / 180;
      gsap.set(node, { opacity: 0, scale: 0.6, xPercent: Math.cos(ang) * 60, yPercent: Math.sin(ang) * 60, rotation: ((i % 7) - 3) * 4 });
    });
    ScrollTrigger.create({
      trigger: board,
      start: "top 80%",
      once: true,
      onEnter: function () {
        gsap.to(tiles, {
          opacity: 1, scale: 1, xPercent: 0, yPercent: 0, rotation: 0,
          duration: 1.1, ease: "power3.out",
          stagger: { each: 0.012, from: "random" },
          onComplete: drift
        });
      }
    });
    function drift() {
      tiles.forEach(function (node, i) {
        if (i % 3 !== 0) return;
        gsap.to(node, {
          y: (i % 2 ? -1 : 1) * (3 + (i % 4)),
          duration: 3.5 + (i % 5) * 0.6,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1
        });
      });
    }
    gsap.to(board, {
      yPercent: -3,
      ease: "none",
      scrollTrigger: { trigger: ".collage-section", start: "top bottom", end: "bottom top", scrub: 0.6 }
    });
  }).catch(function () { /* fallback image stays visible */ });
})();
