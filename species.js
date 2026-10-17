/* Species: palettes, proportions and flight personalities for three dragonflies. */
(function () {
  "use strict";

  const list = [
    {
      id: "emperor",
      name: "Emperor dragonfly",
      latin: "Anax imperator",
      abdomen: {
        length: 134, width: 9.0,
        body: ["#1d97c6", "#37c0e7", "#57d4f1", "#3dbfe4", "#228eb8"],
        collar: ["rgba(58,194,190,0.78)", "rgba(72,200,158,0)"],
        vent: ["rgba(8,70,96,0)", "rgba(8,64,88,0.28)"],
        seam: "rgba(10,66,92,0.30)", edge: "rgba(8,58,80,0.34)",
        dorsal: "rgba(5,12,15,0.92)", dorsalW: 0.58,
        ring: null, tail: "#101614"
      },
      thorax: {
        body: ["#c3e86a", "#9bd84c", "#72bd36", "#4c9227"],
        light: "rgba(232,255,176,0.38)", suture: "rgba(22,48,12,0.62)",
        suture2: "rgba(22,48,12,0.34)", plate: "rgba(30,52,14,0.62)",
        plateLine: "rgba(30,52,14,0.55)", waist: "#7cc23d",
        waistLine: "rgba(26,54,14,0.42)", back: "rgba(26,52,12,0.45)",
        stripes: null
      },
      head: {
        capsule: "#1a3b31", rim: "rgba(6,32,27,0.50)",
        far: ["#0e5560", "#1b7a7c", "#3aa79d"],
        near: ["#0b4652", "#126a70", "#2f9f99", "#7fd8c3"],
        eye: { rx: 16.2, ry: 14.8, rot: -0.09, contact: 0.94 },
        facet: "rgba(5,42,38,0.26)",
        sheen: ["rgba(236,255,246,0.32)", "rgba(210,255,242,0.10)", "rgba(210,255,242,0)"],
        seam: "rgba(5,28,24,0.62)", seamStyle: "long",
        face: ["#a9cc4a", "#d3dc86"], clypeus: "#d7df98",
        labrum: "#46501f", antenna: "#141a11"
      },
      legs: { color: "#10140f", far: "rgba(10,14,11,0.55)", stripe: null },
      wings: {
        stigma: ["rgba(174,124,52,0.92)", "rgba(168,126,58,0.55)"],
        stigmaEdge: "rgba(68,50,22,0.55)", stigmaSize: [0.775, 0.895, 1.45],
        rootAmber: [206, 156, 74, 0.42], hindAmber: null
      },
      flight: {
        seed: 20261017, x: 1010, y: 500, timer: 1.0, tempo: 1.0, phase: 0,
        bounds: { left: 470, right: 1730, top: 420, bottom: 610 }
      },
      wing: { rate: 46, phase: 0 }, anim: 0
    },
    {
      id: "darter",
      name: "Common darter",
      latin: "Sympetrum striolatum",
      abdomen: {
        length: 112, width: 8.0,
        body: ["#a63c20", "#d4572a", "#ee7638", "#d15528", "#9a351d"],
        lengthGrad: ["rgba(240,120,56,0.22)", "rgba(110,28,14,0.42)"],
        collar: null, vent: ["rgba(80,24,12,0)", "rgba(80,24,12,0.28)"],
        seam: "rgba(96,32,20,0.34)", edge: "rgba(96,30,20,0.34)",
        dorsal: "rgba(92,30,18,0.42)", dorsalW: 0.20,
        ring: null, tail: "#3a160e"
      },
      thorax: {
        body: ["#8a4a2c", "#a85a34", "#b96a3e", "#6d3520"],
        light: "rgba(236,190,150,0.28)", suture: "rgba(54,22,12,0.62)",
        suture2: "rgba(54,22,12,0.34)", plate: "rgba(60,26,14,0.62)",
        plateLine: "rgba(60,26,14,0.55)", waist: "#8f4128",
        waistLine: "rgba(50,22,12,0.42)", back: "rgba(50,22,12,0.45)",
        stripes: "rgba(232,212,146,0.92)"
      },
      head: {
        capsule: "#3b2118", rim: "rgba(44,16,10,0.50)",
        far: ["#42120c", "#742516", "#a44c2e"],
        near: ["#33100b", "#5c1c11", "#8f3a22", "#c47b51"],
        eye: { rx: 15.7, ry: 14.3, rot: -0.08, contact: 0.55 },
        facet: "rgba(48,14,9,0.28)",
        sheen: ["rgba(255,228,200,0.30)", "rgba(255,214,180,0.09)", "rgba(255,214,180,0)"],
        seam: "rgba(38,10,6,0.62)", seamStyle: "moderate",
        face: ["#c9a24a", "#e0c97c"], clypeus: "#e6d79a",
        labrum: "#4a3a1a", antenna: "#1c130c"
      },
      legs: { color: "#2a1d12", far: "rgba(40,28,18,0.55)", stripe: "#e0c14a" },
      wings: {
        stigma: ["rgba(150,62,40,0.92)", "rgba(145,66,44,0.55)"],
        stigmaEdge: "rgba(80,34,20,0.55)", stigmaSize: [0.80, 0.885, 1.05],
        rootAmber: null, hindAmber: [196, 130, 54, 0.42]
      },
      flight: {
        seed: 77123, x: 1330, y: 545, timer: 0.45, tempo: 1.2, phase: 1.7,
        bounds: { left: 950, right: 1660, top: 455, bottom: 625 }
      },
      wing: { rate: 54, phase: 1.1 }, anim: 2.3
    },
    {
      id: "golden",
      name: "Golden-ringed dragonfly",
      latin: "Cordulegaster boltonii",
      abdomen: {
        length: 150, width: 9.2,
        body: ["#262724", "#171816", "#0d0e0c", "#050605", "#020302"],
        collar: null, vent: ["rgba(0,0,0,0)", "rgba(0,0,0,0.35)"],
        seam: "rgba(90,90,80,0.22)", edge: "rgba(20,20,18,0.50)",
        dorsal: null, dorsalW: 0,
        ring: "#f2d23c", ringW: 2.1, tail: "#0a0b09"
      },
      thorax: {
        body: ["#33342f", "#232420", "#151613", "#080907"],
        light: "rgba(220,220,200,0.18)", suture: "rgba(0,0,0,0.70)",
        suture2: "rgba(0,0,0,0.38)", plate: "rgba(0,0,0,0.55)",
        plateLine: "rgba(0,0,0,0.55)", waist: "#171815",
        waistLine: "rgba(0,0,0,0.50)", back: "rgba(0,0,0,0.50)",
        stripes: "#f0cf3a"
      },
      head: {
        capsule: "#1a2410", rim: "rgba(8,30,10,0.60)",
        far: ["#3b8016", "#57ad24", "#7fd044"],
        near: ["#357a16", "#4fa51f", "#79cf3c", "#b5ef74"],
        eye: { rx: 16.0, ry: 14.6, rot: -0.10, contact: 0.0 },
        facet: "rgba(10,58,14,0.27)",
        sheen: ["rgba(240,255,220,0.30)", "rgba(220,255,200,0.09)", "rgba(220,255,200,0)"],
        seam: "rgba(6,30,8,0.72)", seamStyle: "point",
        face: ["#1c1d17", "#34352a"], clypeus: "#d8c65a",
        labrum: "#10110d", antenna: "#0b0c08"
      },
      legs: { color: "#0b0c09", far: "rgba(10,12,8,0.55)", stripe: null },
      wings: {
        stigma: ["rgba(26,28,24,0.92)", "rgba(28,30,26,0.55)"],
        stigmaEdge: "rgba(10,12,10,0.55)", stigmaSize: [0.78, 0.89, 1.30],
        rootAmber: null, hindAmber: null
      },
      flight: {
        seed: 4417, x: 1120, y: 455, timer: 1.6, tempo: 0.85, phase: 3.4,
        bounds: { left: 700, right: 1500, top: 395, bottom: 585 }
      },
      wing: { rate: 42, phase: 2.7 }, anim: 4.1
    }
  ];

  window.Species = { list };
})();
