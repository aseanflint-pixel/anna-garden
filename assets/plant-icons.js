/* Flat plant icons in the same family as assets/garden-art.js.
   One silhouette per plant. Colours are the real hue, softened. */
(function () {
  "use strict";
  var C = {
    g: "#2F6B3A", gD: "#174628", gL: "#5C9A62", gM: "#3E7A45",
    cream: "#F7F1E2", creamD: "#E4D0A4",
    gold: "#F2A516", goldD: "#C98412",
    orange: "#E07A22", orangeD: "#B85A12",
    red: "#D24B45", redD: "#A3332E",
    pink: "#E57B8A", pinkD: "#C45268",
    yellow: "#F2C14E", yellowD: "#D9A322",
    purple: "#8A5084", purpleD: "#5C3458",
    brown: "#8A5A32", brownD: "#5C3A1E",
    tan: "#C4A574", ink: "#3E2A16"
  };
  var SPEC = {
    bokchoy: "bok", kailan: "kailan", choysum: "choysum", spinach: "spinach",
    kangkong: "kangkong", lettuce: "lettuce", cabbage: "cabbage", napa: "napa",
    broccoli: "broccoli", cauliflower: "cauli", carrot: "carrot", daikon: "daikon",
    potato: "potato", sweetpotato: "sweetpotato", cucumber: "cucumber", pumpkin: "pumpkin",
    eggplant: "eggplant", okra: "okra", longbean: "longbean", corn: "corn",
    onion: "onion", bittergourd: "gourd", bellpepper: "pepper", pea: "pea",
    celery: "celery", taro: "taro",
    aloe: "aloe", jade: "jade", echeveria: "echeveria", haworthia: "haworthia",
    lithops: "lithops", sempervivum: "hens", ghostplant: "ghost", panda: "panda",
    kalanchoe: "kalanchoe", burrostail: "tail", pearls: "pearls", snakeplant: "snake",
    agave: "agave", aeonium: "aeonium", elephantbush: "jade", bearspaw: "panda",
    ponytail: "ponytail", christmascactus: "christmas", mooncactus: "moon", bunnyears: "bunny",
    pricklypear: "pear", saguaro: "saguaro", goldenbarrel: "barrel", ferocactus: "barrel2",
    mammillaria: "pincushion", starcactus: "star", oldman: "oldman", epiphyllum: "nightbloom",
    nepenthes: "pitcher", flytrap: "flytrap", sundew: "sundew", butterwort: "butterwort",
    trumpetpitcher: "trumpet", cobralily: "cobra", bladderwort: "bladder", waterwheel: "wheel",
    mimosa: "mimosa", dancingplant: "dance", giantwaterlily: "giantpad", waterhyacinth: "hyacinth",
    duckweed: "duckweed", waterlettuce: "lettuce", azolla: "azolla", papyrus: "papyrus",
    birdsnest: "birdnest", staghorn: "stag", treefern: "treefern", horsetail: "horsetail",
    sphagnum: "moss", spanishmoss: "spanish", airplant: "air", resurrection: "resurrect",
    welwitschia: "welwitschia", rafflesia: "rafflesia", titanarum: "titan", bamboo: "bamboo",
    monstera: "monstera", pothos: "pothos",
    sunflower: "sun", orchid: "orchid", rose: "rose", hibiscus: "hibiscus",
    lotus: "lotus", bougainvillea: "bougain", tulip: "tulip", daisy: "daisy",
    lavender: "lavender", marigold: "marigold", jasmine: "jasmine", chrysanthemum: "mum",
    lily: "lily", morningglory: "morning", ixora: "ixora",
    durian: "durian", mango: "mango", papaya: "papaya", banana: "banana",
    pineapple: "pineapple", watermelon: "melon", rambutan: "rambutan", mangosteen: "mangosteen",
    longan: "longan", lychee: "lychee", dragonfruit: "dragon", jackfruit: "jackfruit",
    guava: "guava", starfruit: "starfruit", orange: "orange", apple: "apple",
    grape: "grape", strawberry: "strawberry", coconut: "coconut", pomelo: "pomelo",
    kiwi: "kiwi", pear: "pearfruit", peach: "peach", cherry: "cherries",
    blueberry: "blueberry", avocado: "avocado", passionfruit: "passion", lemon: "lemon",
    calamansi: "calamansi", chiku: "chiku", soursop: "soursop", pomegranate: "pomegranate",
    raintree: "umbrella", tembusu: "roundtree", angsana: "flame", banyan: "banyan",
    baobab: "baobab", redwood: "conifer", ginkgo: "ginkgo", sugarmaple: "maple",
    oak: "oak", flametree: "flame", camphor: "roundtree",
    mangrove: "mangrove", olive: "olive", cacao: "cacao", rubber: "rubber",
    dragonblood: "dragonblood", bristlecone: "conifer", eucalyptus: "eucalypt"
  };

  function el(fill, x, y, rot, sc) {
    return '<ellipse cx="0" cy="-8" rx="8" ry="11" fill="' + fill + '" transform="translate(' + x + " " + y + ") rotate(" + rot + ") scale(" + sc + ')"/>';
  }
  function spoon(x, stalk, leaf, leafD) {
    return '<path d="M' + (x - 4.2) + " 52C" + (x - 5) + " 36 " + (x - 4) + " 28 " + (x - 2) + " 22H" + (x + 3) + "C" + (x + 5) + " 28 " + (x + 6) + " 38 " + (x + 4.2) + ' 52Z" fill="#C9B48A"/>' +
      '<path d="M' + (x - 3.2) + " 51C" + (x - 4) + " 37 " + (x - 3) + " 29 " + (x - 1) + " 23H" + (x + 2) + "C" + (x + 4) + " 29 " + (x + 5) + " 39 " + (x + 3.2) + ' 51Z" fill="' + stalk + '"/>' +
      '<path d="M' + x + " 24C" + (x - 11) + " 20 " + (x - 12) + " 8 " + x + " 6C" + (x + 12) + " 8 " + (x + 11) + " 20 " + x + ' 24Z" fill="' + leafD + '"/>' +
      '<path d="M' + x + " 22C" + (x - 7) + " 18 " + (x - 7) + " 11 " + x + " 9C" + (x + 7) + " 11 " + (x + 7) + " 18 " + x + ' 22Z" fill="' + leaf + '"/>';
  }
  function shadow() {
    return '<ellipse cx="32" cy="57" rx="18" ry="3.1" fill="#C4A574" opacity="0.38"/>';
  }
  function hi(x, y, rx, ry) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#FFF8EA" opacity="0.55"/>';
  }
  function stem(d) {
    return '<path d="' + d + '" stroke="' + C.gD + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  }
  function petals(n, len, rx, ry, fill, turn, cx, cy) {
    var s = "", i;
    for (i = 0; i < n; i++) {
      s += '<ellipse cx="0" cy="' + (-len) + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" transform="translate(' + cx + " " + cy + ") rotate(" + ((i * 360 / n) + turn) + ')"/>';
    }
    return s;
  }

  var PAINT = {
    bok: function () { return spoon(18, C.cream, C.g, C.gD) + spoon(32, C.cream, C.gM, C.gD) + spoon(46, C.cream, C.g, C.gD); },
    kailan: function () { return spoon(22, C.gL, C.gD, "#0E3A1C") + spoon(40, C.g, C.gD, "#0E3A1C"); },
    choysum: function () {
      return spoon(20, C.cream, C.g, C.gD) + spoon(34, C.cream, C.gM, C.gD) +
        '<circle cx="44" cy="16" r="3.2" fill="' + C.gold + '"/><circle cx="44" cy="16" r="1.4" fill="' + C.goldD + '"/>';
    },
    spinach: function () {
      return el(C.gD, 32, 40, 0, 1.5) + el(C.g, 24, 36, -20, 1.15) + el(C.gM, 40, 36, 18, 1.15) + el(C.gL, 32, 30, 0, 0.8);
    },
    kangkong: function () {
      return stem("M14 46C24 36 30 28 46 16") + el(C.g, 22, 40, -30, 0.9) + el(C.gM, 34, 30, 10, 0.85) + el(C.gD, 46, 20, 24, 0.7);
    },
    lettuce: function () {
      return '<path d="M32 46C14 42 10 24 22 16C24 28 30 34 32 46Z" fill="' + C.gD + '"/>' +
        '<path d="M32 46C50 42 54 24 42 16C40 28 34 34 32 46Z" fill="' + C.g + '"/>' +
        '<path d="M32 44C20 36 22 20 32 16C42 20 44 36 32 44Z" fill="' + C.gL + '"/>' + hi(28, 26, 4, 3);
    },
    cabbage: function () {
      return '<circle cx="34" cy="38" r="18" fill="' + C.gD + '"/>' +
        '<circle cx="30" cy="36" r="15" fill="' + C.g + '"/>' +
        '<path d="M18 36C24 22 40 20 46 34C38 28 24 28 18 36Z" fill="' + C.gL + '"/>' +
        '<path d="M20 42C28 32 42 34 46 46C36 38 26 40 20 42Z" fill="' + C.gM + '"/>' +
        '<circle cx="30" cy="34" r="5" fill="' + C.gL + '"/>' + stem("M32 12V22");
    },
    napa: function () {
      return '<path d="M18 50C16 32 20 16 32 12C44 16 48 32 46 50Z" fill="' + C.gD + '"/>' +
        '<path d="M22 48C20 32 24 18 32 16C40 18 44 32 42 48Z" fill="' + C.cream + '"/>' +
        '<path d="M26 46C26 30 28 20 32 18C36 20 38 30 38 46Z" fill="' + C.gL + '"/>' +
        '<path d="M32 18V46" stroke="' + C.creamD + '" stroke-width="1.4" fill="none"/>';
    },
    broccoli: function () {
      return stem("M32 54V34") +
        '<circle cx="24" cy="28" r="7" fill="' + C.gD + '"/><circle cx="32" cy="20" r="8" fill="' + C.g + '"/>' +
        '<circle cx="42" cy="28" r="7" fill="' + C.gM + '"/><circle cx="32" cy="30" r="6" fill="' + C.gL + '"/>';
    },
    cauli: function () {
      return stem("M32 54V36") +
        '<circle cx="24" cy="30" r="7" fill="' + C.creamD + '"/><circle cx="34" cy="22" r="8" fill="' + C.cream + '"/>' +
        '<circle cx="44" cy="32" r="6" fill="' + C.creamD + '"/><circle cx="32" cy="32" r="5" fill="#FFF8EA"/>';
    },
    carrot: function () {
      return el(C.g, 24, 16, -28, 0.55) + el(C.gM, 40, 16, 26, 0.5) +
        '<path d="M32 18C46 30 42 48 32 56C22 48 18 30 32 18Z" fill="' + C.orangeD + '"/>' +
        '<path d="M31 20C43 30 39 46 31 53C24 46 21 30 31 20Z" fill="' + C.orange + '"/>' +
        hi(28, 30, 2.2, 6);
    },
    daikon: function () {
      return el(C.g, 24, 14, -24, 0.5) + el(C.gL, 40, 14, 22, 0.48) +
        '<path d="M26 20H38C42 34 40 50 32 56C24 50 22 34 26 20Z" fill="' + C.creamD + '"/>' +
        '<path d="M28 22H36C39 34 38 48 32 53C27 48 26 34 28 22Z" fill="' + C.cream + '"/>';
    },
    potato: function () {
      return '<ellipse cx="34" cy="38" rx="16" ry="11" fill="' + C.brownD + '"/>' +
        '<ellipse cx="32" cy="36" rx="15" ry="10" fill="' + C.tan + '"/>' + hi(26, 32, 4, 2.4) +
        '<circle cx="38" cy="40" r="1.3" fill="' + C.brownD + '"/><circle cx="30" cy="42" r="1.1" fill="' + C.brownD + '"/>';
    },
    sweetpotato: function () {
      return el(C.g, 44, 18, 20, 0.45) +
        '<path d="M16 36C20 26 36 24 48 32C50 42 40 50 26 48C16 46 12 42 16 36Z" fill="' + C.orangeD + '"/>' +
        '<path d="M18 36C22 28 36 27 46 33C47 40 38 47 27 45C18 43 15 40 18 36Z" fill="' + C.orange + '"/>' + hi(24, 34, 4, 2);
    },
    cucumber: function () {
      return el(C.g, 18, 18, -20, 0.4) +
        '<path d="M22 16C40 14 52 28 46 46C38 52 24 46 20 32C18 24 18 18 22 16Z" fill="' + C.gD + '"/>' +
        '<path d="M24 18C40 17 48 28 44 44C37 48 26 44 23 32C21 25 21 20 24 18Z" fill="' + C.gL + '"/>' + hi(30, 26, 3, 5);
    },
    pumpkin: function () {
      return stem("M32 12V20") +
        '<ellipse cx="32" cy="38" rx="18" ry="14" fill="' + C.orangeD + '"/>' +
        '<ellipse cx="32" cy="36" rx="17" ry="13" fill="' + C.orange + '"/>' +
        '<path d="M32 24V50M24 28C26 40 26 46 24 50M40 28C38 40 38 46 40 50" stroke="' + C.orangeD + '" stroke-width="1.6" fill="none"/>' +
        hi(24, 32, 3, 2);
    },
    eggplant: function () {
      return el(C.g, 36, 14, 16, 0.4) + stem("M30 16C32 22 30 26 28 28") +
        '<path d="M22 30C18 40 22 54 34 52C48 50 50 36 42 28C34 22 26 24 22 30Z" fill="' + C.purpleD + '"/>' +
        '<path d="M24 31C21 40 24 50 34 49C45 47 46 36 40 29C34 24 27 26 24 31Z" fill="' + C.purple + '"/>' + hi(28, 34, 3, 4);
    },
    okra: function () {
      return el(C.g, 24, 14, -16, 0.35) +
        '<path d="M28 16C40 22 42 40 34 54C28 48 22 32 28 16Z" fill="' + C.gD + '"/>' +
        '<path d="M30 18C39 24 39 40 34 51C29 45 25 32 30 18Z" fill="' + C.g + '"/>' +
        '<path d="M32 22V48" stroke="' + C.gL + '" stroke-width="1.3" fill="none"/>';
    },
    longbean: function () {
      return stem("M18 14C22 28 20 40 28 54") +
        '<path d="M22 16C36 20 40 36 32 52C26 44 18 30 22 16Z" fill="' + C.gD + '"/>' +
        '<path d="M24 18C35 22 37 36 32 48C27 40 20 30 24 18Z" fill="' + C.gL + '"/>';
    },
    corn: function () {
      var s = el(C.g, 16, 30, -50, 0.85) + el(C.gM, 48, 30, 50, 0.85);
      s += '<rect x="26" y="12" width="14" height="38" rx="7" fill="' + C.goldD + '"/>';
      s += '<rect x="27.5" y="13" width="11" height="36" rx="5.5" fill="' + C.yellow + '"/>';
      var r, col;
      for (r = 0; r < 6; r++) for (col = 0; col < 2; col++) s += '<circle cx="' + (31 + col * 5) + '" cy="' + (18 + r * 5) + '" r="1.5" fill="' + C.goldD + '"/>';
      return s;
    },
    onion: function () {
      return stem("M32 10V18") +
        '<ellipse cx="33" cy="38" rx="14" ry="15" fill="' + C.creamD + '"/>' +
        '<ellipse cx="31" cy="36" rx="13" ry="14" fill="' + C.cream + '"/>' +
        '<path d="M20 34C28 28 38 28 44 36M21 42C28 36 38 36 43 42" stroke="' + C.tan + '" stroke-width="1.4" fill="none"/>' + hi(26, 30, 3, 2);
    },
    gourd: function () {
      return el(C.g, 22, 14, -16, 0.35) +
        '<path d="M24 18C40 16 50 30 44 46C36 54 22 48 20 34C18 24 18 20 24 18Z" fill="' + C.gD + '"/>' +
        '<path d="M26 20C40 19 46 30 42 44C35 50 25 45 23 34C21 26 22 22 26 20Z" fill="' + C.gL + '"/>' +
        '<circle cx="32" cy="30" r="1.6" fill="' + C.cream + '"/><circle cx="36" cy="38" r="1.5" fill="' + C.cream + '"/><circle cx="30" cy="40" r="1.3" fill="' + C.cream + '"/>';
    },
    pepper: function () {
      return stem("M32 8V16") + el(C.g, 38, 12, 20, 0.35) +
        '<path d="M18 24H46C48 36 44 50 32 52C20 50 16 36 18 24Z" fill="' + C.redD + '"/>' +
        '<path d="M20 24H44C45 35 42 48 32 49C22 48 19 35 20 24Z" fill="' + C.red + '"/>' + hi(26, 30, 4, 5);
    },
    pea: function () {
      return stem("M20 12C24 24 22 36 30 52") +
        '<path d="M24 16C40 20 42 36 32 50C24 42 18 28 24 16Z" fill="' + C.g + '"/>' +
        '<circle cx="30" cy="28" r="2.2" fill="' + C.gL + '"/><circle cx="33" cy="34" r="2.2" fill="' + C.gL + '"/><circle cx="31" cy="40" r="2" fill="' + C.gL + '"/>';
    },
    celery: function () {
      return spoon(16, C.gL, C.g, C.gD) + spoon(28, C.cream, C.gM, C.gD) + spoon(40, C.gL, C.g, C.gD) + spoon(50, C.cream, C.gL, C.gD);
    },
    taro: function () {
      return '<path d="M18 28C8 18 16 8 32 12C48 8 56 18 46 28C40 24 24 24 18 28Z" fill="' + C.gD + '"/>' +
        '<path d="M22 26C16 18 22 12 32 15C42 12 48 18 42 26C38 22 26 22 22 26Z" fill="' + C.g + '"/>' +
        '<path d="M32 16V26" stroke="' + C.gL + '" stroke-width="1.4"/>' +
        '<ellipse cx="32" cy="44" rx="12" ry="9" fill="' + C.brownD + '"/>' +
        '<ellipse cx="32" cy="42" rx="11" ry="8" fill="' + C.tan + '"/>';
    },
    aloe: function () {
      var s = "", i;
      for (i = 0; i < 6; i++) s += '<path d="M32 40C28 28 30 16 32 10C34 16 36 28 32 40Z" fill="' + (i % 2 ? C.g : C.gL) + '" transform="rotate(' + (-60 + i * 24) + ' 32 40)"/>';
      return s + '<circle cx="28" cy="30" r="1" fill="' + C.cream + '"/><circle cx="36" cy="26" r="1" fill="' + C.cream + '"/>';
    },
    jade: function () {
      return stem("M32 52C32 40 28 32 22 22") + stem("M32 44C36 34 42 28 46 20") +
        '<ellipse cx="20" cy="20" rx="7" ry="5" fill="' + C.g + '"/>' +
        '<ellipse cx="30" cy="28" rx="6" ry="4.5" fill="' + C.gM + '"/>' +
        '<ellipse cx="46" cy="18" rx="6" ry="4" fill="' + C.gL + '"/>' + hi(18, 18, 2, 1.2);
    },
    echeveria: function () {
      var s = "", i;
      for (i = 0; i < 10; i++) s += '<ellipse cx="32" cy="22" rx="6" ry="12" fill="' + (i % 2 ? "#7FA38A" : C.gM) + '" transform="rotate(' + (i * 36) + ' 32 36)"/>';
      return s + '<circle cx="32" cy="36" r="4" fill="' + C.gL + '"/>';
    },
    haworthia: function () {
      var s = "", i;
      for (i = 0; i < 8; i++) s += '<path d="M32 40L29 16H35Z" fill="' + C.g + '" transform="rotate(' + (i * 45) + ' 32 40)"/>' +
        '<path d="M32 36L31 20H33Z" fill="' + C.cream + '" transform="rotate(' + (i * 45) + ' 32 40)"/>';
      return s;
    },
    lithops: function () {
      return '<ellipse cx="24" cy="40" rx="10" ry="8" fill="' + C.tan + '"/>' +
        '<path d="M18 38H30" stroke="' + C.brownD + '" stroke-width="1.4"/>' +
        '<ellipse cx="40" cy="36" rx="9" ry="7" fill="' + C.brown + '"/>' +
        '<path d="M34 34H46" stroke="' + C.brownD + '" stroke-width="1.3"/>' + hi(22, 36, 2, 1);
    },
    hens: function () {
      var s = "", i;
      for (i = 0; i < 8; i++) s += '<path d="M32 38C28 24 30 14 32 12C34 14 36 24 32 38Z" fill="' + (i % 2 ? C.gL : C.g) + '" transform="rotate(' + (i * 45) + ' 32 38)"/>';
      return s + '<circle cx="44" cy="22" r="5" fill="' + C.gM + '"/>';
    },
    ghost: function () {
      return '<ellipse cx="32" cy="36" rx="16" ry="12" fill="#C9D5C4"/>' +
        '<ellipse cx="32" cy="34" rx="14" ry="10" fill="#E4EDE4"/>' + hi(26, 30, 4, 2);
    },
    panda: function () {
      return stem("M32 50V28") +
        '<ellipse cx="22" cy="24" rx="8" ry="6" fill="' + C.g + '"/>' +
        '<ellipse cx="42" cy="24" rx="8" ry="6" fill="' + C.gM + '"/>' +
        '<ellipse cx="20" cy="22" rx="3" ry="2" fill="' + C.brown + '"/><ellipse cx="44" cy="22" rx="3" ry="2" fill="' + C.brown + '"/>';
    },
    kalanchoe: function () {
      return stem("M32 54V30") + el(C.g, 24, 40, -30, 0.45) +
        '<circle cx="24" cy="22" r="4" fill="' + C.red + '"/><circle cx="32" cy="16" r="4" fill="' + C.gold + '"/>' +
        '<circle cx="40" cy="22" r="4" fill="' + C.orange + '"/>';
    },
    tail: function () {
      var s = stem("M40 10C34 22 30 34 26 52"), i;
      for (i = 0; i < 6; i++) s += '<ellipse cx="' + (36 - i) + '" cy="' + (16 + i * 6) + '" rx="4" ry="3" fill="' + (i % 2 ? C.gL : C.g) + '"/>';
      return s;
    },
    pearls: function () {
      var s = stem("M42 8C36 20 32 34 28 54"), i;
      for (i = 0; i < 6; i++) s += '<circle cx="' + (38 - i) + '" cy="' + (14 + i * 7) + '" r="3.3" fill="' + C.gL + '"/>';
      return s;
    },
    snake: function () {
      return '<path d="M18 50L24 12H30L26 50Z" fill="' + C.gD + '"/>' +
        '<path d="M20 48L25 14H28L24 48Z" fill="' + C.g + '"/>' +
        '<path d="M28 50L34 8H40L36 50Z" fill="' + C.g + '"/>' +
        '<path d="M30 48L35 12H38L34 48Z" fill="' + C.gL + '"/>' +
        '<path d="M22 22H28M22 30H27M32 20H38M32 30H37" stroke="' + C.creamD + '" stroke-width="1.3"/>';
    },
    agave: function () {
      var s = "", i;
      for (i = 0; i < 8; i++) s += '<path d="M32 42L28 8H36Z" fill="' + (i % 2 ? "#6B8F62" : C.g) + '" transform="rotate(' + (-70 + i * 20) + ' 32 42)"/>';
      return s;
    },
    aeonium: function () {
      var s = "", i;
      for (i = 0; i < 12; i++) s += '<ellipse cx="32" cy="20" rx="4" ry="12" fill="' + (i % 2 ? C.gD : "#3E6B45") + '" transform="rotate(' + (i * 30) + ' 32 36)"/>';
      return s + '<circle cx="32" cy="36" r="3" fill="' + C.goldD + '"/>';
    },
    ponytail: function () {
      return '<ellipse cx="32" cy="46" rx="10" ry="8" fill="' + C.brown + '"/>' +
        '<path d="M32 44V28" stroke="' + C.brownD + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M32 28C20 30 12 18 18 12M32 28C44 30 52 18 46 12M32 26C24 16 28 8 36 10" stroke="' + C.g + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    },
    christmas: function () {
      return '<path d="M16 40C22 28 28 32 32 24C36 32 42 28 48 40" stroke="' + C.g + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<circle cx="18" cy="28" r="3" fill="' + C.pink + '"/><circle cx="46" cy="30" r="3" fill="' + C.red + '"/>';
    },
    moon: function () {
      return '<ellipse cx="32" cy="46" rx="10" ry="6" fill="' + C.g + '"/>' +
        '<circle cx="32" cy="30" r="12" fill="' + C.redD + '"/><circle cx="32" cy="28" r="11" fill="' + C.red + '"/>' + hi(27, 24, 3, 2);
    },
    bunny: function () {
      return '<rect x="16" y="14" width="10" height="34" rx="5" fill="' + C.g + '"/>' +
        '<rect x="36" y="20" width="10" height="28" rx="5" fill="' + C.gM + '"/>' +
        '<circle cx="21" cy="14" r="2.4" fill="' + C.gold + '"/><circle cx="41" cy="20" r="2.2" fill="' + C.goldD + '"/>';
    },
    pear: function () {
      return '<ellipse cx="22" cy="40" rx="12" ry="16" transform="rotate(-16 22 40)" fill="' + C.g + '"/>' +
        '<ellipse cx="40" cy="32" rx="11" ry="14" transform="rotate(14 40 32)" fill="' + C.gL + '"/>' +
        '<circle cx="40" cy="18" r="3" fill="' + C.gold + '"/>';
    },
    saguaro: function () {
      return '<path d="M26 54V16H38V54Z" fill="' + C.gD + '"/>' +
        '<path d="M28 52V18H36V52Z" fill="' + C.g + '"/>' +
        '<path d="M12 36H26V28C12 28 12 36 12 36Z" fill="' + C.gM + '"/>' +
        '<path d="M38 32H52V24C52 32 38 32 38 32Z" fill="' + C.gL + '"/>' +
        '<path d="M14 22H24V28H14C10 28 10 22 14 22Z" fill="' + C.g + '"/>' +
        '<path d="M40 16H50V24H40C46 16 50 16 50 16Z" fill="' + C.g + '"/>' +
        '<circle cx="32" cy="14" r="3" fill="' + C.gold + '"/>';
    },
    barrel: function () {
      return '<ellipse cx="33" cy="38" rx="16" ry="15" fill="' + C.gD + '"/>' +
        '<ellipse cx="31" cy="36" rx="15" ry="14" fill="' + C.g + '"/>' +
        '<path d="M20 36H44M22 28H42M22 44H42" stroke="' + C.gD + '" stroke-width="1.5"/>' +
        '<ellipse cx="31" cy="24" rx="7" ry="3" fill="' + C.gold + '"/>';
    },
    barrel2: function () {
      return PAINT.barrel() + '<path d="M24 30l2 3M30 26l2 3M38 30l2 3" stroke="' + C.goldD + '" stroke-width="1.4" stroke-linecap="round"/>';
    },
    pincushion: function () {
      return '<circle cx="32" cy="36" r="14" fill="' + C.g + '"/>' +
        '<circle cx="26" cy="30" r="2" fill="' + C.cream + '"/><circle cx="36" cy="28" r="2" fill="' + C.cream + '"/>' +
        '<circle cx="38" cy="38" r="2" fill="' + C.cream + '"/><circle cx="28" cy="40" r="2" fill="' + C.pink + '"/>';
    },
    star: function () {
      return '<circle cx="32" cy="36" r="13" fill="' + C.gM + '"/>' +
        '<path d="M32 24l2 6h6l-5 4 2 6-5-3-5 3 2-6-5-4h6z" fill="' + C.gold + '"/>';
    },
    oldman: function () {
      return '<path d="M24 54V20H40V54Z" fill="' + C.g + '"/>' +
        '<path d="M22 24C18 12 28 6 32 14C36 6 46 12 42 24" stroke="' + C.cream + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M26 30C24 22 30 18 32 24M38 28C40 20 34 16 32 22" stroke="' + C.cream + '" stroke-width="1.6" fill="none"/>';
    },
    nightbloom: function () {
      return stem("M20 50C28 36 36 28 48 18") +
        '<circle cx="46" cy="16" r="8" fill="' + C.cream + '"/><circle cx="46" cy="16" r="3" fill="' + C.gold + '"/>';
    },
    pitcher: function () {
      return el(C.g, 16, 20, -24, 0.4) +
        '<path d="M24 50C14 44 16 28 26 24H44C52 30 50 46 40 50Z" fill="' + C.gD + '"/>' +
        '<path d="M26 48C18 42 19 30 27 27H42C48 32 47 44 39 48Z" fill="' + C.g + '"/>' +
        '<path d="M30 28C36 22 48 20 46 14" stroke="' + C.gD + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="28" cy="32" rx="3" ry="5" fill="' + C.red + '"/>';
    },
    trumpet: function () {
      return stem("M32 54V28") +
        '<path d="M20 28C20 16 44 16 44 28C44 32 20 32 20 28Z" fill="' + C.gL + '"/>' +
        '<ellipse cx="32" cy="26" rx="8" ry="4" fill="' + C.goldD + '"/>';
    },
    cobra: function () {
      return stem("M28 54C30 40 36 32 40 24") +
        '<path d="M24 28C20 12 48 8 46 26C40 18 30 18 24 28Z" fill="' + C.g + '"/>' +
        '<path d="M30 20C34 16 40 16 42 20" stroke="' + C.red + '" stroke-width="1.6" fill="none"/>';
    },
    flytrap: function () {
      return stem("M32 54V36") +
        '<path d="M32 34C16 30 14 16 28 16C30 24 32 30 32 34Z" fill="' + C.g + '"/>' +
        '<path d="M32 34C48 30 50 16 36 16C34 24 32 30 32 34Z" fill="' + C.gL + '"/>' +
        '<path d="M20 22H26M24 18H30M38 18H44M40 22H46" stroke="' + C.gD + '" stroke-width="1.5" stroke-linecap="round"/>';
    },
    sundew: function () {
      var s = stem("M32 54V24"), i;
      for (i = 0; i < 5; i++) s += '<circle cx="' + (18 + i * 7) + '" cy="' + (16 + (i % 2) * 8) + '" r="3.2" fill="' + C.red + '"/>';
      return s;
    },
    butterwort: function () {
      return '<ellipse cx="24" cy="40" rx="10" ry="14" fill="' + C.gL + '" transform="rotate(-12 24 40)"/>' +
        '<ellipse cx="40" cy="38" rx="10" ry="14" fill="' + C.yellow + '" transform="rotate(10 40 38)"/>';
    },
    bladder: function () {
      return stem("M16 48C28 36 36 28 48 16") +
        '<circle cx="26" cy="38" r="4" fill="' + C.gold + '"/><circle cx="38" cy="26" r="3.5" fill="' + C.goldD + '"/>';
    },
    wheel: function () {
      return '<circle cx="32" cy="34" r="12" fill="' + C.g + '"/>' +
        '<circle cx="32" cy="34" r="4" fill="' + C.gD + '"/>' +
        '<path d="M32 22V46M20 34H44" stroke="' + C.gL + '" stroke-width="1.4"/>';
    },
    mimosa: function () {
      return stem("M32 54V16") +
        el(C.g, 22, 28, -40, 0.45) + el(C.gL, 42, 26, 40, 0.45) + el(C.gM, 24, 38, -30, 0.4) + el(C.g, 42, 36, 36, 0.4);
    },
    dance: function () {
      return stem("M32 54V14") +
        '<ellipse cx="20" cy="22" rx="6" ry="3" fill="' + C.g + '" transform="rotate(-20 20 22)"/>' +
        '<ellipse cx="44" cy="18" rx="6" ry="3" fill="' + C.gL + '" transform="rotate(24 44 18)"/>' +
        '<ellipse cx="18" cy="34" rx="5" ry="2.5" fill="' + C.gM + '"/>';
    },
    giantpad: function () {
      return '<ellipse cx="32" cy="36" rx="22" ry="16" fill="' + C.gD + '"/>' +
        '<ellipse cx="32" cy="34" rx="20" ry="14" fill="' + C.g + '"/>' +
        '<path d="M32 34L50 22" stroke="' + C.gL + '" stroke-width="1.6"/>' +
        '<circle cx="28" cy="30" r="3" fill="' + C.pink + '"/>';
    },
    hyacinth: function () {
      return '<ellipse cx="32" cy="42" rx="16" ry="8" fill="' + C.g + '"/>' +
        '<circle cx="32" cy="28" r="8" fill="' + C.purple + '"/><circle cx="32" cy="26" r="3" fill="' + C.gold + '"/>';
    },
    duckweed: function () {
      return '<circle cx="22" cy="34" r="7" fill="' + C.gL + '"/><circle cx="36" cy="30" r="6" fill="' + C.g + '"/>' +
        '<circle cx="34" cy="42" r="5" fill="' + C.gM + '"/>';
    },
    azolla: function () {
      return '<circle cx="24" cy="32" r="8" fill="' + C.redD + '"/><circle cx="36" cy="36" r="9" fill="' + C.g + '"/>' +
        '<circle cx="30" cy="26" r="5" fill="' + C.red + '"/>';
    },
    papyrus: function () {
      var s = stem("M32 54V24"), i;
      for (i = 0; i < 9; i++) s += '<path d="M32 24C' + (32 + Math.sin(i) * 14) + ' 8 32 10 32 24" stroke="' + C.g + '" stroke-width="1.7" fill="none" transform="rotate(' + (i * 20 - 80) + ' 32 24)"/>';
      return s + '<circle cx="32" cy="24" r="2.4" fill="' + C.goldD + '"/>';
    },
    birdnest: function () {
      return '<path d="M12 40C18 18 46 18 52 40C40 32 24 32 12 40Z" fill="' + C.gD + '"/>' +
        '<path d="M16 38C22 22 42 22 48 38C38 32 26 32 16 38Z" fill="' + C.g + '"/>' +
        '<path d="M32 24V38" stroke="' + C.gL + '" stroke-width="1.5"/>';
    },
    stag: function () {
      return '<path d="M12 44C20 20 28 16 32 28C36 14 48 18 52 40C40 30 24 32 12 44Z" fill="' + C.g + '"/>' +
        '<path d="M20 36C24 24 30 22 32 30" stroke="' + C.gL + '" stroke-width="2" fill="none"/>';
    },
    treefern: function () {
      return '<path d="M28 54V32H36V54Z" fill="' + C.brown + '"/>' +
        el(C.g, 18, 28, -40, 0.8) + el(C.gM, 46, 28, 40, 0.8) + el(C.gD, 32, 18, 0, 0.7);
    },
    horsetail: function () {
      return '<path d="M30 54V12H34V54Z" fill="' + C.g + '"/>' +
        '<path d="M22 20H42M24 28H40M26 36H38M28 44H36" stroke="' + C.gD + '" stroke-width="1.6"/>';
    },
    moss: function () {
      return '<circle cx="22" cy="40" r="8" fill="' + C.gL + '"/><circle cx="34" cy="34" r="9" fill="' + C.g + '"/>' +
        '<circle cx="42" cy="42" r="6" fill="' + C.gM + '"/>';
    },
    spanish: function () {
      return '<path d="M14 16C24 28 28 36 22 52M28 12C34 26 32 38 40 52M40 18C46 30 44 40 50 48" stroke="' + C.gM + '" stroke-width="1.7" fill="none" stroke-linecap="round"/>';
    },
    air: function () {
      var s = "", i;
      for (i = 0; i < 7; i++) s += '<path d="M32 36C28 22 30 14 32 12C34 14 36 22 32 36Z" fill="' + C.gL + '" transform="rotate(' + (i * 51) + ' 32 36)"/>';
      return s;
    },
    resurrect: function () {
      return '<path d="M16 40C24 20 28 24 32 16C36 24 40 20 48 40" stroke="' + C.gD + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path d="M20 44C26 30 30 32 32 26C34 32 38 30 44 44" stroke="' + C.g + '" stroke-width="2.4" fill="none"/>';
    },
    welwitschia: function () {
      return '<path d="M8 34C20 28 28 36 32 32C36 36 44 28 56 34C44 42 36 34 32 38C28 34 20 42 8 34Z" fill="' + C.g + '"/>' +
        '<path d="M10 38C22 44 28 36 32 40C40 34 48 46 54 38" stroke="' + C.gD + '" stroke-width="2" fill="none"/>';
    },
    rafflesia: function () {
      var s = "", i;
      for (i = 0; i < 5; i++) s += '<ellipse cx="32" cy="16" rx="8" ry="12" fill="' + C.redD + '" transform="rotate(' + (i * 72) + ' 32 34)"/>';
      return s + '<circle cx="32" cy="34" r="7" fill="' + C.red + '"/><circle cx="32" cy="34" r="3" fill="' + C.cream + '"/>';
    },
    titan: function () {
      return stem("M32 54V22") +
        '<path d="M16 28C16 12 48 12 48 28C48 34 16 34 16 28Z" fill="' + C.purpleD + '"/>' +
        '<ellipse cx="32" cy="24" rx="10" ry="5" fill="' + C.goldD + '"/>';
    },
    bamboo: function () {
      return '<path d="M22 54V12H28V54Z" fill="' + C.gD + '"/><path d="M23 52V14H27V52Z" fill="' + C.gL + '"/>' +
        '<path d="M34 54V18H40V54Z" fill="' + C.g + '"/>' +
        '<path d="M20 22H30M20 34H30M20 46H30M32 26H42M32 40H42" stroke="' + C.gD + '" stroke-width="1.6"/>' +
        el(C.g, 16, 16, -30, 0.4);
    },
    monstera: function () {
      return '<path d="M16 44C12 24 24 10 36 14C52 18 54 36 44 48C32 42 22 48 16 44Z" fill="' + C.gD + '"/>' +
        '<path d="M18 42C16 26 26 14 36 17C48 20 50 36 42 46C32 40 24 46 18 42Z" fill="' + C.g + '"/>' +
        '<path d="M28 22V34M36 20V36M24 36H40" stroke="' + C.gD + '" stroke-width="1.6"/>';
    },
    pothos: function () {
      return stem("M16 48C26 36 34 28 48 14") +
        '<path d="M22 40C16 32 20 24 30 28C28 36 26 40 22 40Z" fill="' + C.g + '"/>' +
        '<path d="M36 28C30 18 38 12 46 18C44 26 40 30 36 28Z" fill="' + C.gold + '"/>';
    },
    sun: function () {
      var s = petals(12, 16, 4.2, 10, C.goldD, 8, 32, 34);
      s += petals(12, 15, 3.6, 9, C.yellow, 0, 32, 34);
      return s + '<circle cx="32" cy="34" r="7" fill="' + C.brownD + '"/><circle cx="32" cy="34" r="3" fill="' + C.gold + '"/>';
    },
    rose: function () {
      return petals(6, 14, 6, 9, C.pinkD, 0, 32, 34) + petals(5, 8, 4.5, 6, C.pink, 20, 32, 34) +
        '<circle cx="32" cy="34" r="3.2" fill="' + C.redD + '"/>' + stem("M32 48V40") + el(C.g, 22, 46, -30, 0.35);
    },
    hibiscus: function () {
      return petals(5, 15, 6, 11, C.red, 0, 32, 32) +
        '<circle cx="32" cy="32" r="3" fill="' + C.gold + '"/>' +
        '<path d="M32 32V44" stroke="' + C.goldD + '" stroke-width="1.6" stroke-linecap="round"/>';
    },
    lotus: function () {
      return '<ellipse cx="32" cy="44" rx="20" ry="8" fill="' + C.gD + '"/>' +
        '<ellipse cx="32" cy="42" rx="18" ry="7" fill="' + C.g + '"/>' +
        '<path d="M32 42L48 34" stroke="' + C.gL + '" stroke-width="1.4"/>' +
        petals(6, 10, 3.2, 8, C.pink, 0, 30, 30) + '<circle cx="30" cy="30" r="2.4" fill="' + C.gold + '"/>';
    },
    bougain: function () {
      return stem("M32 54V24") +
        '<path d="M32 28L22 16L32 20L42 14L36 26Z" fill="' + C.pink + '"/>' +
        '<path d="M20 36L12 26L22 30Z" fill="' + C.pinkD + '"/>' +
        '<circle cx="32" cy="24" r="1.6" fill="' + C.gold + '"/>';
    },
    tulip: function () {
      return stem("M32 54V32") + el(C.g, 22, 44, -36, 0.35) +
        '<path d="M32 34C16 32 16 12 32 10C48 12 48 32 32 34Z" fill="' + C.redD + '"/>' +
        '<path d="M32 32C20 30 20 16 32 14C44 16 44 30 32 32Z" fill="' + C.red + '"/>' + hi(28, 20, 2, 3);
    },
    daisy: function () {
      return petals(8, 13, 4, 8, C.creamD, 0, 32, 34) + petals(8, 12, 3.2, 7, C.cream, 0, 32, 34) +
        '<circle cx="32" cy="34" r="5" fill="' + C.gold + '"/>';
    },
    lavender: function () {
      return stem("M32 54V14") +
        [18, 24, 30, 36].map(function (y, i) {
          return '<ellipse cx="' + (i % 2 ? 38 : 26) + '" cy="' + y + '" rx="4.2" ry="2.8" fill="' + C.purple + '"/>';
        }).join("") + '<ellipse cx="32" cy="14" rx="2.6" ry="3.2" fill="' + C.purpleD + '"/>';
    },
    marigold: function () {
      return petals(14, 13, 3, 8, C.orangeD, 0, 32, 34) + petals(10, 8, 2.4, 5, C.gold, 12, 32, 34) +
        '<circle cx="32" cy="34" r="3.5" fill="' + C.goldD + '"/>';
    },
    jasmine: function () {
      return stem("M32 54V36") +
        '<circle cx="22" cy="24" r="6" fill="' + C.cream + '"/><circle cx="34" cy="18" r="6" fill="' + C.cream + '"/>' +
        '<circle cx="44" cy="28" r="5" fill="' + C.creamD + '"/>' +
        '<circle cx="22" cy="24" r="1.4" fill="' + C.gold + '"/><circle cx="34" cy="18" r="1.4" fill="' + C.gold + '"/>';
    },
    mum: function () {
      return petals(16, 14, 2.2, 9, C.goldD, 0, 32, 34) + petals(12, 9, 2, 6, C.cream, 8, 32, 34) +
        '<circle cx="32" cy="34" r="3" fill="' + C.gold + '"/>';
    },
    lily: function () {
      return stem("M32 54V36") + petals(3, 14, 5, 12, C.creamD, 0, 32, 32) + petals(3, 13, 4, 10, C.cream, 60, 32, 32) +
        '<circle cx="32" cy="30" r="2" fill="' + C.goldD + '"/>';
    },
    morning: function () {
      return stem("M18 52C28 36 36 24 48 14") +
        '<path d="M40 22C30 18 28 32 40 34C50 32 52 20 40 22Z" fill="' + C.purple + '"/>' +
        '<path d="M40 24C34 24 34 30 40 31C46 30 46 24 40 24Z" fill="' + C.cream + '"/>';
    },
    orchid: function () {
      return stem("M32 54V36") +
        '<ellipse cx="22" cy="28" rx="7" ry="10" fill="' + C.purple + '" transform="rotate(-20 22 28)"/>' +
        '<ellipse cx="42" cy="28" rx="7" ry="10" fill="' + C.purple + '" transform="rotate(20 42 28)"/>' +
        '<ellipse cx="32" cy="22" rx="5" ry="8" fill="' + C.purpleD + '"/>' +
        '<ellipse cx="32" cy="38" rx="6" ry="8" fill="' + C.pink + '"/>' +
        '<circle cx="32" cy="36" r="2" fill="' + C.gold + '"/>';
    },
    ixora: function () {
      return stem("M32 54V28") +
        '<circle cx="24" cy="20" r="5" fill="' + C.red + '"/><circle cx="36" cy="16" r="5" fill="' + C.orange + '"/>' +
        '<circle cx="44" cy="26" r="4.5" fill="' + C.redD + '"/><circle cx="30" cy="28" r="4" fill="' + C.gold + '"/>';
    },
    durian: function () {
      return el(C.g, 46, 16, 16, 0.35) +
        '<ellipse cx="32" cy="38" rx="16" ry="14" fill="' + C.gD + '"/>' +
        '<ellipse cx="32" cy="36" rx="14" ry="12" fill="' + C.goldD + '"/>' +
        '<path d="M22 30l3 4M28 24l2 5M36 24l2 5M42 30l-2 4M26 44l3-3M38 44l-3-3" stroke="' + C.gD + '" stroke-width="1.6" stroke-linecap="round"/>';
    },
    mango: function () {
      return stem("M40 12C36 18 34 20 32 22") + el(C.g, 44, 14, 20, 0.35) +
        '<path d="M18 36C16 24 28 16 42 22C52 28 50 48 36 50C22 52 16 46 18 36Z" fill="' + C.orangeD + '"/>' +
        '<path d="M20 36C19 26 30 20 41 24C48 30 46 46 35 47C24 48 18 44 20 36Z" fill="' + C.gold + '"/>' + hi(26, 32, 4, 3);
    },
    papaya: function () {
      return el(C.g, 40, 12, 16, 0.32) +
        '<ellipse cx="32" cy="36" rx="12" ry="18" fill="' + C.orangeD + '"/>' +
        '<ellipse cx="32" cy="35" rx="10" ry="16" fill="' + C.orange + '"/>' + hi(28, 28, 3, 5);
    },
    banana: function () {
      return '<path d="M18 18C10 32 16 50 34 52C30 42 28 30 34 18C28 16 22 14 18 18Z" fill="' + C.yellowD + '"/>' +
        '<path d="M20 20C14 32 18 46 32 48C28 40 27 30 32 20C28 18 24 16 20 20Z" fill="' + C.yellow + '"/>' +
        '<path d="M34 16C36 14 38 16 36 18" stroke="' + C.brown + '" stroke-width="1.6" stroke-linecap="round"/>' + hi(24, 30, 2, 6);
    },
    pineapple: function () {
      var s = "", i;
      for (i = 0; i < 5; i++) s += '<path d="M32 14L' + (24 + i * 4) + ' 4L' + (28 + i * 3) + ' 14Z" fill="' + C.g + '"/>';
      s += '<ellipse cx="32" cy="38" rx="13" ry="16" fill="' + C.goldD + '"/>';
      s += '<ellipse cx="32" cy="37" rx="12" ry="15" fill="' + C.yellow + '"/>';
      s += '<path d="M22 30l8 6M30 26l8 6M24 40l8 6M32 36l8 6" stroke="' + C.goldD + '" stroke-width="1.3"/>';
      return s;
    },
    melon: function () {
      return '<path d="M12 40A20 20 0 0 1 52 40Z" fill="' + C.gD + '"/>' +
        '<path d="M16 40A16 16 0 0 1 48 40Z" fill="' + C.g + '"/>' +
        '<path d="M18 40A14 14 0 0 1 46 40Z" fill="' + C.cream + '"/>' +
        '<path d="M20 40A12 12 0 0 1 44 40Z" fill="' + C.red + '"/>' +
        '<circle cx="28" cy="34" r="1.2" fill="' + C.ink + '"/><circle cx="36" cy="32" r="1.2" fill="' + C.ink + '"/><circle cx="32" cy="36" r="1.1" fill="' + C.ink + '"/>';
    },
    rambutan: function () {
      var s = '<circle cx="32" cy="34" r="12" fill="' + C.redD + '"/><circle cx="32" cy="33" r="11" fill="' + C.red + '"/>', i;
      for (i = 0; i < 8; i++) s += '<path d="M32 33L32 20" stroke="' + C.redD + '" stroke-width="1.5" transform="rotate(' + (i * 45) + ' 32 33)"/>';
      return s + hi(27, 28, 3, 2);
    },
    mangosteen: function () {
      return '<circle cx="32" cy="36" r="14" fill="' + C.purpleD + '"/><circle cx="32" cy="35" r="13" fill="' + C.purple + '"/>' +
        '<path d="M24 24H40L36 18H28Z" fill="' + C.g + '"/>' + hi(26, 32, 3, 2);
    },
    longan: function () {
      return '<circle cx="26" cy="36" r="8" fill="' + C.tan + '"/><circle cx="38" cy="32" r="7" fill="' + C.brown + '"/>' +
        '<circle cx="24" cy="34" r="1.2" fill="' + C.brownD + '"/><circle cx="36" cy="30" r="1" fill="' + C.ink + '"/>';
    },
    lychee: function () {
      return '<circle cx="32" cy="34" r="13" fill="' + C.redD + '"/><circle cx="32" cy="33" r="12" fill="' + C.pink + '"/>' +
        '<path d="M24 28h4M30 24h4M36 30h4M28 36h4" stroke="' + C.redD + '" stroke-width="1.2"/>' + hi(26, 28, 3, 2);
    },
    dragon: function () {
      return '<ellipse cx="32" cy="36" rx="12" ry="16" fill="' + C.pinkD + '"/>' +
        '<ellipse cx="32" cy="35" rx="11" ry="15" fill="' + C.pink + '"/>' +
        '<path d="M24 24l3 6M32 18l2 7M40 24l-3 6M22 36l5 2M42 36l-5 2" stroke="' + C.g + '" stroke-width="1.8" stroke-linecap="round"/>' +
        hi(28, 30, 3, 4);
    },
    jackfruit: function () {
      return '<ellipse cx="32" cy="36" rx="14" ry="18" fill="' + C.gD + '"/>' +
        '<ellipse cx="32" cy="35" rx="13" ry="17" fill="' + C.goldD + '"/>' +
        '<path d="M24 28h4v4h-4zM32 24h4v4h-4zM28 36h4v4h-4zM36 34h4v4h-4z" fill="' + C.gD + '"/>';
    },
    guava: function () {
      return el(C.g, 42, 14, 18, 0.32) +
        '<circle cx="32" cy="36" r="14" fill="' + C.gL + '"/><circle cx="32" cy="35" r="12" fill="' + C.cream + '"/>' + hi(26, 30, 3, 2);
    },
    starfruit: function () {
      return stem("M32 10V18") +
        '<path d="M32 18L44 32L38 50L26 50L20 32Z" fill="' + C.yellowD + '"/>' +
        '<path d="M32 22L41 32L37 46L27 46L23 32Z" fill="' + C.yellow + '"/>';
    },
    orange: function () {
      return stem("M32 10V16") + el(C.g, 40, 14, 24, 0.32) +
        '<circle cx="32" cy="36" r="14" fill="' + C.orangeD + '"/><circle cx="32" cy="35" r="13" fill="' + C.orange + '"/>' + hi(26, 30, 4, 3);
    },
    apple: function () {
      return stem("M32 12V18") + el(C.g, 38, 14, 20, 0.32) +
        '<path d="M18 34C16 22 24 18 32 24C40 18 48 22 46 34C46 48 18 48 18 34Z" fill="' + C.redD + '"/>' +
        '<path d="M20 34C18 24 26 21 32 26C38 21 46 24 44 34C44 46 20 46 20 34Z" fill="' + C.red + '"/>' + hi(26, 30, 3, 3);
    },
    grape: function () {
      var s = stem("M32 8V16") + el(C.g, 40, 12, 18, 0.3), i, xs = [26, 36, 22, 32, 42, 26, 36];
      for (i = 0; i < 7; i++) s += '<circle cx="' + xs[i] + '" cy="' + (22 + Math.floor(i / 2) * 8) + '" r="5" fill="' + C.purple + '"/>';
      return s;
    },
    strawberry: function () {
      return '<path d="M20 24C16 16 26 12 32 16C38 12 48 16 44 24L40 20H24Z" fill="' + C.g + '"/>' +
        '<path d="M18 28C16 46 24 56 32 54C40 56 48 46 46 28C40 24 24 24 18 28Z" fill="' + C.redD + '"/>' +
        '<path d="M20 30C19 44 26 52 32 50C38 52 45 44 44 30C38 27 26 27 20 30Z" fill="' + C.red + '"/>' +
        '<circle cx="26" cy="36" r="1.1" fill="' + C.yellow + '"/><circle cx="34" cy="34" r="1.1" fill="' + C.yellow + '"/>' +
        '<circle cx="30" cy="42" r="1.1" fill="' + C.yellow + '"/><circle cx="38" cy="40" r="1" fill="' + C.yellow + '"/>';
    },
    coconut: function () {
      return '<path d="M32 28C18 20 10 8 20 6M32 28C46 20 54 8 44 6M32 26C24 12 28 4 36 8" stroke="' + C.g + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M28 40V54H36V40Z" fill="' + C.brown + '"/>' +
        '<circle cx="22" cy="36" r="6" fill="' + C.brownD + '"/><circle cx="40" cy="34" r="5.5" fill="' + C.tan + '"/>';
    },
    pomelo: function () {
      return stem("M32 8V14") +
        '<circle cx="32" cy="36" r="16" fill="' + C.yellowD + '"/><circle cx="32" cy="35" r="15" fill="' + C.yellow + '"/>' + hi(26, 28, 4, 3);
    },
    kiwi: function () {
      return '<ellipse cx="32" cy="34" rx="14" ry="16" fill="' + C.brown + '"/>' +
        '<ellipse cx="32" cy="34" rx="11" ry="13" fill="' + C.gL + '"/>' +
        '<circle cx="32" cy="34" r="4" fill="' + C.cream + '"/>' +
        '<circle cx="26" cy="30" r="1" fill="' + C.ink + '"/><circle cx="36" cy="28" r="1" fill="' + C.ink + '"/>' +
        '<circle cx="28" cy="38" r="1" fill="' + C.ink + '"/><circle cx="38" cy="36" r="1" fill="' + C.ink + '"/>';
    },
    pearfruit: function () {
      return stem("M34 8C32 14 32 16 32 18") + el(C.g, 40, 12, 18, 0.3) +
        '<path d="M32 18C22 20 16 30 20 40C24 52 42 52 46 40C50 28 42 18 32 18Z" fill="' + C.yellowD + '"/>' +
        '<path d="M32 20C24 22 19 30 22 40C26 50 42 50 44 40C47 30 40 20 32 20Z" fill="' + C.gL + '"/>' + hi(28, 32, 3, 4);
    },
    peach: function () {
      return stem("M32 10V16") + el(C.g, 40, 12, 20, 0.3) +
        '<path d="M16 34C14 22 24 18 32 26C40 18 50 22 48 34C48 48 16 48 16 34Z" fill="' + C.orangeD + '"/>' +
        '<path d="M18 34C17 24 26 21 32 28C38 21 47 24 46 34C46 46 18 46 18 34Z" fill="' + C.pink + '"/>' +
        '<path d="M32 26V46" stroke="' + C.orangeD + '" stroke-width="1.2"/>';
    },
    cherries: function () {
      return stem("M24 28C28 14 36 12 42 20") +
        '<circle cx="22" cy="38" r="9" fill="' + C.redD + '"/><circle cx="22" cy="37" r="8" fill="' + C.red + '"/>' +
        '<circle cx="40" cy="40" r="8" fill="' + C.red + '"/>' + hi(19, 34, 2, 1.5);
    },
    blueberry: function () {
      return '<circle cx="26" cy="36" r="8" fill="' + C.purpleD + '"/><circle cx="38" cy="32" r="7" fill="' + C.purple + '"/>' +
        '<circle cx="32" cy="44" r="6" fill="' + C.purple + '"/>' +
        '<path d="M24 32l2 2M36 28l2 2" stroke="' + C.cream + '" stroke-width="1"/>';
    },
    avocado: function () {
      return '<path d="M32 10C20 18 16 36 24 48C32 56 46 50 48 36C50 20 42 10 32 10Z" fill="' + C.gD + '"/>' +
        '<path d="M32 14C22 20 19 36 26 46C32 52 44 48 45 36C46 22 40 14 32 14Z" fill="' + C.g + '"/>' +
        '<circle cx="32" cy="36" r="6" fill="' + C.tan + '"/><circle cx="32" cy="36" r="3" fill="' + C.brownD + '"/>';
    },
    passion: function () {
      return '<circle cx="32" cy="34" r="14" fill="' + C.purpleD + '"/><circle cx="32" cy="34" r="12" fill="' + C.gold + '"/>' +
        '<circle cx="32" cy="34" r="5" fill="' + C.purple + '"/>' +
        '<circle cx="28" cy="32" r="1" fill="' + C.ink + '"/><circle cx="35" cy="31" r="1" fill="' + C.ink + '"/><circle cx="32" cy="37" r="1" fill="' + C.ink + '"/>';
    },
    lemon: function () {
      return stem("M36 10C34 16 32 16 32 18") + el(C.g, 42, 14, 16, 0.28) +
        '<ellipse cx="30" cy="36" rx="14" ry="12" transform="rotate(-18 30 36)" fill="' + C.yellowD + '"/>' +
        '<ellipse cx="30" cy="35" rx="12" ry="10" transform="rotate(-18 30 35)" fill="' + C.yellow + '"/>' + hi(24, 32, 3, 2);
    },
    calamansi: function () {
      return stem("M32 12V18") +
        '<circle cx="32" cy="36" r="12" fill="' + C.gL + '"/><circle cx="32" cy="35" r="10" fill="' + C.yellow + '"/>' + hi(28, 31, 3, 2);
    },
    chiku: function () {
      return '<ellipse cx="32" cy="36" rx="12" ry="14" fill="' + C.brown + '"/>' +
        '<ellipse cx="32" cy="35" rx="10" ry="12" fill="' + C.tan + '"/>' + hi(28, 30, 3, 2);
    },
    soursop: function () {
      return '<ellipse cx="32" cy="36" rx="13" ry="16" fill="' + C.gD + '"/>' +
        '<ellipse cx="32" cy="35" rx="12" ry="15" fill="' + C.gL + '"/>' +
        '<path d="M24 28l2 3M32 22l2 4M40 28l-2 3M26 40l2 2M38 40l-2 2" stroke="' + C.gD + '" stroke-width="1.5" stroke-linecap="round"/>';
    },
    pomegranate: function () {
      return '<path d="M22 18H42L38 12H26Z" fill="' + C.gD + '"/>' +
        '<circle cx="32" cy="36" r="14" fill="' + C.redD + '"/><circle cx="32" cy="35" r="13" fill="' + C.red + '"/>' + hi(26, 30, 3, 2);
    },
    umbrella: function () {
      return '<path d="M30 54V36H34V54Z" fill="' + C.brown + '"/>' +
        '<ellipse cx="32" cy="30" rx="22" ry="10" fill="' + C.gD + '"/>' +
        '<ellipse cx="32" cy="28" rx="20" ry="8" fill="' + C.g + '"/>' +
        '<path d="M14 30C20 22 26 24 32 28C38 22 44 24 50 30" stroke="' + C.gL + '" stroke-width="1.5" fill="none"/>';
    },
    roundtree: function () {
      return '<path d="M30 54V34H35V54Z" fill="' + C.brown + '"/>' +
        '<circle cx="32" cy="26" r="14" fill="' + C.gD + '"/><circle cx="30" cy="24" r="12" fill="' + C.g + '"/>' + hi(24, 20, 4, 3);
    },
    flame: function () {
      return '<path d="M30 54V32H35V54Z" fill="' + C.brown + '"/>' +
        '<circle cx="32" cy="26" r="14" fill="' + C.g + '"/>' +
        '<circle cx="24" cy="22" r="3" fill="' + C.red + '"/><circle cx="34" cy="16" r="3" fill="' + C.orange + '"/>' +
        '<circle cx="42" cy="24" r="2.6" fill="' + C.gold + '"/>';
    },
    banyan: function () {
      return '<path d="M30 54V36H35V54Z" fill="' + C.brown + '"/>' +
        '<ellipse cx="32" cy="28" rx="20" ry="12" fill="' + C.g + '"/>' +
        '<path d="M20 28V48M44 26V50M26 30V46" stroke="' + C.brownD + '" stroke-width="1.4"/>';
    },
    baobab: function () {
      return '<path d="M22 54C20 40 18 32 24 28H40C46 32 44 40 42 54Z" fill="' + C.brownD + '"/>' +
        '<path d="M26 52C25 40 24 34 28 30H38C40 34 40 42 38 52Z" fill="' + C.brown + '"/>' +
        '<ellipse cx="22" cy="24" rx="8" ry="6" fill="' + C.g + '"/><ellipse cx="40" cy="22" rx="9" ry="6" fill="' + C.gM + '"/>' +
        '<ellipse cx="32" cy="16" rx="7" ry="5" fill="' + C.gL + '"/>';
    },
    conifer: function () {
      return '<path d="M30 54V40H34V54Z" fill="' + C.brown + '"/>' +
        '<path d="M32 8L46 24H18Z" fill="' + C.gD + '"/>' +
        '<path d="M32 16L48 34H16Z" fill="' + C.g + '"/>' +
        '<path d="M32 26L50 44H14Z" fill="' + C.gM + '"/>';
    },
    ginkgo: function () {
      return '<path d="M31 54V28" stroke="' + C.brown + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M32 30C18 28 14 14 24 10C28 18 32 22 32 30Z" fill="' + C.gold + '"/>' +
        '<path d="M32 30C46 28 50 14 40 10C36 18 32 22 32 30Z" fill="' + C.yellow + '"/>' +
        '<path d="M32 14V28" stroke="' + C.goldD + '" stroke-width="1.2"/>';
    },
    maple: function () {
      return '<path d="M31 54V34" stroke="' + C.brown + '" stroke-width="2.4"/>' +
        '<path d="M32 34L20 22L26 20L32 28L38 16L42 22L36 26L48 30L40 34L44 42L36 38L32 48L28 38L18 42L24 34Z" fill="' + C.orange + '"/>';
    },
    oak: function () {
      return '<path d="M31 54V36" stroke="' + C.brown + '" stroke-width="2.6"/>' +
        '<circle cx="24" cy="28" r="8" fill="' + C.g + '"/><circle cx="38" cy="26" r="9" fill="' + C.gM + '"/>' +
        '<circle cx="32" cy="18" r="7" fill="' + C.gD + '"/>';
    },
    mangrove: function () {
      return '<path d="M18 54C22 44 26 46 24 36M32 54V32M42 54C38 44 34 46 36 36" stroke="' + C.brown + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="32" cy="24" rx="16" ry="10" fill="' + C.g + '"/>';
    },
    olive: function () {
      return '<path d="M30 54V34H34V54Z" fill="' + C.brown + '"/>' +
        '<ellipse cx="32" cy="26" rx="16" ry="12" fill="#8AA384"/>' +
        '<ellipse cx="26" cy="36" rx="2" ry="3" fill="' + C.gD + '"/><ellipse cx="38" cy="34" rx="2" ry="3" fill="' + C.gD + '"/>';
    },
    cacao: function () {
      return '<path d="M29 54V20H35V54Z" fill="' + C.brown + '"/>' +
        '<circle cx="32" cy="18" r="10" fill="' + C.g + '"/>' +
        '<ellipse cx="22" cy="36" rx="4" ry="7" fill="' + C.orangeD + '"/><ellipse cx="42" cy="40" rx="4" ry="7" fill="' + C.goldD + '"/>';
    },
    rubber: function () {
      return '<path d="M30 54V30H35V54Z" fill="' + C.brown + '"/>' +
        '<ellipse cx="32" cy="24" rx="16" ry="12" fill="' + C.gD + '"/>' +
        '<path d="M26 30C28 36 30 38 32 40" stroke="' + C.cream + '" stroke-width="1.4" fill="none"/>';
    },
    dragonblood: function () {
      return '<path d="M24 54C22 40 26 32 32 30C38 32 42 40 40 54Z" fill="' + C.brownD + '"/>' +
        '<ellipse cx="22" cy="26" rx="10" ry="7" fill="' + C.g + '"/>' +
        '<ellipse cx="42" cy="24" rx="10" ry="7" fill="' + C.gM + '"/>' +
        '<circle cx="24" cy="22" r="2.4" fill="' + C.red + '"/><circle cx="40" cy="18" r="2.2" fill="' + C.redD + '"/>';
    },
    blossom: function () {
      return '<path d="M30 54V34H35V54Z" fill="' + C.brown + '"/>' +
        '<circle cx="32" cy="26" r="14" fill="' + C.g + '"/>' +
        '<circle cx="24" cy="22" r="3.2" fill="' + C.pink + '"/><circle cx="34" cy="16" r="3" fill="' + C.pinkD + '"/>' +
        '<circle cx="42" cy="24" r="2.8" fill="' + C.cream + '"/>';
    },
    eucalypt: function () {
      return '<path d="M34 54C30 40 36 28 28 12" stroke="' + C.brown + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="22" cy="20" rx="7" ry="3" fill="#8AAF86" transform="rotate(-30 22 20)"/>' +
        '<ellipse cx="36" cy="16" rx="8" ry="3" fill="' + C.gL + '" transform="rotate(20 36 16)"/>' +
        '<ellipse cx="30" cy="30" rx="7" ry="3" fill="' + C.g + '" transform="rotate(-16 30 30)"/>';
    }
  };

  function paint(name) {
    var fn = PAINT[name];
    return shadow() + (fn ? fn() : PAINT.bok());
  }
  function resolve(key, grade) {
    if (key === "cherry" && grade === "P6") return "blossom";
    return SPEC[key] || "bok";
  }
  function svg(key, grade) {
    return '<svg viewBox="0 0 64 64" aria-hidden="true">' + paint(resolve(key, grade)) + "</svg>";
  }
  function drift(key) {
    var n = 0, i;
    for (i = 0; i < (key || "").length; i++) n = (n + key.charCodeAt(i) * (i + 1)) % 8;
    return n;
  }
  function lock() {
    return '<span class="pl-lock" aria-hidden="true"><svg viewBox="0 0 16 16"><rect x="3" y="7.2" width="10" height="6.2" rx="1.5" fill="#5C3A1E"/><path d="M5 7.2V5.2a3 3 0 0 1 6 0v2" stroke="#5C3A1E" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg></span>';
  }
  function badge(key, opts) {
    opts = opts || {};
    var cls = "pl-badge" + (opts.plot ? " on-plot" : "") + (opts.card ? " on-card" : "") + (opts.muted ? " is-locked" : "") + (opts.fresh ? " pl-new" : "");
    return '<span class="' + cls + '" style="--pl-i:' + drift(key || "") + '">' +
      (opts.fresh ? '<span class="pl-spark" aria-hidden="true"></span>' : "") +
      '<span class="pl-bob">' + svg(key, opts.grade) + "</span>" +
      (opts.muted ? lock() : "") + "</span>";
  }
  function mini(key, grade) {
    return '<span class="pl-mini">' + svg(key, grade) + "</span>";
  }
  window.PlantIcons = { svg: svg, badge: badge, mini: mini, resolve: resolve };
})();
