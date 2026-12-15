/* One flat icon per plant, in the same family as assets/garden-art.js.
   No photos and no system emoji. PlantIcons.badge / .mini / .svg. */
(function () {
  "use strict";
  var LIVE = {
    stem: "#1D5B34", leaf: "#2F6B3A", leaf2: "#3E7A45", leaf3: "#174628",
    soil: "#6B4423", soilHi: "#A56B3C", grass: "#D7E4C4",
    gold: "#F2A516", goldDeep: "#E08E0B", clay: "#C46A1A",
    cream: "#F7F1E2", creamDeep: "#E4D0A4", bark: "#6B4423", barkHi: "#8A5A32", ink: "#5C3A1E"
  };
  var LOCK = {
    stem: "#8A9186", leaf: "#A7AFA3", leaf2: "#B7BEB2", leaf3: "#7E867C",
    soil: "#8A8178", soilHi: "#B3AA9E", grass: "#D5D0C4",
    gold: "#C8BEB0", goldDeep: "#B3A898", clay: "#B7A898",
    cream: "#E4DDD2", creamDeep: "#D2CBBF", bark: "#8A8178", barkHi: "#A39B90", ink: "#7A736A"
  };
  /* kind, variant. Variant picks colour and a small shape change. */
  var SPEC = {
    bokchoy: ["stalk", 0], kailan: ["stalk", 1], choysum: ["stalk", 2], spinach: ["rosette", 0],
    kangkong: ["vine", 0], lettuce: ["rosette", 1], cabbage: ["ball", 0], napa: ["stalk", 3],
    broccoli: ["floret", 0], cauliflower: ["floret", 1], carrot: ["root", 0], daikon: ["root", 1],
    potato: ["tuber", 0], sweetpotato: ["tuber", 1], cucumber: ["pod", 0], pumpkin: ["ball", 1],
    eggplant: ["pod", 1], okra: ["pod", 2], longbean: ["pod", 3], corn: ["cob", 0],
    onion: ["bulb", 0], bittergourd: ["pod", 4], bellpepper: ["block", 0], pea: ["pod", 5],
    celery: ["stalk", 4], taro: ["tuber", 2],
    aloe: ["spike", 0], jade: ["rosette", 2], echeveria: ["rosette", 3], haworthia: ["spike", 1],
    lithops: ["pebble", 0], sempervivum: ["rosette", 4], ghostplant: ["rosette", 5], panda: ["rosette", 6],
    kalanchoe: ["flower", 8], burrostail: ["trailing", 0], pearls: ["trailing", 1], snakeplant: ["spike", 2],
    agave: ["spike", 3], aeonium: ["rosette", 7], elephantbush: ["rosette", 2], bearspaw: ["rosette", 6],
    ponytail: ["spike", 4], christmascactus: ["pad", 1], mooncactus: ["barrel", 1], bunnyears: ["ears", 0],
    pricklypear: ["pad", 0], saguaro: ["column", 0], goldenbarrel: ["barrel", 0], ferocactus: ["barrel", 2],
    mammillaria: ["barrel", 3], starcactus: ["barrel", 4], oldman: ["column", 1], epiphyllum: ["flower", 9],
    nepenthes: ["pitcher", 0], flytrap: ["trap", 0], sundew: ["trap", 1], butterwort: ["rosette", 8],
    trumpetpitcher: ["pitcher", 1], cobralily: ["pitcher", 2], bladderwort: ["vine", 1], waterwheel: ["trap", 2],
    mimosa: ["fern", 1], dancingplant: ["fern", 2], giantwaterlily: ["lilypad", 0], waterhyacinth: ["lilypad", 1],
    duckweed: ["lilypad", 2], waterlettuce: ["rosette", 1], azolla: ["lilypad", 3], papyrus: ["burst", 0],
    birdsnest: ["rosette", 9], staghorn: ["fern", 3], treefern: ["fern", 0], horsetail: ["bamboo", 1],
    sphagnum: ["rosette", 0], spanishmoss: ["trailing", 2], airplant: ["spike", 5], resurrection: ["rosette", 4],
    welwitschia: ["spike", 6], rafflesia: ["flower", 4], titanarum: ["flower", 10], bamboo: ["bamboo", 0],
    monstera: ["vine", 2], pothos: ["vine", 3],
    sunflower: ["flower", 0], orchid: ["flower", 7], rose: ["flower", 1], hibiscus: ["flower", 4],
    lotus: ["lilypad", 4], bougainvillea: ["flower", 11], tulip: ["flower", 2], daisy: ["flower", 3],
    lavender: ["flower", 5], marigold: ["flower", 6], jasmine: ["flower", 12], chrysanthemum: ["flower", 6],
    lily: ["flower", 13], morningglory: ["flower", 14], ixora: ["flower", 11],
    durian: ["fruit", 0], mango: ["fruit", 1], papaya: ["fruit", 2], banana: ["fruit", 3],
    pineapple: ["fruit", 4], watermelon: ["fruit", 5], rambutan: ["fruit", 6], mangosteen: ["fruit", 7],
    longan: ["fruit", 8], lychee: ["fruit", 6], dragonfruit: ["fruit", 9], jackfruit: ["fruit", 10],
    guava: ["fruit", 11], starfruit: ["fruit", 12], orange: ["fruit", 13], apple: ["fruit", 14],
    grape: ["fruit", 15], strawberry: ["fruit", 16], coconut: ["fruit", 17], pomelo: ["fruit", 18],
    kiwi: ["fruit", 19], pear: ["fruit", 20], peach: ["fruit", 21], cherry: ["fruit", 22],
    blueberry: ["fruit", 15], avocado: ["fruit", 23], passionfruit: ["fruit", 19], lemon: ["fruit", 24],
    calamansi: ["fruit", 24], chiku: ["fruit", 11], soursop: ["fruit", 10], pomegranate: ["fruit", 25],
    raintree: ["tree", 0], tembusu: ["tree", 1], angsana: ["tree", 2], banyan: ["tree", 3],
    baobab: ["tree", 4], redwood: ["tree", 5], ginkgo: ["tree", 6], sugarmaple: ["tree", 7],
    oak: ["tree", 8], cherry: ["tree", 9], flametree: ["tree", 2], camphor: ["tree", 1],
    mangrove: ["tree", 10], olive: ["tree", 11], cacao: ["tree", 12], rubber: ["tree", 8],
    dragonblood: ["tree", 4], bristlecone: ["tree", 5], eucalyptus: ["tree", 13]
  };
  /* P6 cherry tree and P5 cherry fruit share the word cherry. Spec keys are unique plant keys.
     P5 is cherry fruit, P6 is cherry tree. The object above assigns cherry twice; the later
     tree wins. Fix by keeping fruit under the P5 key only — P6 key is also "cherry".
     Both grades use key "cherry". The icon must depend on grade. Handled in resolve(). */

  function leaf(fill, x, y, rot, sc) {
    return '<path fill="' + fill + '" d="M0 1.2C8-.6 14-13 0-24C-14-13-8-.6 0 1.2Z" transform="translate(' + x + " " + y + ") rotate(" + rot + ") scale(" + sc + ')"/>';
  }
  function leafy(front, shade, x, y, rot, sc) {
    return leaf(shade, x + 1.1, y + 1.3, rot, sc) + leaf(front, x, y, rot, sc);
  }
  function point(fill, shade, x, y, rot, sc) {
    var d = "M0 2C5-1 6-14 0-26C-6-14-5-1 0 2Z";
    return '<path fill="' + shade + '" d="' + d + '" transform="translate(' + (x + 1) + " " + (y + 1.2) + ") rotate(" + rot + ") scale(" + sc + ')"/>' +
      '<path fill="' + fill + '" d="' + d + '" transform="translate(' + x + " " + y + ") rotate(" + rot + ") scale(" + sc + ')"/>';
  }
  function petals(n, len, rx, ry, fill, turn, cx, cy) {
    var s = "", i, rot;
    for (i = 0; i < n; i++) {
      rot = (i * 360 / n) + (turn || 0);
      s += '<ellipse cx="0" cy="' + (-len) + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" transform="translate(' + cx + " " + cy + ") rotate(" + rot + ')"/>';
    }
    return s;
  }
  function stalks(c, n, pale) {
    var s = "", gap = n > 3 ? 6 : 8, start = 32 - ((n - 1) * gap) / 2, i, x, stem;
    for (i = 0; i < n; i++) {
      x = start + i * gap;
      stem = pale ? (i === 1 ? c.leaf2 : c.cream) : (i % 2 ? c.leaf2 : c.leaf);
      s += '<path d="M' + x + " 50C" + (x - 1) + " 38 " + (x + 1) + " 28 " + x + ' 22" stroke="' + c.leaf3 + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
      s += '<path d="M' + x + " 50C" + (x - 1) + " 38 " + (x + 1) + " 28 " + x + ' 22" stroke="' + stem + '" stroke-width="3.1" fill="none" stroke-linecap="round"/>';
      s += leafy(i % 2 ? c.leaf2 : c.leaf, c.leaf3, x, 22, (i - (n - 1) / 2) * 16, 0.4);
    }
    return s;
  }
  function rosette(c, v) {
    var s = "", i, n = 6 + (v % 3), fill = v % 2 ? c.leaf2 : c.leaf;
    for (i = 0; i < n; i++) s += leafy(fill, c.leaf3, 32, 36, i * (360 / n), 0.48 + (v % 2) * 0.06);
    s += '<circle cx="32" cy="36" r="3.2" fill="' + (v % 3 === 0 ? c.gold : c.leaf3) + '"/>';
    return s;
  }
  function ball(c, fruit) {
    var fill = fruit ? c.clay : c.leaf, shade = fruit ? c.ink : c.leaf3, hi = fruit ? c.gold : c.leaf2;
    return '<circle cx="34" cy="38" r="15" fill="' + shade + '"/>' +
      '<circle cx="31" cy="35" r="14" fill="' + fill + '"/>' +
      '<circle cx="37" cy="32" r="8" fill="' + hi + '"/>' +
      '<ellipse cx="26" cy="31" rx="4" ry="2.6" fill="' + c.cream + '"/>' +
      (fruit ? "" : '<path d="M32 18V24" stroke="' + c.stem + '" stroke-width="2.2" stroke-linecap="round"/>');
  }
  function floret(c, cream) {
    var fill = cream ? c.cream : c.leaf2, shade = cream ? c.creamDeep : c.leaf3;
    var dots = [[24, 30], [32, 22], [40, 30], [28, 36], [36, 36], [32, 30]];
    var s = '<path d="M32 50V36" stroke="' + c.stem + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    dots.forEach(function (p) {
      s += '<circle cx="' + (p[0] + 1) + '" cy="' + (p[1] + 1) + '" r="5.5" fill="' + shade + '"/>';
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5.5" fill="' + fill + '"/>';
    });
    return s;
  }
  function root(c, v) {
    var fill = v === 0 ? c.gold : (v === 1 ? c.cream : c.clay);
    var shade = v === 0 ? c.clay : (v === 1 ? c.creamDeep : c.ink);
    return leafy(c.leaf, c.leaf3, 24, 16, -28, 0.42) + leafy(c.leaf2, c.leaf3, 40, 16, 26, 0.4) +
      '<path d="M32 18C44 30 40 48 32 54C24 48 20 30 32 18Z" fill="' + shade + '"/>' +
      '<path d="M31 20C42 30 38 46 31 52C25 46 22 30 31 20Z" fill="' + fill + '"/>' +
      '<path d="M29 26C32 32 32 40 30 46" stroke="' + c.cream + '" stroke-width="1.7" fill="none" stroke-linecap="round"/>';
  }
  function tuber(c, v) {
    var fill = v === 1 ? c.clay : (v === 2 ? c.soilHi : c.soil);
    var shade = v === 1 ? c.ink : c.ink;
    return leafy(c.leaf, c.leaf3, 32, 16, v === 2 ? -10 : 8, 0.46) +
      '<ellipse cx="34" cy="40" rx="14" ry="10" fill="' + shade + '"/>' +
      '<ellipse cx="32" cy="38" rx="13" ry="9" fill="' + fill + '"/>' +
      '<ellipse cx="27" cy="35" rx="3.5" ry="2" fill="' + c.cream + '"/>' +
      '<circle cx="36" cy="42" r="1.2" fill="' + c.bark + '"/><circle cx="30" cy="43" r="1" fill="' + c.bark + '"/>';
  }
  function pod(c, v) {
    var fills = [c.leaf, c.ink, c.leaf2, c.leaf, c.leaf2, c.leaf];
    var fill = fills[v] || c.leaf;
    var long = v === 3 || v === 5;
    var s = leafy(c.leaf, c.leaf3, long ? 18 : 24, 16, -24, 0.36) +
      '<path d="M' + (long ? 22 : 28) + ' 16C16 30 22 48 34 52" stroke="' + c.stem + '" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M30 16C48 22 48 42 34 54C24 46 18 30 30 16Z" fill="' + c.leaf3 + '"/>' +
      '<path d="M31 18C46 24 45 40 35 51C26 44 21 30 31 18Z" fill="' + fill + '"/>';
    if (v === 4 || v === 5) s += '<circle cx="34" cy="30" r="1.5" fill="' + c.cream + '"/><circle cx="38" cy="38" r="1.5" fill="' + c.cream + '"/><circle cx="32" cy="40" r="1.3" fill="' + c.cream + '"/>';
    return s;
  }
  function cob(c) {
    var s = leafy(c.leaf, c.leaf3, 18, 28, -55, 0.62) + leafy(c.leaf2, c.leaf3, 46, 28, 55, 0.62);
    s += '<rect x="28" y="14" width="12" height="34" rx="6" fill="' + c.clay + '"/>';
    s += '<rect x="29" y="15" width="10" height="32" rx="5" fill="' + c.gold + '"/>';
    var r, col;
    for (r = 0; r < 5; r++) for (col = 0; col < 2; col++) {
      s += '<circle cx="' + (32 + col * 5) + '" cy="' + (21 + r * 5) + '" r="1.35" fill="' + c.goldDeep + '"/>';
    }
    return s;
  }
  function bulb(c) {
    return '<path d="M32 22V14" stroke="' + c.stem + '" stroke-width="2.2" stroke-linecap="round"/>' +
      leafy(c.leaf, c.leaf3, 32, 14, 0, 0.28) +
      '<ellipse cx="33" cy="40" rx="13" ry="14" fill="' + c.creamDeep + '"/>' +
      '<ellipse cx="31" cy="38" rx="12" ry="13" fill="' + c.cream + '"/>' +
      '<path d="M22 36C28 30 36 30 42 36" stroke="' + c.soilHi + '" stroke-width="1.3" fill="none"/>' +
      '<path d="M23 42C28 38 36 38 41 42" stroke="' + c.creamDeep + '" stroke-width="1.2" fill="none"/>';
  }
  function block(c) {
    return '<path d="M32 12V20" stroke="' + c.stem + '" stroke-width="2.4" stroke-linecap="round"/>' +
      leafy(c.leaf, c.leaf3, 32, 14, 12, 0.3) +
      '<rect x="22" y="24" width="22" height="24" rx="6" fill="' + c.leaf3 + '"/>' +
      '<rect x="20" y="22" width="22" height="24" rx="6" fill="' + c.leaf2 + '"/>' +
      '<path d="M26 26h6v8h-6z" fill="' + c.gold + '"/>';
  }
  function column(c, hairy) {
    var s = '<path d="M24 50C22 36 22 24 26 16H38C42 24 42 36 40 50Z" fill="' + c.leaf3 + '"/>' +
      '<path d="M26 48C24 36 24 24 27 18H37C40 24 40 36 38 48Z" fill="' + c.leaf + '"/>' +
      '<path d="M30 46V22" stroke="' + c.leaf2 + '" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<rect x="14" y="28" width="12" height="7" rx="3" fill="' + c.leaf2 + '"/>' +
      '<rect x="38" y="24" width="12" height="7" rx="3" fill="' + c.leaf2 + '"/>';
    if (hairy) s += '<path d="M28 16C26 8 30 6 32 12" stroke="' + c.cream + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    else s += '<circle cx="32" cy="14" r="3" fill="' + c.gold + '"/>';
    return s;
  }
  function barrel(c, v) {
    var top = v === 1 ? c.gold : (v === 4 ? c.goldDeep : c.leaf2);
    return '<ellipse cx="33" cy="40" rx="16" ry="14" fill="' + c.leaf3 + '"/>' +
      '<ellipse cx="31" cy="38" rx="15" ry="13" fill="' + c.leaf + '"/>' +
      '<path d="M22 38H42M24 32H40M24 44H40" stroke="' + c.leaf3 + '" stroke-width="1.3" fill="none"/>' +
      '<ellipse cx="31" cy="28" rx="8" ry="4" fill="' + top + '"/>' +
      (v === 1 ? '<circle cx="31" cy="27" r="2.4" fill="' + c.goldDeep + '"/>' : "");
  }
  function pads(c, flower) {
    var s = '<ellipse cx="24" cy="40" rx="12" ry="16" transform="rotate(-18 24 40)" fill="' + c.leaf3 + '"/>' +
      '<ellipse cx="22" cy="38" rx="11" ry="15" transform="rotate(-18 22 38)" fill="' + c.leaf + '"/>' +
      '<ellipse cx="40" cy="36" rx="11" ry="15" transform="rotate(16 40 36)" fill="' + c.leaf2 + '"/>';
    if (flower) s += '<circle cx="40" cy="22" r="4" fill="' + c.gold + '"/><circle cx="40" cy="22" r="1.8" fill="' + c.goldDeep + '"/>';
    return s;
  }
  function ears(c) {
    return '<rect x="18" y="16" width="8" height="30" rx="4" fill="' + c.leaf + '"/>' +
      '<rect x="36" y="20" width="8" height="26" rx="4" fill="' + c.leaf2 + '"/>' +
      '<rect x="27" y="30" width="10" height="18" rx="4" fill="' + c.leaf3 + '"/>' +
      '<circle cx="22" cy="14" r="2" fill="' + c.gold + '"/><circle cx="40" cy="18" r="2" fill="' + c.goldDeep + '"/>';
  }
  function trailing(c, v) {
    var s = '<path d="M18 16C24 28 28 36 22 50" stroke="' + c.stem + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    var i, y;
    for (i = 0; i < 4; i++) {
      y = 22 + i * 7;
      if (v === 1) s += '<circle cx="' + (24 + (i % 2) * 6) + '" cy="' + y + '" r="3.2" fill="' + (i % 2 ? c.leaf2 : c.leaf) + '"/>';
      else if (v === 2) s += '<path d="M' + (20 + i) + " " + y + 'c6 2 10 2 8 6" stroke="' + c.leaf2 + '" stroke-width="1.6" fill="none"/>';
      else s += leafy(c.leaf2, c.leaf3, 28, y, 40, 0.28);
    }
    return s;
  }
  function spike(c, v) {
    var s = "", i, n = v === 2 ? 5 : 7;
    for (i = 0; i < n; i++) {
      s += point(i % 2 ? c.leaf2 : c.leaf, c.leaf3, 32, 40, -70 + i * (140 / (n - 1)), v === 2 ? 0.7 : 0.55);
    }
    if (v === 4) s += '<path d="M32 40V52" stroke="' + c.bark + '" stroke-width="4" stroke-linecap="round"/>' + '<circle cx="32" cy="54" r="6" fill="' + c.barkHi + '"/>';
    if (v === 0) s += '<circle cx="32" cy="34" r="2.4" fill="' + c.gold + '"/>';
    return s;
  }
  function pebble(c) {
    return '<ellipse cx="24" cy="40" rx="8" ry="6" fill="' + c.soil + '"/>' +
      '<ellipse cx="38" cy="36" rx="9" ry="7" fill="' + c.soilHi + '"/>' +
      '<ellipse cx="30" cy="30" rx="7" ry="5" fill="' + c.leaf2 + '"/>' +
      '<path d="M22 38h6M34 34h7" stroke="' + c.bark + '" stroke-width="1" fill="none"/>';
  }
  function bloom(c, v) {
    var cx = 32, cy = 34;
    if (v === 2) {
      return '<path d="M32 50V36" stroke="' + c.stem + '" stroke-width="2.4" stroke-linecap="round"/>' +
        leafy(c.leaf, c.leaf3, 24, 44, -40, 0.32) +
        '<path d="M32 36C18 34 18 16 32 12C46 16 46 34 32 36Z" fill="' + c.clay + '"/>' +
        '<path d="M32 34C22 32 22 18 32 16C42 18 42 32 32 34Z" fill="' + c.gold + '"/>';
    }
    if (v === 5) {
      return '<path d="M32 50V16" stroke="' + c.stem + '" stroke-width="2" stroke-linecap="round"/>' +
        [22, 28, 34, 40].map(function (y, i) {
          return '<ellipse cx="' + (i % 2 ? 38 : 26) + '" cy="' + y + '" rx="4" ry="2.6" fill="' + (i % 2 ? c.gold : c.goldDeep) + '"/>';
        }).join("") + '<ellipse cx="32" cy="16" rx="2.4" ry="3" fill="' + c.gold + '"/>';
    }
    if (v === 7) {
      return '<path d="M32 50V34" stroke="' + c.stem + '" stroke-width="2.2" stroke-linecap="round"/>' +
        petals(3, 12, 5, 10, c.cream, 0, cx, cy) +
        '<ellipse cx="32" cy="40" rx="5" ry="7" fill="' + c.gold + '"/>' +
        '<ellipse cx="32" cy="38" rx="2" ry="3" fill="' + c.goldDeep + '"/>';
    }
    if (v === 10) {
      return '<path d="M32 54V28" stroke="' + c.stem + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M32 30C20 28 16 16 32 12C48 16 44 28 32 30Z" fill="' + c.clay + '"/>' +
        '<circle cx="32" cy="20" r="3" fill="' + c.goldDeep + '"/>';
    }
    var n = [10, 6, 8, 5, 8, 8, 8, 5, 6, 6, 8, 8, 6, 5, 5][v] || 6;
    var fill = [c.gold, c.clay, c.cream, c.clay, c.goldDeep, c.gold, c.cream, c.gold, c.cream, c.clay, c.gold, c.cream, c.cream, c.gold][v] || c.gold;
    var alt = [c.goldDeep, c.gold, c.creamDeep, c.gold, c.clay, c.goldDeep, c.gold, c.creamDeep, c.gold, c.goldDeep, c.clay, c.gold, c.creamDeep, c.goldDeep][v] || c.goldDeep;
    var s = '<path d="M32 52V' + (cy + 6) + '" stroke="' + c.stem + '" stroke-width="2.3" fill="none" stroke-linecap="round"/>' +
      leafy(c.leaf, c.leaf3, 22, 46, -36, 0.3);
    s += petals(n, 12, 3.4, 8, c.leaf3, 10, cx, cy + 1);
    s += petals(n, 11, 3.1, 7.2, fill, 0, cx, cy);
    if (v === 1 || v === 6) s += petals(n, 7, 2.4, 5, alt, 18, cx, cy);
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="4.2" fill="' + (v === 3 || v === 0 ? c.ink : c.goldDeep) + '"/>';
    if (v === 0) s += '<circle cx="' + cx + '" cy="' + cy + '" r="2" fill="' + c.gold + '"/>';
    return s;
  }
  function fruit(c, v) {
    var shapes = [
      [14, 12, "leaf2", "leaf3"], [12, 15, "gold", "clay"], [10, 16, "clay", "ink"], [8, 16, "gold", "clay"],
      [11, 16, "goldDeep", "clay"], [14, 12, "leaf", "leaf3"], [11, 11, "clay", "ink"], [12, 12, "leaf3", "ink"],
      [9, 10, "soilHi", "bark"], [11, 14, "leaf2", "leaf3"], [13, 14, "leaf", "leaf3"], [11, 12, "leaf2", "leaf3"],
      [12, 8, "gold", "clay"], [12, 12, "gold", "clay"], [12, 12, "clay", "ink"], [8, 10, "leaf2", "leaf3"],
      [11, 12, "clay", "goldDeep"], [12, 12, "barkHi", "bark"], [14, 13, "gold", "clay"], [11, 12, "leaf2", "leaf3"],
      [11, 14, "goldDeep", "clay"], [12, 12, "clay", "goldDeep"], [8, 8, "clay", "ink"], [11, 14, "leaf", "leaf3"],
      [10, 12, "gold", "goldDeep"], [12, 12, "clay", "ink"]
    ];
    var sh = shapes[v] || shapes[0];
    var fill = c[sh[2]], shade = c[sh[3]];
    var side = v % 2 ? -1 : 1;
    var s = '<path d="M32 12C32 18 32 22 32 ' + (34 - sh[1]) + '" stroke="' + c.stem + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    s += leafy(c.leaf, c.leaf3, 32 + side * 8, 16, side * 32, 0.36);
    if (v === 3) {
      s += '<path d="M22 22C18 30 20 46 28 50C32 40 34 28 30 20Z" fill="' + shade + '"/>';
      s += '<path d="M24 22C20 30 22 44 28 48C31 40 32 28 30 22Z" fill="' + fill + '"/>';
      s += '<path d="M30 24C34 32 34 42 32 48C36 40 38 30 36 22Z" fill="' + c.goldDeep + '"/>';
      return s;
    }
    if (v === 12) {
      return s + '<path d="M32 24L44 34L38 48L26 48L20 34Z" fill="' + shade + '"/>' +
        '<path d="M32 26L42 34L37 46L27 46L22 34Z" fill="' + fill + '"/>';
    }
    s += '<ellipse cx="34" cy="40" rx="' + sh[0] + '" ry="' + sh[1] + '" fill="' + shade + '"/>';
    s += '<ellipse cx="32" cy="38" rx="' + sh[0] + '" ry="' + sh[1] + '" fill="' + fill + '"/>';
    s += '<ellipse cx="' + (32 - sh[0] * 0.35) + '" cy="' + (38 - sh[1] * 0.32) + '" rx="' + (sh[0] * 0.28) + '" ry="' + (sh[1] * 0.22) + '" fill="' + c.cream + '"/>';
    if (v === 0) s += '<path d="M24 30l4 4M36 28l3 5M28 44l4-3" stroke="' + c.leaf3 + '" stroke-width="1.4" stroke-linecap="round"/>';
    if (v === 5) s += '<path d="M24 36H42" stroke="' + c.leaf3 + '" stroke-width="1.5"/>';
    if (v === 4) s += '<path d="M32 24l2 6 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="' + c.leaf3 + '"/>';
    return s;
  }
  function tree(c, v) {
    var s = '<path d="M29 54C30 42 29 34 28 28H36C35 34 36 42 37 54Z" fill="' + c.bark + '"/>' +
      '<path d="M32 54C32 42 32 34 32 30H35C34 36 35 44 35 54Z" fill="' + c.barkHi + '"/>';
    var wide = v === 3 || v === 4 || v === 10;
    s += leafy(c.leaf3, c.leaf3, 32, 30, 0, wide ? 0.85 : 0.7);
    s += leafy(c.leaf, c.leaf3, wide ? 16 : 20, 32, -28, wide ? 0.62 : 0.5);
    s += leafy(c.leaf2, c.leaf3, wide ? 48 : 44, 32, 26, wide ? 0.62 : 0.5);
    s += leafy(c.leaf2, c.leaf3, 32, 18, 0, v === 5 ? 0.4 : 0.5);
    if (v === 5) s += '<path d="M32 28V16" stroke="' + c.bark + '" stroke-width="3" stroke-linecap="round"/>';
    if (v === 4) s += '<path d="M26 48C22 40 24 34 28 32" stroke="' + c.bark + '" stroke-width="3" fill="none"/>' + '<ellipse cx="24" cy="46" rx="8" ry="6" fill="' + c.barkHi + '"/>';
    if (v === 9 || v === 2) s += '<circle cx="24" cy="24" r="2.2" fill="' + c.gold + '"/><circle cx="42" cy="22" r="2" fill="' + c.goldDeep + '"/><circle cx="34" cy="16" r="1.8" fill="' + c.gold + '"/>';
    if (v === 6) s += leafy(c.gold, c.goldDeep, 18, 26, -20, 0.28);
    if (v === 12) s += '<ellipse cx="40" cy="36" rx="3" ry="4" fill="' + c.clay + '"/>';
    if (v === 10) s += '<path d="M18 50C22 44 26 46 24 50" stroke="' + c.stem + '" stroke-width="1.5" fill="none"/>';
    return s;
  }
  function pitcher(c, v) {
    return leafy(c.leaf, c.leaf3, 18, 22, -30, 0.34) +
      '<path d="M26 48C16 42 16 28 26 24H42C50 30 48 44 38 48Z" fill="' + c.leaf3 + '"/>' +
      '<path d="M27 46C18 40 18 30 27 26H40C47 31 45 42 37 46Z" fill="' + (v === 2 ? c.goldDeep : c.leaf) + '"/>' +
      '<ellipse cx="34" cy="26" rx="9" ry="3.2" fill="' + c.leaf2 + '"/>' +
      '<path d="M42 26C50 18 52 12 46 10" stroke="' + c.stem + '" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      (v === 1 ? '<path d="M34 26V16" stroke="' + c.stem + '" stroke-width="2" stroke-linecap="round"/>' : "");
  }
  function trap(c, v) {
    if (v === 1) {
      var s = '<path d="M32 50V28" stroke="' + c.stem + '" stroke-width="2" stroke-linecap="round"/>', i;
      for (i = 0; i < 5; i++) s += '<circle cx="' + (22 + i * 5) + '" cy="' + (18 + (i % 2) * 8) + '" r="3" fill="' + c.gold + '"/>';
      return s + '<circle cx="32" cy="16" r="2" fill="' + c.goldDeep + '"/>';
    }
    if (v === 2) return '<circle cx="32" cy="36" r="10" fill="' + c.leaf + '"/><circle cx="32" cy="36" r="4" fill="' + c.leaf3 + '"/>' + leafy(c.leaf2, c.leaf3, 32, 22, 0, 0.3);
    return '<path d="M32 50V36" stroke="' + c.stem + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M32 34C20 30 16 18 28 16C30 24 32 28 32 34Z" fill="' + c.leaf + '"/>' +
      '<path d="M32 34C44 30 48 18 36 16C34 24 32 28 32 34Z" fill="' + c.leaf2 + '"/>' +
      '<path d="M22 22h4M26 18h4M38 18h4M40 22h4" stroke="' + c.leaf3 + '" stroke-width="1.3" stroke-linecap="round"/>';
  }
  function fern(c, v) {
    var s = '<path d="M32 52C32 36 30 24 32 12" stroke="' + c.stem + '" stroke-width="2" fill="none" stroke-linecap="round"/>', i, y;
    for (i = 0; i < 4; i++) {
      y = 20 + i * 7;
      s += leafy(c.leaf2, c.leaf3, 32, y, -60, 0.36 - i * 0.04);
      s += leafy(c.leaf, c.leaf3, 32, y + 3, 58, 0.36 - i * 0.04);
    }
    if (v === 3) s += leafy(c.leaf, c.leaf3, 18, 30, -20, 0.7) + leafy(c.leaf2, c.leaf3, 46, 28, 16, 0.66);
    return s;
  }
  function lilypad(c, v) {
    var s = '<ellipse cx="33" cy="40" rx="18" ry="12" fill="' + c.leaf3 + '"/>' +
      '<ellipse cx="31" cy="38" rx="17" ry="11" fill="' + c.leaf + '"/>' +
      '<path d="M31 38L46 30" stroke="' + c.leaf2 + '" stroke-width="1.4" fill="none"/>';
    if (v === 2 || v === 3) return '<circle cx="24" cy="36" r="6" fill="' + c.leaf + '"/><circle cx="36" cy="32" r="5" fill="' + c.leaf2 + '"/><circle cx="34" cy="44" r="4" fill="' + c.leaf + '"/>';
    if (v !== 0) s += petals(6, 6, 2.2, 4, v === 4 ? c.cream : c.gold, 0, 30, 30) + '<circle cx="30" cy="30" r="2" fill="' + c.goldDeep + '"/>';
    return s;
  }
  function bamboo(c, joint) {
    if (joint) return '<path d="M32 52V12" stroke="' + c.stem + '" stroke-width="3" stroke-linecap="round"/>' + [20, 28, 36, 44].map(function (y) { return '<path d="M26 ' + y + 'h12" stroke="' + c.leaf3 + '" stroke-width="1.5"/>'; }).join("") + leafy(c.leaf, c.leaf3, 32, 14, 20, 0.28);
    return '<path d="M24 52V14" stroke="' + c.stem + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M24 52V14" stroke="' + c.leaf2 + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M34 52V20" stroke="' + c.leaf + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M20 24h10M20 34h10M20 44h10M30 28h8M30 40h8" stroke="' + c.leaf3 + '" stroke-width="1.4"/>' +
      leafy(c.leaf, c.leaf3, 18, 16, -30, 0.32) + leafy(c.leaf2, c.leaf3, 40, 18, 24, 0.3);
  }
  function vine(c, v) {
    var s = '<path d="M16 40C24 28 28 24 40 18" stroke="' + c.stem + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    s += leafy(c.leaf, c.leaf3, 22, 36, -20, 0.4);
    s += leafy(c.leaf2, c.leaf3, 34, 28, 16, 0.42);
    s += leafy(c.leaf, c.leaf3, 44, 20, 30, v === 2 ? 0.5 : 0.38);
    if (v === 2) s += '<path d="M40 24h8M44 20v8" stroke="' + c.leaf3 + '" stroke-width="1.2"/>';
    return s;
  }
  function burst(c) {
    var s = '<path d="M32 50V28" stroke="' + c.stem + '" stroke-width="2.4" stroke-linecap="round"/>', i;
    for (i = 0; i < 8; i++) s += '<path d="M32 28C' + (32 + Math.sin(i) * 10) + ' 16 32 14 32 28" stroke="' + (i % 2 ? c.leaf2 : c.leaf) + '" stroke-width="2" fill="none" transform="rotate(' + (i * 45) + ' 32 28)"/>';
    return s + '<circle cx="32" cy="28" r="3" fill="' + c.goldDeep + '"/>';
  }
  function draw(kind, v, c) {
    if (kind === "stalk") return stalks(c, v === 4 ? 4 : (v === 3 ? 3 : 3), v === 0 || v === 3 || v === 4);
    if (kind === "rosette") return rosette(c, v);
    if (kind === "ball") return ball(c, v === 1);
    if (kind === "floret") return floret(c, v === 1);
    if (kind === "root") return root(c, v);
    if (kind === "tuber") return tuber(c, v);
    if (kind === "pod") return pod(c, v);
    if (kind === "cob") return cob(c);
    if (kind === "bulb") return bulb(c);
    if (kind === "block") return block(c);
    if (kind === "column") return column(c, v === 1);
    if (kind === "barrel") return barrel(c, v);
    if (kind === "pad") return pads(c, v === 1);
    if (kind === "ears") return ears(c);
    if (kind === "trailing") return trailing(c, v);
    if (kind === "spike") return spike(c, v);
    if (kind === "pebble") return pebble(c);
    if (kind === "flower") return bloom(c, v);
    if (kind === "fruit") return fruit(c, v);
    if (kind === "tree") return tree(c, v);
    if (kind === "pitcher") return pitcher(c, v);
    if (kind === "trap") return trap(c, v);
    if (kind === "fern") return fern(c, v);
    if (kind === "lilypad") return lilypad(c, v);
    if (kind === "bamboo") return bamboo(c, v === 1);
    if (kind === "vine") return vine(c, v);
    if (kind === "burst") return burst(c);
    return stalks(c, 3, false);
  }
  function resolve(key, grade) {
    if (key === "cherry") return grade === "P6" ? ["tree", 9] : ["fruit", 22];
    return SPEC[key] || ["stalk", 0];
  }
  function svg(key, muted, grade) {
    var spec = resolve(key, grade);
    var c = muted ? LOCK : LIVE;
    return '<svg viewBox="0 0 64 64" aria-hidden="true">' + draw(spec[0], spec[1], c) + "</svg>";
  }
  function drift(key) {
    var n = 0, i;
    for (i = 0; i < key.length; i++) n = (n + key.charCodeAt(i) * (i + 1)) % 8;
    return n;
  }
  function lock() {
    return '<span class="pl-lock" aria-hidden="true"><svg viewBox="0 0 16 16"><rect x="3.2" y="7" width="9.6" height="6.2" rx="1.6" fill="#E08E0B"/><path d="M5.2 7V5.4a2.8 2.8 0 0 1 5.6 0V7" stroke="#5C3A1E" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg></span>';
  }
  function badge(key, opts) {
    opts = opts || {};
    var cls = "pl-badge" + (opts.plot ? " on-plot" : "") + (opts.card ? " on-card" : "") + (opts.muted ? " is-locked" : "") + (opts.fresh ? " pl-new" : "");
    return '<span class="' + cls + '" style="--pl-i:' + drift(key || "") + '">' +
      (opts.fresh ? '<span class="pl-spark" aria-hidden="true"></span>' : "") +
      '<span class="pl-bob">' + svg(key, !!opts.muted, opts.grade) + "</span>" +
      (opts.muted ? lock() : "") + "</span>";
  }
  function mini(key, grade) {
    return '<span class="pl-mini">' + svg(key, false, grade) + "</span>";
  }
  window.PlantIcons = { svg: svg, badge: badge, mini: mini, spec: SPEC, resolve: resolve };
})();
