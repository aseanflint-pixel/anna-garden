/* Garden drawings only. flowerSVG(kind, status, pct) and treeSVG(pct) keep the same
   arguments the pages already pass. Status and percent still decide the stage. */
(function () {
  "use strict";
  var LIVE = {
    stem: "#1D5B34", leaf: "#2F6B3A", leaf2: "#3E7A45", leaf3: "#174628",
    soil: "#6B4423", soilHi: "#A56B3C", ground: "#C4A574", grass: "#D7E4C4",
    gold: "#F2A516", goldDeep: "#E08E0B", clay: "#C46A1A",
    cream: "#F7F1E2", creamDeep: "#E4D0A4", bark: "#6B4423", barkHi: "#8A5A32", ink: "#5C3A1E"
  };
  var LOCK = {
    stem: "#8A9186", leaf: "#A3AA9E", leaf2: "#B7BDB3", leaf3: "#7E857A",
    soil: "#8A8178", soilHi: "#B3AA9E", ground: "#C8C2B6", grass: "#D9D4C8",
    gold: "#C8BEB0", goldDeep: "#B3A898", clay: "#B7A898",
    cream: "#E4DDD2", creamDeep: "#D2CBBF", bark: "#8A8178", barkHi: "#A39B90", ink: "#7A736A"
  };
  var ACCENT = {
    sunflower: ["gold", "goldDeep", "ink"],
    marigold: ["goldDeep", "clay", "gold"],
    daisy: ["cream", "creamDeep", "goldDeep"],
    tulip: ["clay", "goldDeep", "gold"],
    rose: ["clay", "gold", "goldDeep"],
    lily: ["cream", "creamDeep", "gold"],
    lavender: ["goldDeep", "clay", "leaf"],
    clover: ["leaf", "leaf2", "leaf3"],
    fern: ["leaf2", "leaf", "leaf3"],
    water: ["leaf", "gold", "leaf2"],
    tree: ["leaf", "leaf2", "bark"]
  };

  function num(n, d) { n = Number(n); return isFinite(n) ? n : d; }
  function pick(c, kind) {
    var keys = ACCENT[kind] || ACCENT.daisy;
    return [c[keys[0]], c[keys[1]], c[keys[2]]];
  }
  function leaf(fill, vein, x, y, rot, sc) {
    return '<path fill="' + fill + '" d="M0 1.2C8-1 13-12 0-22C-13-12-8-1 0 1.2Z" transform="translate(' + x + " " + y + ") rotate(" + rot + ") scale(" + sc + ')"/>' +
      '<path d="M0-1C0-8 0-15 0-18" stroke="' + vein + '" stroke-width="1.15" fill="none" stroke-linecap="round" transform="translate(' + x + " " + y + ") rotate(" + rot + ") scale(" + sc + ')"/>';
  }
  function petals(n, len, rx, ry, fill, turn) {
    var s = "", i;
    for (i = 0; i < n; i++) {
      s += '<ellipse cx="0" cy="' + (-len) + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" transform="rotate(' + ((i * 360 / n) + (turn || 0)) + ')"/>';
    }
    return s;
  }
  function bud(a, b) {
    return '<path d="M0 3C-8 1-9-12 0-20C9-12 8 1 0 3Z" fill="' + b + '"/>' +
      '<path d="M0 1C-4.5 0-5-9 0-15C5-9 4.5 0 0 1Z" fill="' + a + '"/>';
  }
  function bloom(kind, c) {
    var a = pick(c, kind);
    if (kind === "sunflower") {
      return petals(12, 15, 4.2, 10, a[0], 0) + petals(12, 11, 3.2, 7, a[1], 15) +
        '<circle r="7.5" fill="' + c.ink + '"/><circle r="3.2" fill="' + c.gold + '"/>';
    }
    if (kind === "marigold") {
      return petals(14, 12, 3.4, 8, a[0], 0) + petals(10, 8, 2.6, 5.5, a[1], 18) +
        '<circle r="4.2" fill="' + a[2] + '"/>';
    }
    if (kind === "daisy") {
      return petals(8, 13, 4.4, 9, a[1], 0) + petals(8, 12, 3.4, 8, a[0], 0) +
        '<circle r="5" fill="' + a[2] + '"/>';
    }
    if (kind === "tulip") {
      return '<path d="M0 4C-16 2-14-20-2-26C-8-14-6 0 0 4Z" fill="' + a[0] + '"/>' +
        '<path d="M0 4C16 2 14-20 2-26C8-14 6 0 0 4Z" fill="' + a[1] + '"/>' +
        '<path d="M0 6C-7 2-6-18 0-28C6-18 7 2 0 6Z" fill="' + a[2] + '"/>';
    }
    if (kind === "rose") {
      return petals(6, 12, 5.2, 8.5, a[0], 0) + petals(5, 8, 4, 6.2, a[1], 32) +
        '<circle r="3.6" fill="' + a[2] + '"/>';
    }
    if (kind === "lily") {
      return petals(3, 14, 5, 12, a[1], 0) + petals(3, 13, 4, 11, a[0], 60) +
        '<path d="M0 2C-1-6 0-12 0-14M-3 0C-5-6-4-11-2-13M3 0C5-6 4-11 2-13" stroke="' + a[2] + '" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
    }
    if (kind === "lavender") {
      var bits = '<path d="M0 6C0-6 0-20 0-34" stroke="' + c.stem + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
      [-8, -14, -20, -26, -31].forEach(function (y, i) {
        bits += '<ellipse cx="' + (i % 2 ? 4.4 : -4.4) + '" cy="' + y + '" rx="3.6" ry="2.5" fill="' + (i % 2 ? a[0] : a[1]) + '"/>';
      });
      return bits + '<ellipse cx="0" cy="-35" rx="2.4" ry="3" fill="' + a[0] + '"/>';
    }
    if (kind === "clover") {
      return [0, 120, 240].map(function (rot, i) {
        var fill = i === 1 ? c.leaf2 : c.leaf;
        return '<g transform="rotate(' + rot + ')">' +
          '<circle cx="-5.5" cy="-9" r="6.2" fill="' + fill + '"/>' +
          '<circle cx="5.5" cy="-9" r="6.2" fill="' + (i === 2 ? c.leaf2 : fill) + '"/>' +
          '<path d="M0-2C-3-6-3-10 0-12C3-10 3-6 0-2Z" fill="' + c.leaf3 + '"/>' +
          "</g>";
      }).join("") + '<circle r="2.2" fill="' + c.leaf3 + '"/>';
    }
    if (kind === "fern") {
      var bits = '<path d="M0 8C1-8 0-24 0-40" stroke="' + c.stem + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
      [-8, -16, -24, -32].forEach(function (y, i) {
        var sc = 0.55 - i * 0.08;
        bits += leaf(c.leaf2, c.leaf3, -1, y, -62, sc);
        bits += leaf(c.leaf, c.leaf3, 1, y + 3, 58, sc);
      });
      return bits;
    }
    if (kind === "water") {
      return '<ellipse cx="0" cy="8" rx="26" ry="7" fill="' + c.grass + '"/>' +
        '<ellipse cx="-8" cy="6" rx="12" ry="6" fill="' + c.leaf + '"/>' +
        '<ellipse cx="9" cy="7" rx="11" ry="5.5" fill="' + c.leaf2 + '"/>' +
        petals(6, 7, 2.4, 4.6, c.gold, 0) + '<circle cy="-1" r="2.4" fill="' + c.goldDeep + '"/>';
    }
    if (kind === "tree") {
      return '<path d="M-3 10C-4-2-2-8-4-14H4C2-8 4-2 3 10Z" fill="' + c.bark + '"/>' +
        '<path d="M-1 10C-1-2 0-8-1-12H2C2-6 1 0 2 10Z" fill="' + c.barkHi + '"/>' +
        leaf(c.leaf3, c.leaf3, -10, -8, -20, 0.7) +
        leaf(c.leaf, c.leaf3, 11, -6, 24, 0.68) +
        leaf(c.leaf2, c.leaf3, 0, -16, 0, 0.78) +
        leaf(c.leaf2, c.leaf3, -6, -18, -36, 0.48) +
        leaf(c.leaf, c.leaf3, 7, -18, 32, 0.46);
    }
    return petals(8, 12, 3.6, 8, c.cream, 0) + '<circle r="4.5" fill="' + c.goldDeep + '"/>';
  }
  function plantBody(h, c) {
    var top = 112 - h;
    var y1 = 112 - h * 0.45;
    var y2 = 112 - h * 0.72;
    return '<path d="M55 112C55 ' + (112 - h * 0.35) + " 55 " + (112 - h * 0.72) + " 55 " + top + '" stroke="' + c.stem + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      leaf(c.leaf2, c.leaf3, 55, y1, -56, 0.62) +
      leaf(c.leaf, c.leaf3, 55, y2, 52, 0.55);
  }
  function seed(c, shoot) {
    var s = '<ellipse cx="55" cy="108" rx="13" ry="3.2" fill="' + c.ground + '"/>' +
      '<path d="M55 104C62 103 65 96 61 89C57 82 51 84 48 91C45 98 48 104 55 104Z" fill="' + c.soil + '"/>' +
      '<path d="M51 96C54 91 57 91 58 97" stroke="' + c.soilHi + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
    if (shoot) {
      s += '<path d="M55 90C55 82 59 78 60 72" stroke="' + c.stem + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        leaf(c.leaf2, c.leaf3, 60, 74, 40, 0.28);
    }
    return s;
  }
  function svg(stage, inner) {
    return '<svg class="g-art g-' + stage + (stage === "bloom" ? " is-mastered" : "") + '" viewBox="0 0 110 118" aria-hidden="true">' +
      '<g class="g-grow">' + inner + "</g></svg>";
  }

  window.flowerSVG = function (kind, status, pct) {
    var p = num(pct, status === "conquered" ? 100 : (status === "progress" ? 40 : 0));
    if (p < 0) p = 0;
    if (p > 100) p = 100;
    var locked = status === "locked";
    var c = locked ? LOCK : LIVE;
    var name = ACCENT[kind] ? kind : "daisy";
    if (p <= 0) return svg("seed", seed(c, status === "todo" && !locked));
    if (p < 36) {
      var hs = 26 + (p / 36) * 10;
      return svg("sprout", plantBody(hs, c));
    }
    if (p < 100) {
      var hb = 40 + ((p - 36) / 64) * 18;
      var top = 112 - hb;
      var colors = pick(c, name);
      return svg("bud", plantBody(hb, c) + '<g transform="translate(55 ' + top + ')"><g class="g-head">' + bud(colors[0], c.leaf3) + "</g></g>");
    }
    var ht = 64;
    var bloomTop = 112 - ht;
    return svg("bloom", plantBody(ht, c) + '<g transform="translate(55 ' + bloomTop + ')"><g class="g-head">' + bloom(name, c) + "</g></g>");
  };

  function canopy(c) {
    return leaf(c.leaf3, c.leaf3, -16, -6, -28, 1.15) +
      leaf(c.leaf3, c.leaf3, 18, -4, 26, 1.12) +
      leaf(c.leaf, c.leaf3, -28, 6, -58, 0.92) +
      leaf(c.leaf, c.leaf3, 30, 8, 62, 0.9) +
      leaf(c.leaf2, c.leaf3, 0, -18, 0, 1.2) +
      leaf(c.leaf2, c.leaf3, -8, -10, -8, 0.85) +
      leaf(c.leaf, c.leaf3, 10, -8, 12, 0.82) +
      leaf(c.leaf2, c.leaf3, -20, -16, -40, 0.62) +
      leaf(c.leaf, c.leaf3, 22, -14, 36, 0.6);
  }
  function blossom(x, y, c) {
    return '<g transform="translate(' + x + " " + y + ')">' + petals(6, 5.4, 2.1, 3.3, c.gold, 0) +
      '<circle r="2.2" fill="' + c.goldDeep + '"/></g>';
  }

  window.treeSVG = function (pct) {
    var p = num(pct, 0);
    var grown = p >= 30;
    var sc = grown ? 1 : 0.74;
    var c = LIVE;
    var flowers = grown ? blossom(-8, -28, c) + blossom(16, -18, c) + blossom(-18, -8, c) : "";
    return '<svg class="g-art g-tree" viewBox="0 0 160 160" aria-hidden="true">' +
      '<ellipse cx="80" cy="148" rx="64" ry="8" fill="' + c.grass + '"/>' +
      '<path d="M72 134C58 140 44 146 34 142" stroke="' + c.bark + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M88 134C104 142 118 148 128 142" stroke="' + c.ink + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M86 146C90 124 84 102 82 78H74C72 102 68 126 74 146Z" fill="' + c.bark + '"/>' +
      '<path d="M78 144C80 122 79 102 78 84H82C82 104 81 126 84 146Z" fill="' + c.barkHi + '"/>' +
      '<ellipse cx="80" cy="148" rx="28" ry="4" fill="' + c.ground + '"/>' +
      '<g transform="translate(80 86) scale(' + sc + ')"><g class="g-grow">' + canopy(c) + flowers + "</g></g></svg>";
  };
})();
