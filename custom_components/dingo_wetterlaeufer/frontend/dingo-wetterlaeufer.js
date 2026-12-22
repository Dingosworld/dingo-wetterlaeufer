// Dingo Wetterläufer – Frontend
// Ein Männchen läuft ab und zu durch die Kopfleiste, angezogen passend zum Wetter.
// Die Einstellungen kommen live aus der Integration (Websocket "dingo_wetterlaeufer/subscribe").
// Zum Testen in der Browser-Konsole: dingoWetterlaeufer.lauf("regen") oder dingoWetterlaeufer.lauf("schnee", "schneemann")
(() => {
  if (window.dingoWetterlaeufer) return;

  const ERSTER_LAUF = 20 * 1000; // erster Auftritt 20 s nach dem Öffnen
  const HEISS_AB = 25; // °C
  const KALT_UNTER = 10; // °C
  const EISKALT_UNTER = 0; // °C
  const WIND_AB = 39; // km/h, Windstärke 6
  const HOEHE = 52; // Höhe der Figur in Bildpunkten

  // ================= Farben und Bausteine =================
  const HAUT = "#F6C9A0";
  const HAUT2 = "#E9B286";
  const GELB = "#FFC928";
  const ROT = "#E5383B";

  const linie = (y, farbe, b) =>
    `<line x1="0" y1="0" x2="0" y2="${y}" stroke="${farbe}" stroke-width="${b}" stroke-linecap="round"/>`;

  const stiefel = (f, rand) =>
    `<rect x="-6" y="8" width="12" height="17" rx="3" fill="${f}"/><rect x="-6" y="19" width="17" height="8" rx="4" fill="${f}"/><rect x="-6" y="8" width="12" height="3.5" rx="1.5" fill="${rand}"/>`;
  const schuh = (f) =>
    `<rect x="-6" y="18" width="17" height="9" rx="4.5" fill="${f}"/><rect x="-5" y="24.5" width="15" height="2.5" rx="1.2" fill="#fff"/>`;

  const HAARE = `<path d="M28,56 Q26,33 48,33 Q64,33 67,46 Q58,42 50,45 Q43,47 40,51 Q38,57 34,65 Q28,63 28,56 Z" fill="#6B3E1E"/><path d="M46,34 Q50,26 57,28 Q53,31 54,35 Z" fill="#6B3E1E"/>`;
  const schal = (f, s) =>
    `<path d="M35,74 Q48,81 62,74" stroke="${f}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M39,77 L35,93" stroke="${f}" stroke-width="7" stroke-linecap="round"/><path d="M34,87 l7,1.8" stroke="${s}" stroke-width="2"/>`;
  const FILZHUT = `<path d="M33,43 L36,25 Q48,18 60,25 L64,43 Z" fill="#8A5A34"/><path d="M34,37 L63,37 L64,43 L33,43 Z" fill="#3b2a1c"/><ellipse cx="48" cy="43.5" rx="28" ry="4.5" fill="#9C6A40"/>`;

  const zapfen = (x, y, l, t = "") =>
    `<path d="M${x - 2.4},${y} H${x + 2.4} L${x},${y + l} Z" fill="#D6F3FF" stroke="#8CCBE6" stroke-width=".8" stroke-linejoin="round"${t ? ` transform="${t}"` : ""}/>`;

  // ================= Kleidung je Wetter =================
  const OUTFIT = {
    heiss: {
      hose: ROT, hoseLang: 5, hand: HAUT, ohneAuge: true,
      schuh: (h) => `<ellipse cx="3" cy="24" rx="7" ry="3.6" fill="${h}"/>`,
      rumpf: `<rect x="37" y="72" width="24" height="31" rx="11" fill="${HAUT}"/><circle cx="53" cy="90" r="1.2" fill="${HAUT2}"/>
        <path d="M37,92 H61 V101 Q61,106 56,106 H42 Q37,106 37,101 Z" fill="${ROT}"/><rect x="37" y="92" width="24" height="3.5" fill="#fff"/>`,
      kopf: `<rect x="51" y="47" width="16" height="9" rx="4" fill="#1d2733"/><path d="M52,50 L40,52" stroke="#1d2733" stroke-width="2.5"/><path d="M54,49.5 L58,49.5" stroke="#8fb8d8" stroke-width="1.6" stroke-linecap="round"/>`,
    },
    mild: {
      hose: "#3E6FA8", hoseLang: 9, hand: HAUT, aermel: "#35B36B", aermelLang: 8,
      schuh: () => schuh(ROT),
      rumpf: `<path d="M36,95 H62 V101 Q62,107 56,107 H42 Q36,107 36,101 Z" fill="#3E6FA8"/><rect x="36" y="72" width="26" height="28" rx="10" fill="#35B36B"/><rect x="36" y="84" width="26" height="5" fill="#fff"/>`,
    },
    eiskalt: {
      hose: "#23465F", hoseLang: 13, hand: "#F4F8FB", aermel: "#1F7A99", aermelBreit: 12, mund: "zaehne",
      schuh: () => `<rect x="-8" y="10" width="16" height="16" rx="5" fill="#8A4B2A"/><rect x="-8" y="18" width="21" height="9" rx="4.500" fill="#8A4B2A"/><path d="M-8,15 H8" stroke="#fff" stroke-width="2.500"/><rect x="-8" y="25" width="21" height="2.500" rx="1.200" fill="#4d2a17"/>`,
      rumpf: `<rect x="30" y="70" width="38" height="37" rx="15" fill="#1F7A99"/><path d="M31,84 H67 M31,95 H67" stroke="#15586F" stroke-width="2.200"/><path d="M56,74 V104" stroke="#fff" stroke-width="2"/><rect x="29" y="101" width="40" height="7.500" rx="3.700" fill="#fff"/>${zapfen(36, 107, 8)}${zapfen(45, 107, 11)}${zapfen(61, 107, 9)}`,
      armExtra: `${zapfen(0, 0, 9, "translate(-5 8) rotate(90)")}${zapfen(0, 0, 7, "translate(-5 15) rotate(90)")}`,
      kragen: `<path d="M33,73 Q49,82 65,71" stroke="#E5383B" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M37,78 L32,95" stroke="#E5383B" stroke-width="8" stroke-linecap="round"/><path d="M30,88 l8,2" stroke="#fff" stroke-width="2.500"/>`,
      kopf: `<circle cx="54" cy="62.500" r="4" fill="#8FC7E8" opacity=".75"/><circle cx="67.500" cy="58" r="3.800" fill="#E8606A"/>${zapfen(68, 60.5, 10)}`,
      hut: `<path d="M23,62 Q16,25 47,26 Q67,27 71,45 Q56,39 48,48 Q42,57 45,77 L30,78 Q24,71 23,62 Z" fill="#1F7A99"/><path d="M71,45 Q56,38 48,48 Q42,57 45,76" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/>${zapfen(53, 45, 8)}${zapfen(64, 43, 7)}${zapfen(70, 46, 9)}<path d="M27,40 Q32,29 46,28" stroke="#DDF3FF" stroke-width="3.500" stroke-linecap="round" fill="none"/>`,
    },
    kalt: {
      hose: "#3B5578", hoseLang: 18, hand: "#F08A24", aermel: "#B23A48",
      schuh: () => schuh("#6B4426"),
      rumpf: `<rect x="35" y="71" width="28" height="34" rx="11" fill="#B23A48"/><path d="M54,76 V104" stroke="#7d2430" stroke-width="1.8"/><path d="M41,92 h8" stroke="#7d2430" stroke-width="2.2" stroke-linecap="round"/>`,
      kragen: schal("#F08A24", "#fff"),
      hut: `<path d="M29,48 Q28,29 48,29 Q66,29 67,46 Z" fill="#2E4A72"/><rect x="26" y="41" width="43" height="9" rx="4.5" fill="#F08A24"/>`,
    },
    regen: {
      hose: "#33608F", hoseLang: 12, hand: HAUT, aermel: GELB,
      schuh: () => stiefel(ROT, "#fff"),
      rumpf: `<path d="M38,77 Q49,67 60,77 L66,105 Q49,111 32,105 Z" fill="${GELB}"/><path d="M54,75 L57,107" stroke="#D99E00" stroke-width="1.6"/><circle cx="59" cy="85" r="1.6" fill="#8a6400"/><circle cx="60.5" cy="95" r="1.6" fill="#8a6400"/>`,
      hut: `<path d="M30,46 Q30,28 48,28 Q65,28 67,45 Z" fill="${GELB}"/><path d="M20,55 Q26,41 48,40 Q68,40 77,48 Q77,52 72,51 Q48,46 27,57 Q21,59 20,55 Z" fill="#F0B400"/>`,
    },
    gewitter: {
      hose: "#4A4F63", hoseLang: 12, hand: HAUT, aermel: "#FF7A2F",
      schuh: () => stiefel("#2FA0A8", "#fff"),
      rumpf: `<path d="M38,77 Q49,67 60,77 L66,105 Q49,111 32,105 Z" fill="#FF7A2F"/><path d="M54,75 L57,107" stroke="#C4530F" stroke-width="1.6"/><path d="M33.5,98 Q49,104 64.5,98" stroke="#F4F7C5" stroke-width="3" fill="none"/>`,
      hut: `<path d="M25,60 Q20,28 47,29 Q65,30 69,46 Q56,40 48,48 Q42,56 45,75 L31,76 Q26,70 25,60 Z" fill="#FF7A2F"/><path d="M69,46 Q56,40 48,48 Q42,56 45,75" stroke="#C4530F" stroke-width="2.5" fill="none"/>`,
    },
    schnee: {
      hose: "#2468C9", hoseLang: 14, hand: ROT, aermel: "#2F80ED",
      schuh: () => `<rect x="-6" y="13" width="12" height="12" rx="3" fill="#7A4A22"/><rect x="-6" y="19" width="17" height="8" rx="4" fill="#7A4A22"/><rect x="-7" y="11" width="14" height="5" rx="2.5" fill="#fff"/>`,
      rumpf: `<rect x="34" y="71" width="30" height="35" rx="13" fill="#2F80ED"/><path d="M35,89 H63" stroke="#1C56A8" stroke-width="2"/><path d="M55,75 V104" stroke="#fff" stroke-width="1.8"/>`,
      kragen: schal("#2FA866", "#fff"),
      hut: `<path d="M29,48 Q28,28 48,28 Q66,28 67,46 Z" fill="${ROT}"/><rect x="26" y="41" width="43" height="9.5" rx="4.7" fill="#fff"/><circle cx="46" cy="25" r="6.5" fill="#fff"/>`,
    },
    wind: {
      hose: "#4B5B70", hoseLang: 18, hand: HAUT, aermel: "#8E5BD0",
      schuh: () => schuh("#2b3440"),
      rumpf: `<rect x="35" y="71" width="28" height="34" rx="11" fill="#8E5BD0"/><path d="M35,86 H63" stroke="${GELB}" stroke-width="4"/><path d="M55,75 V104" stroke="#5f3796" stroke-width="1.8"/>`,
      hut: FILZHUT,
    },
    nebel: {
      hose: "#46505E", hoseLang: 18, hand: HAUT, aermel: "#CDAA74",
      schuh: () => schuh("#5A3A22"),
      rumpf: `<path d="M37,75 Q49,68 61,75 L65,109 Q49,114 33,109 Z" fill="#CDAA74"/><path d="M34.500,92 Q49,97 63.500,92" stroke="#8A6A3C" stroke-width="4" fill="none"/><path d="M55,75 L57,110" stroke="#A98850" stroke-width="1.600"/><circle cx="52" cy="84" r="1.500" fill="#6b4f28"/><circle cx="60" cy="84" r="1.500" fill="#6b4f28"/>`,
      kragen: `<path d="M35,77 L47,70 L52,80 L42,84 Z M64,77 L55,70 L52,80 L60,83 Z" fill="#B9945A"/>`,
      hut: `<path d="M28,49 Q26,28 48,28 Q67,28 68,46 Z" fill="#7A6A58"/><path d="M60,44 Q76,43 81,50 Q70,51 60,49 Z" fill="#5d5042"/><path d="M27,49 Q46,43 69,46" stroke="#5d5042" stroke-width="3.500" fill="none"/><path d="M29,46 Q26,60 33,65 Q41,62 42,47 Z" fill="#8B7A66"/><circle cx="48" cy="28" r="2.800" fill="#5d5042"/>`,
    },
    nacht: {
      hose: "#6C8FE0", hoseLang: 18, hand: HAUT, aermel: "#6C8FE0",
      schuh: () => `<rect x="-6" y="19" width="18" height="8" rx="4" fill="#D98BB0"/><circle cx="10" cy="19.5" r="3" fill="#fff"/>`,
      rumpf: `<rect x="35" y="71" width="28" height="36" rx="11" fill="#6C8FE0"/><g fill="#FFE27A"><circle cx="42" cy="82" r="1.8"/><circle cx="51" cy="91" r="1.8"/><circle cx="42" cy="99" r="1.8"/><circle cx="57" cy="80" r="1.8"/><circle cx="57" cy="100" r="1.8"/></g>`,
      hut: `<path d="M56,31 Q30,12 14,38 Q10,48 14,56 L20,54 Q21,43 32,44 Z" fill="#4A67BD"/><path d="M29,48 Q30,29 50,29 Q65,30 67,46 Z" fill="#6C8FE0"/><rect x="26" y="41" width="43" height="9" rx="4.5" fill="#fff"/><circle cx="17" cy="59" r="5.5" fill="#fff"/>`,
    },
  };

  // ================= Gegenstände =================
  const schirmStock = `<path d="M74,76 L62,8" stroke="#5b4632" stroke-width="2.6" stroke-linecap="round"/><path d="M74,75 q1,6 5,4" stroke="#5b4632" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const schirmDach = (a, b) =>
    `<path d="M22,31 Q26,4 61,3 Q98,4 103,31 Q95,25 89,31 Q82,25 75,31 Q68,25 62,31 Q55,25 48,31 Q41,25 35,31 Q29,25 22,31 Z" fill="${a}"/>
     <path d="M35,31 Q38,10 61,3 Q46,12 48,31 Q41,25 35,31 Z M62,31 Q62,12 61,3 Q74,12 75,31 Q68,25 62,31 Z M89,31 Q86,10 61,3 Q98,4 103,31 Q95,25 89,31 Z" fill="${b}"/>`;
  const schirm = (a, b) => schirmStock + schirmDach(a, b);

  const tropfen = (x, y, dx, dy, d = 0, farbe = "#9ADBFF", r = 2.6) =>
    `<circle class="spritz" cx="${x}" cy="${y}" r="${r}" fill="${farbe}" style="--x:${dx}px;--y:${dy}px;--d:${d}s"/>`;
  const blatt = (x, y, dx, dy, d, farbe) =>
    `<ellipse class="spritz" cx="${x}" cy="${y}" rx="4.6" ry="2.8" fill="${farbe}" style="--x:${dx}px;--y:${dy}px;--d:${d}s"/>`;
  const stern = (x, y) =>
    `<path class="stern" d="M${x},${y - 6} l1.8,4 4.4,.4 -3.3,2.9 1,4.3 -3.9,-2.3 -3.9,2.3 1,-4.3 -3.3,-2.9 4.4,-.4 Z" fill="#FFD43B"/>`;
  const blase = (r, dx, dy, d) =>
    `<circle class="blase" cx="80" cy="62" r="${r}" fill="rgba(190,235,255,.35)" stroke="#E6F8FF" stroke-width="1.3" style="--x:${dx}px;--y:${dy}px;--d:${d}s"/>`;
  const wolke = (x, y) =>
    `<g transform="translate(${x} ${y})" fill="#5A6275"><circle cx="-13" cy="3" r="8"/><circle cx="0" cy="-2" r="11"/><circle cx="13" cy="3" r="8"/><rect x="-20" y="2" width="40" height="9" rx="4.5"/></g>`;
  const blitz = (x, y) => `<path class="blitz" transform="translate(${x} ${y})" d="M4,0 L-9,34 L0,34 L-7,66 L15,24 L5,24 L12,0 Z" fill="#FFE03B" stroke="#F0A800" stroke-width="1"/>`;

  const schwade = (x, y, b, h, deckung, t, d) =>
    `<rect class="schwade" x="${x}" y="${y}" width="${b}" height="${h}" rx="${h / 2}" fill="#EDF2F6" opacity="${deckung}" style="--t:${t}s;--d:${d}s"/>`;

  const SCHNEEMANN = `<g transform="translate(-6 0)">
    <circle class="sm sm1" cx="0" cy="111" r="15" fill="#fff" stroke="#c3d3e3"/>
    <circle class="sm sm2" cx="0" cy="88" r="11.5" fill="#fff" stroke="#c3d3e3"/>
    <circle class="sm sm3" cx="0" cy="70" r="9" fill="#fff" stroke="#c3d3e3"/>
    <g class="sm sm4"><rect x="-7" y="49" width="14" height="12" fill="#2b3440"/><rect x="-11" y="60" width="22" height="3.5" rx="1.7" fill="#2b3440"/><rect x="-7" y="56" width="14" height="3" fill="${ROT}"/>
      <circle cx="-2" cy="68" r="1.4" fill="#222"/><circle cx="5" cy="68" r="1.4" fill="#222"/><path d="M2,70.5 L13,72.5 L2,74 Z" fill="#FF8A1F"/>
      <circle cx="2" cy="85" r="1.5" fill="#222"/><circle cx="2" cy="91" r="1.5" fill="#222"/></g></g>`;
  const BLUME = `<g transform="translate(-5 0)">
    <g class="sm sm2"><path d="M0,126 V92" stroke="#2E8B4A" stroke-width="3.4" stroke-linecap="round"/><path d="M0,116 Q-12,114 -13,104 Q-2,105 0,116 Z M0,110 Q11,108 12,99 Q2,99 0,110 Z" fill="#3DAA5C"/></g>
    <g class="sm sm3"><g fill="#FF6FA3"><circle cx="0" cy="77" r="6.5"/><circle cx="9" cy="83.5" r="6.5"/><circle cx="5.6" cy="94" r="6.5"/><circle cx="-5.6" cy="94" r="6.5"/><circle cx="-9" cy="83.5" r="6.5"/></g><circle cx="0" cy="87" r="5.5" fill="#FFD43B"/></g></g>`;

  const IGLU = `<g transform="translate(-4 0)" stroke="#8FBAD3" stroke-width="1.600" fill="#F3FAFF">
    <g class="sm sm1"><path d="M-46,126 Q-46,111 -43,104 H15 Q18,111 18,126 Z"/><path d="M-45,115 H17 M-32,126 V115 M-14,126 V115 M-24,115 V104 M-4,115 V104"/></g>
    <g class="sm sm2"><path d="M-43,104 Q-39,91 -29,84 H1 Q11,91 15,104 Z"/><path d="M-37,94 H9 M-30,104 V94 M-14,104 V94 M2,104 V94 M-22,94 V84 M-6,94 V84"/></g>
    <g class="sm sm3"><path d="M-29,84 Q-14,69 1,84 Z"/></g>
    <g class="sm sm4"><path d="M-6,126 V113 Q5,97 16,113 V126 Z"/><path d="M-1,126 V115 Q5,106 11,115 V126 Z" fill="#2B4A63"/></g></g>`;

  const SANDBURG = `<g transform="translate(-4 0)">
    <path class="sm sm1" d="M-22,126 Q-18,110 0,110 Q18,110 22,126 Z" fill="#D9AE62" stroke="#B98B42"/>
    <path class="sm sm2" d="M-14,112 V94 h5 v4 h5 v-4 h8 v4 h5 v-4 h5 V112 Z" fill="#E6BF76" stroke="#B98B42"/>
    <path class="sm sm3" d="M-7,97 V80 h4 v3 h6 v-3 h4 V97 Z" fill="#E6BF76" stroke="#B98B42"/>
    <g class="sm sm4"><path d="M0,82 V62" stroke="#7a5a2b" stroke-width="2"/><path d="M0,62 L14,67 L0,72 Z" fill="${ROT}"/><path d="M-4,125 V117 q4,-5 8,0 V125 Z" fill="#8a6225"/></g></g>`;

  // ================= Aktionen =================
  // geht: läuft dabei durch, sonst bleibt er stehen (dauer in ms)
  // hinten/vorn: vor bzw. hinter dem Männchen · innenHinten/innenVorn: bewegt sich mit ihm mit
  const FUER_ALLE = [
    { id: "laufen", n: "Laufen", geht: true },
    { id: "winken", n: "Winken", dauer: 3000 },
    { id: "gucken", n: "Umschauen", dauer: 3600 },
  ];

  const EIGENE = {
    heiss: [
      { id: "ball", n: "Wasserball", dauer: 5000,
        vorn: `<g class="ball"><g transform="translate(86 68)"><g class="dreh"><circle r="11.5" fill="#fff"/><path d="M0,0 L0,-11.5 A11.5,11.5 0 0 1 10,-5.7 Z M0,0 L10,5.7 A11.5,11.5 0 0 1 0,11.5 Z M0,0 L-10,5.7 A11.5,11.5 0 0 1 -10,-5.7 Z" fill="${ROT}"/><path d="M0,0 L-10,5.7 A11.5,11.5 0 0 0 0,11.5 Z" fill="#2F80ED"/><circle r="2.5" fill="${GELB}"/></g></g></g>` },
      { id: "schirm", n: "Sonnenschirm", geht: true, innenVorn: schirm("#FF6B4A", "#FFF3D6") },
      { id: "eis", n: "Eis essen", dauer: 4500,
        innenVorn: `<path d="M69,63 H81 L75,80 Z" fill="#D9974A"/><circle cx="75" cy="60" r="7" fill="#FF8FB1"/><circle cx="75" cy="51" r="6" fill="#FFF3D6"/>` },
      { id: "reifen", n: "Schwimmreifen", geht: true,
        innenHinten: `<path d="M24,93 A25,8 0 0 1 74,93" stroke="#F0B400" stroke-width="9" fill="none"/>`,
        innenVorn: `<path d="M24,92 A25,9 0 0 0 74,92" stroke="${GELB}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M74,92 Q76,80 80,76" stroke="${GELB}" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="82" cy="73" r="7.5" fill="${GELB}"/><path d="M88,71 L97,74 L88,77 Z" fill="#FF8A1F"/><circle cx="84" cy="71" r="1.5" fill="#222"/>` },
      { id: "sandburg", n: "Sandburg bauen", dauer: 5600, bleibt: SANDBURG },
    ],
    mild: [
      { id: "blasen", n: "Seifenblasen", dauer: 5000,
        innenVorn: `<path d="M74,78 L77,68" stroke="#E14B8A" stroke-width="2.4" stroke-linecap="round"/><circle cx="78" cy="63" r="4.6" fill="rgba(190,235,255,.4)" stroke="#E14B8A" stroke-width="2.2"/>`,
        vorn: blase(5, 34, -28, 0) + blase(7.5, 48, -44, -0.6) + blase(4, 58, -14, -1.2) + blase(6, 26, -52, -1.8) + blase(4.5, 66, -34, -2.2) },
      { id: "fussball", n: "Fußball", geht: true,
        vorn: `<g class="dribbel"><g transform="translate(80 117)"><g class="dreh"><circle r="9" fill="#fff" stroke="#333" stroke-width="1"/><path d="M0,-4 L3.8,-1.2 2.4,3.2 -2.4,3.2 -3.8,-1.2 Z" fill="#222"/><path d="M0,-9 V-4 M8.5,-2.8 L3.8,-1.2 M5.3,7.3 L2.4,3.2 M-5.3,7.3 L-2.4,3.2 M-8.5,-2.8 L-3.8,-1.2" stroke="#222" stroke-width="1.6"/></g></g></g>` },
      { id: "giessen", n: "Blume gießen", dauer: 5600, bleibt: BLUME,
        innenVorn: `<g transform="rotate(28 76 76)"><path d="M71,80 Q80,68 89,80" stroke="#1F7FA8" stroke-width="3" fill="none"/><rect x="69" y="79" width="22" height="17" rx="3" fill="#2AA5D8"/><path d="M90,92 L103,80" stroke="#2AA5D8" stroke-width="4.5" stroke-linecap="round"/><path d="M99,76 L107,84" stroke="#1F7FA8" stroke-width="3.5" stroke-linecap="round"/></g>
          <g class="giess"><circle cx="99" cy="94" r="2" fill="#4FC3F7"/><circle cx="104" cy="94" r="2" fill="#4FC3F7" style="animation-delay:-.2s"/><circle cx="101" cy="94" r="2" fill="#4FC3F7" style="animation-delay:-.4s"/></g>` },
      { id: "huepfen", n: "Hüpfen", geht: true },
      { id: "skateboard", n: "Skateboard", geht: true, tempo: 1.9,
        hinten: `<path d="M20,112 Q24,117 30,117 H74 Q80,117 84,112" stroke="#E14B8A" stroke-width="4.5" fill="none" stroke-linecap="round"/><g fill="${GELB}" stroke="#333" stroke-width="1"><circle cx="34" cy="123" r="4"/><circle cx="70" cy="123" r="4"/></g>` },
    ],
    eiskalt: [
      { id: "iglu", n: "Iglu bauen", dauer: 5600, bleibt: IGLU },
      { id: "eisbaer", n: "Eisbär jagt ihn", geht: true, tempo: 2.2, mund: "o",
        hinten: `<g class="baer"><g transform="translate(-60 106)"><g class="bein h">${linie(15, "#DCE3E8", 11)}</g></g><g transform="translate(-32 106)"><g class="bein">${linie(15, "#DCE3E8", 11)}</g></g>
          <circle cx="-73" cy="92" r="4.500" fill="#F8F7F2"/><ellipse cx="-47" cy="97" rx="27" ry="17" fill="#F8F7F2"/><g transform="translate(-66 106)"><g class="bein">${linie(15, "#F8F7F2", 12)}</g></g><g transform="translate(-27 106)"><g class="bein h">${linie(15, "#F8F7F2", 12)}</g></g>
          <circle cx="-27" cy="70" r="5" fill="#F8F7F2"/><circle cx="-27" cy="70" r="2.400" fill="#D9B9B9"/><circle cx="-19" cy="81" r="14" fill="#F8F7F2"/><path d="M-10,88 L4,88 L-2,97 Q-9,98 -13,92 Z" fill="#A63A3F"/><path d="M-6,88 l2,4 2,-4 M0,88 l1.500,3.500 1.500,-3.500" fill="#fff"/><ellipse cx="-5" cy="83" rx="10" ry="6" fill="#F8F7F2"/><ellipse cx="4" cy="80.500" rx="3" ry="2.500" fill="#222"/><circle cx="-14" cy="77" r="2" fill="#222"/><path d="M-18,72 L-11,74.500" stroke="#222" stroke-width="1.800" stroke-linecap="round"/></g>` },
      { id: "eisblock", n: "Eingefroren", dauer: 5000,
        vorn: `<g class="block"><path d="M20,126 L18,34 L30,20 L70,17 L84,31 L82,126 Z" fill="#A9E1FA" opacity=".6"/><path d="M20,126 L18,34 L30,20 L70,17 L84,31 L82,126 Z M18,34 L70,33 L84,31 M70,33 L70,126" stroke="#fff" stroke-width="2" fill="none" opacity=".9"/><path d="M27,44 L27,74 M34,44 L34,58" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>` +
          [[28, 40, -34, -12], [40, 26, -14, -26], [66, 26, 16, -26], [80, 44, 34, -12], [24, 90, -36, 14], [80, 92, 36, 14]].map(([x, y, dx, dy]) => `<path class="scherbe" d="M${x},${y} l9,3 -3,10 -9,-5 Z" fill="#C9EEFF" stroke="#fff" style="--x:${dx}px;--y:${dy}px"/>`).join("") },
      { id: "pinguin", n: "Mit dem Pinguin", geht: true, tempo: 0.8,
        vorn: `<g class="pingu"><ellipse cx="99" cy="124" rx="6" ry="3" fill="#FF9A2E"/><ellipse cx="110" cy="124" rx="6" ry="3" fill="#FF9A2E"/><ellipse cx="104" cy="104" rx="14" ry="20" fill="#25303D"/><ellipse cx="108" cy="107" rx="9" ry="15.500" fill="#fff"/><circle cx="105" cy="82" r="10.500" fill="#25303D"/><ellipse cx="109" cy="84" rx="6" ry="6.500" fill="#fff"/><circle cx="110" cy="81" r="1.700" fill="#111"/><path d="M114,83 L123,86 L114,88.500 Z" fill="#FF9A2E"/><path d="M96,92 Q105,97 114,92" stroke="${GELB}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M96,99 Q88,106 87,115" stroke="#25303D" stroke-width="6" stroke-linecap="round" fill="none"/></g>` },
      { id: "angeln", n: "Eisangeln", dauer: 5000,
        vorn: `<ellipse cx="108" cy="124" rx="19" ry="4.500" fill="#fff"/><ellipse cx="108" cy="124" rx="14" ry="3" fill="#17496B"/><path d="M108,50 V122" stroke="#fff" stroke-width="1.200"/><g class="fisch"><g class="zappel"><path d="M108,76 Q117,86 109,99 L115,107 H101 L107,99 Q99,86 108,76 Z" fill="#FF8A3D"/><path d="M103,90 H113 M104,95 H112" stroke="#fff" stroke-width="2"/><circle cx="110" cy="83" r="1.500" fill="#222"/></g></g>`,
        innenVorn: `<path d="M68,84 L108,50" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>` },
    ],
    kalt: [
      { id: "tee", n: "Heißer Tee", dauer: 4500,
        innenVorn: `<path d="M80,64 q8,0 7,6 q-1,5 -8,4" stroke="#3E8E7E" stroke-width="2.6" fill="none"/><rect x="68" y="60" width="13" height="17" rx="2.5" fill="#4DB6A0"/><rect x="68" y="66" width="13" height="3" fill="#fff"/><g fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path class="dampf" d="M72,56 q-4,-5 0,-9 q4,-4 0,-9"/><path class="dampf" style="animation-delay:-.7s" d="M78,56 q-4,-5 0,-9 q4,-4 0,-9"/></g>` },
      { id: "haende", n: "Hände reiben", dauer: 3800,
        vorn: `<g fill="#fff"><circle class="hauch" cx="75" cy="65" r="4"/><circle class="hauch" cx="75" cy="65" r="5" style="animation-delay:-.5s"/><circle class="hauch" cx="75" cy="65" r="3.4" style="animation-delay:-1s"/></g>` },
      { id: "laub", n: "Laub kicken", dauer: 4400,
        vorn: `<g><ellipse cx="86" cy="123" rx="19" ry="5" fill="#C8641E"/><ellipse cx="78" cy="119" rx="8" ry="4" fill="#E39A2D"/><ellipse cx="92" cy="118" rx="8" ry="4" fill="#B5432A"/><ellipse cx="85" cy="115" rx="6" ry="3.4" fill="#E8B93A"/></g>` +
          blatt(82, 116, 16, -44, 0, "#E39A2D") + blatt(86, 116, 32, -34, 0, "#B5432A") + blatt(90, 116, 44, -20, 0, "#E8B93A") + blatt(80, 116, 4, -54, 0, "#C8641E") + blatt(88, 116, 26, -58, 0, "#E8B93A") },
      { id: "joggen", n: "Joggen", geht: true, tempo: 1.7,
        vorn: `<g fill="#fff"><circle class="hauch" cx="75" cy="65" r="4"/><circle class="hauch" cx="75" cy="65" r="3.2" style="animation-delay:-.7s"/></g>` },
      { id: "vogel", n: "Vogel füttern", dauer: 5000,
        vorn: `<g class="kruemel" fill="#E8C27A"><circle cx="80" cy="80" r="1.8"/><circle cx="84" cy="82" r="1.8"/><circle cx="78" cy="84" r="1.8"/></g><g class="vogel"><path d="M112,124 v-6 M117,124 v-6" stroke="#8a5a2b" stroke-width="1.6"/><g class="picken"><path d="M124,108 L137,103 L128,115 Z" fill="#6B5344"/><ellipse cx="115" cy="111" rx="12" ry="8.5" fill="#7D6250"/><ellipse cx="110" cy="113" rx="7.5" ry="6" fill="#E8602C"/><circle cx="105" cy="103" r="6.5" fill="#7D6250"/><ellipse cx="102.500" cy="105" rx="4" ry="3.800" fill="#E8602C"/><path d="M99,102 L93,104 L99,105.500 Z" fill="#333"/><circle cx="103" cy="101.500" r="1.200" fill="#111"/></g></g>` },
    ],
    regen: [
      { id: "schirm", n: "Regenschirm", geht: true, ohneHut: true, innenVorn: schirm(ROT, "#FF7A6B") },
      { id: "pfuetze", n: "Pfütze springen", dauer: 4500,
        hinten: `<ellipse cx="51" cy="125" rx="36" ry="5" fill="#7CC4F0"/><ellipse cx="44" cy="124" rx="16" ry="1.8" fill="#C4E8FF"/>`,
        vorn: tropfen(34, 122, -24, -26) + tropfen(28, 123, -32, -12) + tropfen(42, 122, -10, -34) + tropfen(60, 122, 10, -34) + tropfen(68, 122, 24, -26) + tropfen(74, 123, 32, -12) },
      { id: "boot", n: "Papierboot", dauer: 5000,
        vorn: `<ellipse cx="104" cy="124" rx="36" ry="5" fill="#7CC4F0"/><ellipse cx="96" cy="123" rx="18" ry="1.6" fill="#C4E8FF"/><g class="boot"><g transform="translate(82 113)"><path d="M0,-13 L9,1 H-9 Z" fill="#fff" stroke="#b9c6d2" stroke-width="1"/><path d="M-15,-1 H15 L9,9 H-9 Z" fill="#F4F8FB" stroke="#b9c6d2" stroke-width="1"/></g></g>` },
      { id: "schuetteln", n: "Schütteln", dauer: 2800,
        vorn: tropfen(30, 45, -30, -16) + tropfen(28, 60, -34, 4, -0.2) + tropfen(34, 85, -30, 10, -0.35) + tropfen(48, 30, -4, -26, -0.1) + tropfen(66, 45, 30, -16, -0.3) + tropfen(68, 60, 34, 4, -0.15) + tropfen(64, 85, 30, 10, -0.45) },
      { id: "frosch", n: "Mit Frosch hüpfen", geht: true,
        vorn: `<g class="frosch"><ellipse cx="102" cy="115" rx="13" ry="8.500" fill="#4CAF50"/><ellipse cx="105" cy="118" rx="8" ry="4.500" fill="#C5E8A8"/><circle cx="105" cy="105" r="4.600" fill="#4CAF50"/><circle cx="112" cy="106" r="4.600" fill="#4CAF50"/><circle cx="106" cy="104.500" r="2.600" fill="#fff"/><circle cx="113" cy="105.500" r="2.600" fill="#fff"/><circle cx="106.800" cy="104.500" r="1.300" fill="#111"/><circle cx="113.800" cy="105.500" r="1.300" fill="#111"/><path d="M106,113 Q111,115.500 115,112" stroke="#20602a" stroke-width="1.500" fill="none"/><path d="M92,116 Q84,120 90,124 H98 M110,121 L114,125" stroke="#3B8E40" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` },
    ],
    gewitter: [
      { id: "umklappen", n: "Schirm klappt um", dauer: 4800, wolkeX: 16,
        innenVorn: `${schirmStock}<g class="heil">${schirmDach("#4C7BD9", "#7FA4EE")}</g><path class="kaputt" d="M24,-2 Q36,27 63,27 Q90,26 101,-3 Q92,3 84,-4 Q74,3 63,-4 Q52,3 43,-4 Q34,4 24,-2 Z" fill="#4C7BD9"/>` },
      { id: "schreck", n: "Blitz-Schreck", dauer: 4000, mund: "o" },
      { id: "rennen", n: "Wegrennen", geht: true, tempo: 2.3, mund: "o" },
      { id: "ducken", n: "Ducken", dauer: 4000, auge: "zu" },
      { id: "wolke", n: "Wolke verfolgt ihn", geht: true, auge: "zu", mund: "sauer", eigeneWolke: true,
        vorn: `<g class="mitwolke"><path class="blitz" transform="translate(80 16) scale(.8)" d="M4,0 L-9,34 L0,34 L-7,66 L15,24 L5,24 L12,0 Z" fill="#FFE03B"/>${wolke(48, 10)}<circle cx="43" cy="11" r="1.600" fill="#fff"/><circle cx="54" cy="11" r="1.600" fill="#fff"/><path d="M44,17 q5,-3 9,0" stroke="#fff" stroke-width="1.500" fill="none"/></g>` },
    ],
    schnee: [
      { id: "schlitten", n: "Schlitten fahren", geht: true, tempo: 2.2,
        hinten: `<path d="M22,125 H80 Q94,124 90,111" stroke="#C0392B" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34,117 V125 M70,117 V125" stroke="#8a5a2b" stroke-width="3"/><rect x="24" y="114" width="62" height="5" rx="2.5" fill="#B97A3D"/>`,
        vorn: tropfen(22, 124, -26, -16, 0, "#fff") + tropfen(22, 124, -34, -7, -0.17, "#fff") + tropfen(22, 124, -20, -24, -0.33, "#fff") },
      { id: "schneemann", n: "Schneemann bauen", dauer: 5600, bleibt: SCHNEEMANN },
      { id: "schneeball", n: "Schneeball werfen", dauer: 4500,
        vorn: `<circle class="wurf" cx="80" cy="74" r="6" fill="#fff" stroke="#c3d3e3"/>` },
      { id: "rutsch", n: "Ausrutschen", dauer: 4000,
        hinten: `<ellipse cx="52" cy="125" rx="34" ry="4" fill="#BDE6FA"/><path d="M34,124 h14 M56,126 h12" stroke="#fff" stroke-width="1.4"/>`,
        vorn: `<g class="sterne">${stern(-8, 66)}${stern(10, 60)}${stern(27, 68)}</g>` },
      { id: "ski", n: "Ski fahren", geht: true, tempo: 2.1,
        hinten: `<path d="M12,125.500 H86 Q95,125 98,118" stroke="#E5383B" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M6,122.500 H80 Q89,122 92,115" stroke="#B02A2D" stroke-width="3" fill="none" stroke-linecap="round"/>`,
        vorn: tropfen(12, 124, -26, -16, 0, "#fff") + tropfen(12, 124, -34, -7, -0.17, "#fff") + tropfen(12, 124, -20, -24, -0.33, "#fff") },
    ],
    wind: [
      { id: "drachen", n: "Drachen steigen", geht: true,
        innenHinten: `<g class="drachen"><path d="M26,69 Q-10,60 -38,26" stroke="#dfe7ee" stroke-width="1.4" fill="none"/><path d="M-38,46 q-8,6 -2,12 q7,6 -1,12" stroke="#dfe7ee" stroke-width="1.6" fill="none"/><path d="M-46,57 l10,3 -10,4 Z M-44,68 l10,3 -10,4 Z" fill="${GELB}"/><path d="M-38,2 L-20,22 L-38,46 L-56,22 Z" fill="${ROT}"/><path d="M-38,2 L-20,22 H-38 Z M-38,46 L-56,22 H-38 Z" fill="${GELB}"/></g>` },
      { id: "hut", n: "Hut fliegt weg", geht: true, tempo: 1.6, ohneHut: true, mund: "o",
        vorn: `<g class="flughut"><g transform="translate(116 60) scale(.9)"><g class="dreh"><g transform="translate(-48 -34)">${FILZHUT}</g></g></g></g>` },
      { id: "stemmen", n: "Gegen den Wind", geht: true, tempo: 0.45 },
      { id: "pusten", n: "Weggepustet", dauer: 3600, mund: "o" },
      { id: "windrad", n: "Windrad", geht: true,
        innenVorn: `<path d="M74,86 L80,48" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><g transform="translate(80 46)"><g class="dreh"><path d="M0,0 L0,-17 Q13,-15 0,0 Z" fill="${ROT}"/><path d="M0,0 L17,0 Q15,13 0,0 Z" fill="${GELB}"/><path d="M0,0 L0,17 Q-13,15 0,0 Z" fill="#35B36B"/><path d="M0,0 L-17,0 Q-15,-13 0,0 Z" fill="#2F80ED"/><circle r="2.500" fill="#fff"/></g></g>` },
    ],
    nebel: [
      { id: "lampe", n: "Taschenlampe", geht: true,
        innenVorn: `<path class="strahl" d="M88,72 L140,48 V108 L88,81 Z" fill="#FFE98A" opacity=".45"/><rect x="72" y="73" width="13" height="7" rx="2" fill="#39424f"/><path d="M84,73 L90,70 V83 L84,80 Z" fill="#E5383B"/>` },
      { id: "lupe", n: "Detektiv mit Lupe", geht: true, tempo: 0.7,
        innenVorn: `<path d="M73,74 L70,65" stroke="#6b4426" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="54" r="11" fill="#DDF3FF" stroke="#39424f" stroke-width="3"/><circle cx="66" cy="54" r="6.500" fill="#fff"/><circle cx="67.500" cy="54" r="4" fill="#222"/><circle cx="69" cy="52.300" r="1.300" fill="#fff"/>` },
      { id: "tasten", n: "Vorsichtig tasten", geht: true, tempo: 0.5, mund: "o" },
      { id: "laternenpfahl", n: "Autsch, Laterne!", dauer: 4400, mund: "o",
        hinten: `<g class="auftauchen"><circle cx="106" cy="17" r="20" fill="#FFE98A" opacity=".35"/><rect x="103" y="26" width="6" height="99" fill="#39424f"/><rect x="98" y="119" width="16" height="7" rx="2" fill="#39424f"/><path d="M97,26 L100,9 H112 L115,26 Z" fill="#FFE27A" stroke="#39424f" stroke-width="2.500"/><path d="M97,9 L106,2 L115,9 Z" fill="#39424f"/></g>`,
        vorn: `<g class="beule">${stern(30, 26)}${stern(47, 18)}${stern(64, 26)}</g>` },
      { id: "gespenst", n: "Huch, ein Gespenst!", dauer: 4400, mund: "o",
        vorn: `<g class="auftauchen"><g class="geist"><path d="M92,112 V74 Q92,54 109,54 Q126,54 126,74 V112 Q121,105 117.500,112 Q113,105 109,112 Q105,105 100.500,112 Q97,105 92,112 Z" fill="#fff" stroke="#b9c6d2" stroke-width="1.200"/><path d="M93,84 Q82,80 81,70 M125,84 Q135,80 136,70" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="103" cy="73" rx="2.800" ry="4" fill="#222"/><ellipse cx="114" cy="73" rx="2.800" ry="4" fill="#222"/><ellipse cx="108" cy="84" rx="4" ry="5" fill="#222"/></g></g>` },
    ],
    nacht: [
      { id: "laterne", n: "Laterne", geht: true,
        innenVorn: `<path d="M74,79 L95,68" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/><g class="pendel"><path d="M95,68 V78" stroke="#ddd" stroke-width="1.2"/><circle cx="95" cy="88" r="21" fill="#FFD95A" opacity=".28"/><circle cx="95" cy="88" r="10.5" fill="#FF9A2E"/><path d="M95,77.500 Q87,88 95,98.500 Q103,88 95,77.500 Z" fill="#FFE27A"/><rect x="90" y="75.500" width="10" height="3.500" rx="1.500" fill="#8a3d12"/><rect x="90" y="97" width="10" height="3.500" rx="1.500" fill="#8a3d12"/></g>` },
      { id: "gaehnen", n: "Gähnen", dauer: 3600, auge: "zu", mund: "gaehn" },
      { id: "teddy", n: "Teddy", geht: true,
        innenVorn: `<g fill="#A9713F"><circle cx="66" cy="76" r="4"/><circle cx="79" cy="76" r="4"/><circle cx="72.500" cy="82" r="8.500"/><ellipse cx="72" cy="97" rx="9" ry="10"/><circle cx="66" cy="107" r="4.500"/><circle cx="78" cy="107" r="4.500"/></g><ellipse cx="74.500" cy="84.500" rx="4" ry="3" fill="#E2BE92"/><circle cx="74.500" cy="83.300" r="1.300" fill="#222"/><circle cx="70" cy="80" r="1.200" fill="#222"/><circle cx="77" cy="80" r="1.200" fill="#222"/>` },
      { id: "schlafwandeln", n: "Schlafwandeln", geht: true, tempo: 0.6, auge: "zu",
        vorn: `<g fill="#fff" font-family="sans-serif" font-weight="700"><text class="zzz" x="72" y="44" font-size="13">Z</text><text class="zzz" x="82" y="32" font-size="17" style="animation-delay:-.7s">Z</text><text class="zzz" x="95" y="20" font-size="21" style="animation-delay:-1.400s">Z</text></g>` },
      { id: "fernrohr", n: "Sterne gucken", dauer: 4500, mund: "o",
        innenVorn: `<g transform="rotate(-32 66 54)"><rect x="63" y="49.500" width="17" height="9" rx="2" fill="#B8863B"/><rect x="78" y="48" width="19" height="12" rx="2" fill="#D9A650"/><rect x="95" y="46.500" width="4" height="15" rx="1.500" fill="#8a6225"/></g>`,
        vorn: `<g transform="translate(118 8)">${stern(0, 0)}</g>` },
    ],
  };

  const LAGEN = ["heiss", "mild", "kalt", "eiskalt", "regen", "gewitter", "schnee", "wind", "nebel", "nacht"];
  const AKTIONEN = LAGEN.flatMap((w) => [...FUER_ALLE, ...EIGENE[w]].map((a) => ({ ...a, w })));

  // ================= Bewegungen =================
  const CSS = `
  .lauf { position: absolute; left: 0; bottom: 1px; }
  .lauf svg { width: 100%; height: 100%; }
  .links svg { transform: scaleX(-1); }
  .links .zzz { scale: -1 1; }
  svg.f { overflow: visible; display: block; }
  .f .arm { transform: rotate(8deg); }
  .f .arm.h { transform: rotate(-8deg); }
  .f .prop { visibility: hidden; }
  .f.aktion .prop { visibility: visible; }

  .f.geht .bein { animation: bein .26s ease-in-out infinite alternate; }
  .f.geht .bein.h { animation-direction: alternate-reverse; }
  .f.geht .arm { animation: schwing .26s ease-in-out infinite alternate-reverse; }
  .f.geht .arm.h { animation-direction: alternate; }
  .f.geht .koerper { animation: hops .26s ease-in-out infinite alternate; }
  @keyframes bein { from { transform: rotate(-28deg); } to { transform: rotate(28deg); } }
  @keyframes schwing { from { transform: rotate(-32deg); } to { transform: rotate(32deg); } }
  @keyframes hops { to { transform: translateY(-3px); } }
  @keyframes dreh { to { transform: rotate(360deg); } }
  @keyframes zittern { from { transform: translateX(-1px); } to { transform: translateX(1px); } }
  @keyframes weg { 0% { opacity: 1; transform: translate(0, 0); } 100% { opacity: 0; transform: translate(var(--x), var(--y)); } }
  .f .spritz, .f .blase { opacity: 0; }

  /* für jedes Wetter */
  .f.a-winken .arm.v { animation: winken .3s ease-in-out infinite alternate; }
  @keyframes winken { from { transform: rotate(-90deg) scaleY(1.3); } to { transform: rotate(-128deg) scaleY(1.35); } }
  .f.a-gucken .kopf-g { transform-origin: 48px 0; animation: gucken 3.6s infinite; }
  @keyframes gucken { 0%, 22% { transform: none; } 27%, 58% { transform: scaleX(-1); } 63%, 100% { transform: none; } }
  .f.a-gucken .arm.v { animation: spaehen 3.6s infinite; }
  @keyframes spaehen { 0%, 63% { transform: rotate(8deg); } 72%, 94% { transform: rotate(-138deg) scaleY(1.35); } 100% { transform: rotate(8deg); } }

  /* heiß */
  .f.a-schirm .arm.v { animation: none; transform: rotate(-112deg); }
  .f.a-ball .arm.v { animation: schlag .42s ease-out infinite alternate; }
  .f.a-ball .ball { animation: ball .42s ease-out infinite alternate; }
  .f.a-ball .dreh, .f.a-hut .dreh { animation: dreh 1.3s linear infinite; }
  @keyframes schlag { from { transform: rotate(-100deg) scaleY(1.25); } to { transform: rotate(-65deg) scaleY(1.25); } }
  @keyframes ball { from { transform: translateY(0); } to { transform: translateY(-46px); } }
  .f.a-eis .arm.v, .f.a-tee .arm.v, .f.a-blasen .arm.v { transform: rotate(-112deg); }
  .f.a-eis .kopf-g, .f.a-tee .kopf-g { transform-origin: 48px 74px; animation: schleck .5s ease-in-out infinite alternate; }
  .f.a-tee .kopf-g { animation-duration: 1.1s; }
  @keyframes schleck { from { transform: rotate(-3deg); } to { transform: rotate(9deg); } }
  .f.a-reifen .koerper { transform-origin: 49px 122px; animation: watscheln .32s ease-in-out infinite alternate; }
  .f.a-reifen .arm.v { animation: none; transform: rotate(-62deg); }
  .f.a-reifen .arm.h { animation: none; transform: rotate(62deg); }
  @keyframes watscheln { from { transform: rotate(-5deg); } to { transform: rotate(5deg); } }

  /* mild */
  .f.a-blasen .blase { animation: schweb 2.6s ease-out infinite; animation-delay: var(--d); }
  @keyframes schweb { 0% { opacity: 0; transform: translate(0, 0) scale(.3); } 12% { opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x), var(--y)); } }
  .f .blase { transform-box: fill-box; transform-origin: center; }
  .f.a-fussball .dribbel { animation: dribbel .52s ease-out infinite alternate; }
  .f.a-fussball .dreh { animation: dreh .7s linear infinite; }
  @keyframes dribbel { to { transform: translateX(18px); } }
  .f.a-giessen .koerper, .f.a-schneemann .koerper { transform-origin: 49px 0; transform: scaleX(-1); }
  .f.a-giessen .arm.v { transform: rotate(-82deg); }
  .f .giess circle { animation: giess .6s linear infinite; }
  @keyframes giess { from { transform: none; opacity: 1; } to { transform: translate(3px, 28px); opacity: .3; } }
  .f.a-huepfen .koerper { animation: huepf .3s cubic-bezier(.2,.7,.4,1) infinite alternate; }
  .f.a-huepfen .arm.v { animation: flug .3s ease-out infinite alternate; }
  .f.a-huepfen .arm.h { animation: flugh .3s ease-out infinite alternate; }
  .f.a-huepfen .bein { animation-duration: .6s; }
  @keyframes huepf { to { transform: translateY(-20px); } }
  @keyframes flug { from { transform: rotate(-20deg); } to { transform: rotate(-100deg) scaleY(1.15); } }
  @keyframes flugh { from { transform: rotate(20deg); } to { transform: rotate(100deg) scaleY(1.15); } }

  /* kalt */
  .f .dampf { animation: dampf 1.4s ease-out infinite; }
  @keyframes dampf { 0% { opacity: 0; transform: translateY(6px); } 40% { opacity: .85; } 100% { opacity: 0; transform: translateY(-10px); } }
  .f .hauch { opacity: 0; transform-box: fill-box; transform-origin: center; animation: hauch 1.5s ease-out infinite; }
  @keyframes hauch { 0% { opacity: .85; transform: scale(.4); } 100% { opacity: 0; transform: translate(26px, -8px) scale(1.7); } }
  .f.a-haende .koerper { animation: zittern .08s linear infinite alternate; }
  .f.a-haende .arm.v { animation: reiben .13s linear infinite alternate; }
  .f.a-haende .arm.h { animation: reiben .13s linear infinite alternate-reverse; }
  @keyframes reiben { from { transform: rotate(-58deg); } to { transform: rotate(-78deg) scaleY(1.1); } }
  .f.a-laub .bein.v { animation: kick 1.1s infinite; }
  .f.a-laub .koerper { transform-origin: 45px 122px; animation: lehn 1.1s infinite; }
  .f.a-laub .arm.v { animation: flugh 1.1s ease-in-out infinite; }
  .f.a-laub .arm.h { transform: rotate(50deg); }
  .f.a-laub .spritz { animation: blattflug 1.1s ease-out infinite; }
  @keyframes kick { 0%, 100% { transform: rotate(25deg); } 25% { transform: rotate(-65deg); } 55% { transform: rotate(-20deg); } }
  @keyframes lehn { 0%, 100% { transform: rotate(3deg); } 25% { transform: rotate(-9deg); } }
  @keyframes blattflug { 0%, 14% { opacity: 0; transform: translate(0, 0); } 18% { opacity: 1; } 60% { opacity: 1; transform: translate(var(--x), var(--y)) rotate(8deg); } 100% { opacity: 0; transform: translate(calc(var(--x) * 1.4), 6px); } }
  .f.a-joggen .bein, .f.a-joggen .arm { animation-duration: .17s; }
  .f.a-joggen .arm { animation-name: joggen; }
  .f.a-joggen .koerper { transform-origin: 49px 122px; animation: jogg .17s ease-out infinite alternate; }
  @keyframes joggen { from { transform: rotate(-75deg); } to { transform: rotate(35deg); } }
  @keyframes jogg { from { transform: rotate(6deg); } to { transform: rotate(6deg) translateY(-7px); } }

  /* Regen */
  .f.a-pfuetze .koerper { animation: sprung .9s infinite; }
  .f.a-pfuetze .arm.v { animation: hoch .9s infinite; }
  .f.a-pfuetze .arm.h { animation: hochh .9s infinite; }
  .f.a-pfuetze .bein.v { animation: huckv .9s infinite; }
  .f.a-pfuetze .bein.h { animation: huckh .9s infinite; }
  .f.a-pfuetze .spritz { animation: spritz .9s ease-out infinite; }
  @keyframes sprung { 0%, 100% { transform: translateY(0); animation-timing-function: cubic-bezier(.2,.7,.4,1); } 50% { transform: translateY(-26px); animation-timing-function: cubic-bezier(.6,0,.8,.3); } }
  @keyframes hoch { 0%, 100% { transform: rotate(-35deg); } 50% { transform: rotate(-105deg) scaleY(1.2); } }
  @keyframes hochh { 0%, 100% { transform: rotate(35deg); } 50% { transform: rotate(105deg) scaleY(1.2); } }
  @keyframes huckv { 0%, 100% { transform: none; } 50% { transform: rotate(-30deg); } }
  @keyframes huckh { 0%, 100% { transform: none; } 50% { transform: rotate(25deg); } }
  @keyframes spritz { 0% { opacity: 1; transform: translate(0, 0); } 45% { opacity: .9; transform: translate(var(--x), var(--y)); } 70%, 100% { opacity: 0; transform: translate(calc(var(--x) * 1.3), 2px); } }
  .f.a-boot .boot { animation: boot 5s ease-in-out both infinite; }
  .f.a-boot .boot > g > path { transform-box: view-box; transform-origin: 0 5px; animation: schaukeln .6s ease-in-out infinite alternate; }
  .f.a-boot .arm.v { animation: zeigen 5s infinite; }
  .f.a-boot .koerper { transform-origin: 49px 122px; animation: buecken 5s infinite; }
  @keyframes boot { 0%, 15% { transform: none; } 90%, 100% { transform: translateX(38px); } }
  @keyframes schaukeln { from { transform: rotate(-6deg); } to { transform: rotate(6deg); } }
  @keyframes buecken { 0%, 14% { transform: rotate(16deg); } 26%, 100% { transform: none; } }
  @keyframes zeigen { 0%, 12% { transform: rotate(-60deg) scaleY(1.2); } 28%, 50% { transform: rotate(-80deg) scaleY(1.2); } 58% { transform: rotate(-125deg) scaleY(1.3); } 66% { transform: rotate(-95deg) scaleY(1.3); } 74% { transform: rotate(-125deg) scaleY(1.3); } 82% { transform: rotate(-95deg) scaleY(1.3); } 100% { transform: rotate(-60deg); } }
  .f.a-schuetteln .koerper { transform-origin: 49px 122px; animation: schuettel .09s linear infinite alternate; }
  .f.a-schuetteln .arm.v { transform: rotate(-50deg); }
  .f.a-schuetteln .arm.h { transform: rotate(50deg); }
  .f.a-schuetteln .spritz { animation: weg .55s ease-out infinite; animation-delay: var(--d); }
  @keyframes schuettel { from { transform: rotate(-6deg); } to { transform: rotate(6deg); } }

  /* Gewitter */
  .f.a-umklappen .arm.v { transform: rotate(-112deg); }
  .f.a-umklappen .arm.h { animation: rudern .2s linear infinite alternate; }
  .f.a-umklappen .koerper { transform-origin: 49px 122px; animation: boee 2.4s infinite; }
  .f.a-umklappen .heil { animation: heil 2.4s infinite; }
  .f.a-umklappen .kaputt { animation: kaputt 2.4s infinite; }
  @keyframes boee { 0%, 38% { transform: rotate(5deg); } 46% { transform: rotate(-15deg); } 60% { transform: rotate(-7deg); } 74% { transform: rotate(-13deg); } 92%, 100% { transform: rotate(5deg); } }
  @keyframes heil { 0%, 42% { opacity: 1; } 43%, 90% { opacity: 0; } 91%, 100% { opacity: 1; } }
  @keyframes kaputt { 0%, 42% { opacity: 0; } 43%, 90% { opacity: 1; } 91%, 100% { opacity: 0; } }
  .f .blitz { opacity: 0; animation: blitz 2s infinite; }
  @keyframes blitz { 0%, 19% { opacity: 0; } 20%, 26% { opacity: 1; } 28% { opacity: .1; } 31%, 38% { opacity: 1; } 46%, 100% { opacity: 0; } }
  .f.a-schreck .koerper { animation: schreck 2s infinite; }
  .f.a-schreck .arm.v { animation: schreckv 2s infinite; }
  .f.a-schreck .arm.h { animation: schreckh 2s infinite; }
  @keyframes schreck { 0%, 20% { transform: none; } 30% { transform: translate(-8px, -24px); } 40%, 88% { transform: translate(-12px, 0); } 100% { transform: none; } }
  @keyframes schreckv { 0%, 20% { transform: rotate(8deg); } 28%, 60% { transform: rotate(-115deg) scaleY(1.3); } 80%, 100% { transform: rotate(8deg); } }
  @keyframes schreckh { 0%, 20% { transform: rotate(-8deg); } 28%, 60% { transform: rotate(115deg) scaleY(1.3); } 80%, 100% { transform: rotate(-8deg); } }
  .f.a-rennen .bein { animation-duration: .13s; }
  .f.a-rennen .koerper { transform-origin: 49px 122px; animation: jogg .13s ease-out infinite alternate; }
  .f.a-rennen .arm.v { animation: rudern .13s linear infinite alternate; }
  .f.a-rennen .arm.h { animation: rudernh .13s linear infinite alternate; }
  @keyframes rudern { from { transform: rotate(-130deg) scaleY(1.2); } to { transform: rotate(-60deg) scaleY(1.2); } }
  @keyframes rudernh { from { transform: rotate(130deg) scaleY(1.2); } to { transform: rotate(70deg) scaleY(1.2); } }
  .f.a-ducken .koerper { transform-origin: 49px 124px; animation: ducken .1s linear infinite alternate; }
  .f.a-ducken .arm.v { transform: rotate(-150deg) scaleY(1.45); }
  .f.a-ducken .arm.h { transform: rotate(150deg) scaleY(1.45); }
  @keyframes ducken { from { transform: translateX(-1px) scale(1.06, .7); } to { transform: translateX(1px) scale(1.06, .7); } }

  /* Schnee */
  .f.a-schlitten .koerper { animation: ruckel .16s ease-in-out infinite alternate; }
  .f.a-schlitten .bein.v { animation: none; transform: rotate(-80deg); }
  .f.a-schlitten .bein.h { animation: none; transform: rotate(-70deg); }
  .f.a-schlitten .arm.v { animation: winken .3s ease-in-out infinite alternate; }
  .f.a-schlitten .arm.h { animation: none; transform: rotate(-60deg); }
  .f.a-schlitten .spritz { animation: weg .5s ease-out infinite; animation-delay: var(--d); }
  @keyframes ruckel { from { transform: translateY(13px); } to { transform: translateY(11px); } }
  .f.a-schneemann .arm.v { animation: klopf .35s ease-in-out infinite alternate; }
  .f.a-schneemann .arm.h { animation: klopf .35s ease-in-out infinite alternate-reverse; }
  @keyframes klopf { from { transform: rotate(-50deg) scaleY(1.1); } to { transform: rotate(-95deg) scaleY(1.1); } }
  .sm { transform-box: fill-box; transform-origin: 50% 100%; animation: 6s both; }
  .sm1 { animation-name: sm1; } .sm2 { animation-name: sm2; } .sm3 { animation-name: sm3; } .sm4 { animation-name: sm4; }
  @keyframes sm1 { 0%, 6% { transform: scale(0); } 18%, 100% { transform: scale(1); } }
  @keyframes sm2 { 0%, 24% { transform: scale(0); } 36%, 100% { transform: scale(1); } }
  @keyframes sm3 { 0%, 42% { transform: scale(0); } 54%, 100% { transform: scale(1); } }
  @keyframes sm4 { 0%, 60% { transform: translateY(-14px); opacity: 0; } 70%, 100% { transform: none; opacity: 1; } }
  .f.a-schneeball .arm.v { animation: werfen 1.5s infinite; }
  .f.a-schneeball .wurf { animation: wurf 1.5s linear infinite; }
  .f.a-schneeball .koerper { transform-origin: 49px 122px; animation: ausholen 1.5s infinite; }
  @keyframes werfen { 0% { transform: rotate(-200deg) scaleY(1.35); } 38% { transform: rotate(-232deg) scaleY(1.35); } 50%, 75% { transform: rotate(-80deg) scaleY(1.2); } 100% { transform: rotate(-200deg) scaleY(1.35); } }
  @keyframes wurf { 0%, 47% { opacity: 0; transform: none; } 48% { opacity: 1; transform: none; } 65% { transform: translate(42px, -14px); } 85% { opacity: 1; transform: translate(88px, 14px); } 95%, 100% { opacity: 0; transform: translate(108px, 40px); } }
  @keyframes ausholen { 0%, 100% { transform: none; } 38% { transform: rotate(-9deg); } 50% { transform: rotate(9deg); } }
  .f.a-rutsch .koerper { transform-origin: 49px 122px; animation: rutsch 4s infinite; }
  .f.a-rutsch .arm.v { animation: rudern .13s linear 7 alternate; }
  .f.a-rutsch .arm.h { animation: rudern .13s linear 7 alternate-reverse; }
  .f.a-rutsch .bein.v { animation: strampelv 4s infinite; }
  .f.a-rutsch .bein.h { animation: strampelh 4s infinite; }
  .f.a-rutsch .sterne { animation: sterne 4s infinite; }
  @keyframes rutsch { 0%, 100% { transform: none; } 7% { transform: rotate(9deg); } 14% { transform: rotate(-14deg); } 20% { transform: rotate(8deg); } 32% { transform: translate(22px, -17px) rotate(-90deg); } 35% { transform: translate(22px, -22px) rotate(-86deg); } 38%, 74% { transform: translate(22px, -17px) rotate(-90deg); } 90% { transform: none; } }
  @keyframes strampelv { 0%, 20%, 88%, 100% { transform: none; } 32%, 70% { transform: rotate(38deg); } 50% { transform: rotate(8deg); } }
  @keyframes strampelh { 0%, 20%, 88%, 100% { transform: none; } 32%, 70% { transform: rotate(5deg); } 50% { transform: rotate(36deg); } }
  @keyframes sterne { 0%, 36% { opacity: 0; } 40%, 70% { opacity: 1; } 76%, 100% { opacity: 0; } }
  .f .stern { transform-box: fill-box; transform-origin: center; animation: dreh .9s linear infinite; }

  /* Wind */
  .f.a-drachen .arm.h { animation: none; transform: rotate(120deg); }
  .f.a-drachen .drachen { transform-origin: 26px 69px; animation: drachen .8s ease-in-out infinite alternate; }
  @keyframes drachen { from { transform: rotate(-7deg); } to { transform: rotate(5deg); } }
  .f.a-hut .arm.v { animation: greifen .2s linear infinite alternate; }
  .f.a-hut .arm.h { animation: greifen .2s linear infinite alternate-reverse; }
  .f.a-hut .bein { animation-duration: .16s; }
  .f.a-hut .flughut { animation: flughut 1.1s ease-in-out infinite alternate; }
  @keyframes greifen { from { transform: rotate(-80deg) scaleY(1.2); } to { transform: rotate(-105deg) scaleY(1.25); } }
  @keyframes flughut { from { transform: translate(0, 22px); } to { transform: translate(14px, -28px); } }
  .f.a-stemmen .koerper { transform-origin: 49px 122px; animation: stemmen .5s ease-in-out infinite alternate; }
  .f.a-stemmen .bein { animation-duration: .5s; }
  .f.a-stemmen .arm.v { animation: none; transform: rotate(-128deg) scaleY(1.35); }
  .f.a-stemmen .arm.h { animation: none; transform: rotate(45deg); }
  @keyframes stemmen { from { transform: rotate(17deg); } to { transform: rotate(24deg); } }
  .f.a-pusten .koerper { transform-origin: 49px 88px; animation: pusten 3.6s infinite; }
  .f.a-pusten .arm.v { animation: rudern .15s linear infinite alternate; }
  .f.a-pusten .arm.h { animation: rudernh .15s linear infinite alternate; }
  .f.a-pusten .bein { animation: bein .15s linear infinite alternate; }
  .f.a-pusten .bein.h { animation-direction: alternate-reverse; }
  .f.a-pusten .schatten { opacity: 0; }
  @keyframes pusten { 0% { transform: none; } 10% { transform: rotate(-16deg); } 45% { transform: translate(-80px, -8px) rotate(-360deg); } 50% { transform: translate(-84px, 0) rotate(-360deg); } 52%, 58% { transform: translate(-84px, 0); } 92%, 100% { transform: none; } }

  /* Nacht */
  .f.a-laterne .arm.v { animation: none; transform: rotate(-84deg); }
  .f.a-laterne .pendel { transform-origin: 95px 68px; animation: pendel .52s ease-in-out infinite alternate; }
  @keyframes pendel { from { transform: rotate(-11deg); } to { transform: rotate(11deg); } }
  .f .gaehn { transform-box: fill-box; transform-origin: center; animation: gaehnen 3.6s infinite; }
  .f.a-gaehnen .kopf-g { transform-origin: 48px 74px; animation: nicken 3.6s infinite; }
  .f.a-gaehnen .arm.v { animation: streckenv 3.6s infinite; }
  .f.a-gaehnen .arm.h { animation: streckenh 3.6s infinite; }
  @keyframes gaehnen { 0%, 12%, 80%, 100% { transform: scale(.35, .2); } 32%, 62% { transform: scale(1); } }
  @keyframes nicken { 0%, 12%, 100% { transform: rotate(4deg); } 32%, 62% { transform: rotate(-12deg); } }
  @keyframes streckenv { 0%, 12%, 100% { transform: rotate(8deg); } 32%, 62% { transform: rotate(-120deg) scaleY(1.4); } }
  @keyframes streckenh { 0%, 12%, 100% { transform: rotate(-8deg); } 32%, 62% { transform: rotate(120deg) scaleY(1.4); } }
  .f.a-teddy .arm.v { animation: none; transform: rotate(-48deg) scaleY(1.1); }
  .f.a-teddy .arm.h { animation: none; transform: rotate(-60deg); }
  .f.a-schlafwandeln .arm.v { animation: none; transform: rotate(-86deg) scaleY(1.15); }
  .f.a-schlafwandeln .arm.h { animation: none; transform: rotate(-94deg) scaleY(1.3); }
  .f.a-schlafwandeln .bein, .f.a-schlafwandeln .koerper { animation-duration: .45s; }
  .f .zzz { opacity: 0; transform-box: fill-box; transform-origin: center; animation: zzz 2.1s ease-in-out infinite; }
  @keyframes zzz { 0%, 100% { opacity: 0; } 40%, 70% { opacity: .95; } }

  /* Wetter um das Männchen herum */
  /* eiskalt */
  .f.a-eisbaer .bein { animation-duration: .14s; }
  .f.a-eisbaer .koerper { transform-origin: 49px 122px; animation: jogg .14s ease-out infinite alternate; }
  .f.a-eisbaer .arm.v { animation: rudern .14s linear infinite alternate; }
  .f.a-eisbaer .arm.h { animation: rudernh .14s linear infinite alternate; }
  .f .baer { transform-origin: -47px 110px; animation: galopp .28s ease-in-out infinite alternate; }
  @keyframes galopp { from { transform: rotate(-5deg); } to { transform: translate(7px, -4px) rotate(4deg); } }
  .f.a-iglu .koerper { transform-origin: 49px 0; transform: scaleX(-1); }
  .f.a-iglu .arm.v { animation: klopf .35s ease-in-out infinite alternate; }
  .f.a-iglu .arm.h { animation: klopf .35s ease-in-out infinite alternate-reverse; }
  .f.a-eisblock .koerper { animation: bibbern 5s linear infinite; }
  .f.a-eisblock .arm.v { transform: rotate(-60deg); }
  .f.a-eisblock .arm.h { transform: rotate(-42deg); }
  .f .block { transform-origin: 51px 126px; animation: block 5s infinite; }
  .f .scherbe { opacity: 0; transform-box: fill-box; transform-origin: center; animation: scherbe 5s ease-out infinite; }
  @keyframes bibbern { 0%, 2%, 4%, 6%, 8%, 10%, 12%, 14% { transform: translateX(-1.5px); } 1%, 3%, 5%, 7%, 9%, 11%, 13% { transform: translateX(1.5px); } 16%, 74% { transform: none; } 80% { transform: translateY(-14px); } 86%, 100% { transform: none; } }
  @keyframes block { 0%, 12% { transform: scaleY(0); opacity: 1; } 20%, 58% { transform: none; opacity: 1; } 61%, 65%, 69%, 73% { transform: translateX(-2.5px); } 63%, 67%, 71% { transform: translateX(2.5px); } 75% { transform: none; opacity: 1; } 76%, 100% { transform: none; opacity: 0; } }
  @keyframes scherbe { 0%, 75% { opacity: 0; transform: none; } 76% { opacity: 1; } 96%, 100% { opacity: 0; transform: translate(var(--x), var(--y)) rotate(140deg); } }
  .f.a-pinguin .koerper { transform-origin: 49px 122px; animation: watscheln .4s ease-in-out infinite alternate; }
  .f.a-pinguin .arm.v { animation: none; transform: rotate(-42deg); }
  .f.a-pinguin .arm.h { animation: none; transform: rotate(42deg); }
  .f.a-pinguin .bein { animation-duration: .4s; }
  .f .pingu { transform-origin: 104px 125px; animation: watscheln .4s ease-in-out infinite alternate-reverse; }
  .f.a-angeln .arm.v { transform: rotate(-78deg); }
  .f.a-angeln .arm.h { transform: rotate(-62deg); }
  .f .fisch { animation: fisch 5s infinite; }
  .f .zappel { transform-origin: 108px 76px; animation: zappel .16s linear infinite alternate; }
  @keyframes fisch { 0%, 44% { transform: translateY(26px); opacity: 0; } 48% { opacity: 1; } 54% { transform: translateY(-14px); opacity: 1; } 60%, 94% { transform: none; opacity: 1; } 100% { transform: none; opacity: 0; } }
  @keyframes zappel { from { transform: rotate(-13deg); } to { transform: rotate(13deg); } }

  /* Nebel */
  .f .schwade { animation: schwade var(--t) ease-in-out infinite alternate; animation-delay: var(--d); }
  @keyframes schwade { from { transform: translateX(-16px); } to { transform: translateX(16px); } }
  .f.a-lampe .arm.v { animation: none; transform: rotate(-84deg); }
  .f.a-lampe .strahl { transform-origin: 88px 76px; animation: strahl 1.1s ease-in-out infinite alternate; }
  @keyframes strahl { from { transform: rotate(-9deg); } to { transform: rotate(10deg); } }
  .f.a-lupe .arm.v { animation: none; transform: rotate(-108deg); }
  .f.a-lupe .koerper { transform-origin: 49px 122px; animation: suchen .7s ease-in-out infinite alternate; }
  .f.a-lupe .bein { animation-duration: .38s; }
  @keyframes suchen { from { transform: rotate(5deg); } to { transform: rotate(13deg); } }
  .f.a-tasten .arm.v { animation: greifen .5s ease-in-out infinite alternate; }
  .f.a-tasten .arm.h { animation: greifen .5s ease-in-out infinite alternate-reverse; }
  .f.a-tasten .bein, .f.a-tasten .koerper { animation-duration: .5s; }
  .f .auftauchen { animation: auftauchen 4.4s both infinite; }
  @keyframes auftauchen { 0%, 100% { opacity: 0; } 14%, 86% { opacity: 1; } }
  .f.a-laternenpfahl .koerper { transform-origin: 49px 122px; animation: autsch 4.4s infinite; }
  .f.a-laternenpfahl .bein { animation: bein .2s ease-in-out 6 alternate; }
  .f.a-laternenpfahl .bein.h { animation-direction: alternate-reverse; }
  .f.a-laternenpfahl .arm.v { animation: kopfhalten 4.4s infinite; }
  .f .beule { animation: sterne 4.4s infinite; }
  @keyframes autsch { 0% { transform: none; } 26% { transform: translateX(32px); } 31% { transform: translateX(12px) rotate(-17deg); } 40% { transform: translateX(4px) rotate(8deg); } 50% { transform: rotate(-7deg); } 60% { transform: rotate(5deg); } 70%, 100% { transform: none; } }
  @keyframes kopfhalten { 0%, 28% { transform: rotate(8deg); } 38%, 78% { transform: rotate(-150deg) scaleY(1.45); } 90%, 100% { transform: rotate(8deg); } }
  .f.a-gespenst .geist { animation: schweben .7s ease-in-out infinite alternate; }
  .f.a-gespenst .koerper { animation: huch 4.4s infinite; }
  .f.a-gespenst .arm.v { animation: huchv 4.4s infinite; }
  .f.a-gespenst .arm.h { animation: huchh 4.4s infinite; }
  @keyframes schweben { from { transform: translateY(4px); } to { transform: translateY(-6px); } }
  @keyframes huch { 0%, 18% { transform: none; } 23% { transform: translate(-8px, -24px); } 28% { transform: translate(-14px, 0); } 32%, 40%, 48%, 56%, 64%, 72% { transform: translate(-15px, 0); } 36%, 44%, 52%, 60%, 68% { transform: translate(-12px, 0); } 90%, 100% { transform: none; } }
  @keyframes huchv { 0%, 18% { transform: rotate(8deg); } 23%, 70% { transform: rotate(-118deg) scaleY(1.3); } 88%, 100% { transform: rotate(8deg); } }
  @keyframes huchh { 0%, 18% { transform: rotate(-8deg); } 23%, 70% { transform: rotate(118deg) scaleY(1.3); } 88%, 100% { transform: rotate(-8deg); } }

  /* je eine fünfte Aktion */
  .f.a-sandburg .koerper { transform-origin: 49px 122px; transform: scaleX(-1) rotate(14deg); }
  .f.a-sandburg .arm.v { animation: klopf .35s ease-in-out infinite alternate; }
  .f.a-sandburg .arm.h { animation: klopf .35s ease-in-out infinite alternate-reverse; }
  .f.a-skateboard .koerper { transform-origin: 49px 112px; animation: brett .5s ease-in-out infinite alternate; }
  .f.a-skateboard .bein.v { animation: none; transform: rotate(-26deg); }
  .f.a-skateboard .bein.h { animation: none; transform: rotate(26deg); }
  .f.a-skateboard .arm.v { animation: none; transform: rotate(-82deg) scaleY(1.15); }
  .f.a-skateboard .arm.h { animation: none; transform: rotate(82deg) scaleY(1.15); }
  @keyframes brett { from { transform: translateY(-9px) rotate(-5deg); } to { transform: translateY(-9px) rotate(7deg); } }
  .f.a-vogel .arm.v { animation: streuen 1.6s ease-in-out infinite; }
  .f.a-vogel .kruemel { animation: kruemel 1.6s ease-in infinite; }
  .f .picken { transform-origin: 114px 119px; animation: picken 1.6s infinite; }
  @keyframes streuen { 0%, 100% { transform: rotate(-40deg); } 25%, 45% { transform: rotate(-85deg) scaleY(1.15); } }
  @keyframes kruemel { 0%, 24% { opacity: 0; transform: none; } 26% { opacity: 1; } 60%, 90% { opacity: 1; transform: translate(12px, 42px); } 100% { opacity: 0; transform: translate(12px, 42px); } }
  @keyframes picken { 0%, 58%, 68%, 78%, 88%, 100% { transform: none; } 63%, 73%, 83% { transform: rotate(-34deg); } }
  .f.a-frosch .koerper { animation: huepf .3s cubic-bezier(.2,.7,.4,1) infinite alternate; }
  .f.a-frosch .arm.v { animation: flug .3s ease-out infinite alternate; }
  .f.a-frosch .arm.h { animation: flugh .3s ease-out infinite alternate; }
  .f.a-frosch .bein { animation-duration: .6s; }
  .f.a-frosch .frosch { animation: huepf .3s cubic-bezier(.2,.7,.4,1) infinite alternate-reverse; }
  .f.a-wolke .mitwolke { animation: hops .5s ease-in-out infinite alternate; }
  .f.a-wolke .arm { animation-name: stampf; }
  @keyframes stampf { from { transform: rotate(-18deg); } to { transform: rotate(18deg); } }
  .f.a-ski .koerper { transform-origin: 49px 122px; animation: ski .5s ease-in-out infinite alternate; }
  .f.a-ski .bein { animation: none; transform: rotate(-14deg); }
  .f.a-ski .bein.h { animation: none; transform: rotate(-4deg); }
  .f.a-ski .arm.v { animation: stock .5s ease-in-out infinite alternate; }
  .f.a-ski .arm.h { animation: stock .5s ease-in-out infinite alternate; }
  .f.a-ski .spritz { animation: weg .5s ease-out infinite; animation-delay: var(--d); }
  @keyframes ski { from { transform: rotate(3deg); } to { transform: rotate(13deg); } }
  @keyframes stock { from { transform: rotate(-75deg); } to { transform: rotate(35deg); } }
  .f.a-windrad .arm.v { animation: none; transform: rotate(-95deg); }
  .f.a-windrad .dreh { animation: dreh .5s linear infinite; }
  .f.a-fernrohr .koerper { transform-origin: 49px 122px; animation: spaeh 2.2s ease-in-out infinite alternate; }
  .f.a-fernrohr .arm.v { transform: rotate(-138deg) scaleY(1.4); }
  .f.a-fernrohr .arm.h { transform: rotate(-124deg) scaleY(1.4); }
  @keyframes spaeh { from { transform: rotate(-7deg); } to { transform: rotate(0deg); } }

  .f .fall { animation: fall var(--t) linear infinite; animation-delay: var(--d); }
  @keyframes fall { 0% { transform: translate(0, -14px); opacity: 0; } 12%, 85% { opacity: .9; } 100% { transform: translate(var(--w), 124px); opacity: 0; } }
  .f .zug { animation: zug 1.3s linear infinite; animation-delay: var(--d); }
  @keyframes zug { 0% { transform: translateX(50px); opacity: 0; } 25%, 70% { opacity: .75; } 100% { transform: translateX(-110px); opacity: 0; } }
  .f .funkel { animation: funkel 1.6s ease-in-out infinite alternate; animation-delay: var(--d); }
  @keyframes funkel { from { opacity: .15; } to { opacity: 1; } }
  `;

  // ================= Figur zusammensetzen =================
  function wetterteile(w) {
    if (w === "regen" || w === "gewitter" || w === "schnee") {
      return [4, 22, 40, 62, 82, 104, 116]
        .map((x, i) => {
          const anteil = (i * 0.37) % 1;
          return w === "schnee"
            ? `<circle class="fall" cx="${x}" cy="0" r="2.4" fill="#fff" style="--t:3s;--d:${-anteil * 3}s;--w:${i % 2 ? 9 : -9}px"/>`
            : `<line class="fall" x1="${x}" y1="0" x2="${x - 2}" y2="9" stroke="#9ADBFF" stroke-width="2" stroke-linecap="round" style="--t:.8s;--d:${-anteil * 0.8}s;--w:-10px"/>`;
        })
        .join("");
    }
    if (w === "wind") {
      return [22, 48, 74, 104]
        .map((y, i) => `<path class="zug" d="M80,${y} q10,-4 20,0 t20,0" stroke="#E6EEF5" stroke-width="2" fill="none" stroke-linecap="round" style="--d:${-i * 0.47}s"/>`)
        .join("");
    }
    if (w === "nacht") {
      return [[8, 34], [100, 14], [20, 12], [112, 50]]
        .map(([x, y], i) => `<circle class="funkel" cx="${x}" cy="${y}" r="2" fill="#FFF3B0" style="--d:${-i * 0.7}s"/>`)
        .join("");
    }
    return "";
  }

  const kristall = (x, y, r, d) =>
    `<path class="funkel" d="M${x},${y - r} v${2 * r} M${x - r * 0.87},${y - r / 2} l${r * 1.74},${r} M${x - r * 0.87},${y + r / 2} l${r * 1.74},${-r}" stroke="#DDF5FF" stroke-width="1.700" stroke-linecap="round" style="--d:${d}s"/>`;

  // Gehört fest zur Wetterlage und bleibt auch ohne Wettereffekte sichtbar,
  // sonst sähe Gewitter wie Regen aus und Nebel oder Frost wie irgendein Tag.
  function immerHinten(a, aktiv) {
    if (a.w === "gewitter" && !(aktiv && a.eigeneWolke)) {
      return `<g transform="translate(${a.wolkeX || 0} 0)">${blitz(108, 18)}${wolke(110, 14)}</g>`;
    }
    if (a.w === "eiskalt") {
      return `<path d="M-6,126 Q6,120 26,122 T70,121 T108,126 Z" fill="#D3F0FC"/>` + kristall(6, 30, 6, 0) + kristall(98, 16, 5, -0.6) + kristall(24, 10, 4, -1.1) + kristall(116, 48, 5.5, -1.6);
    }
    if (a.w === "nebel") return schwade(-14, 40, 96, 9, 0.4, 5, -1) + schwade(30, 66, 110, 10, 0.35, 6.5, -4);
    return "";
  }
  const immerVorn = (a) =>
    a.w === "nebel"
      ? schwade(-22, 94, 120, 10, 0.42, 5.5, -3) + schwade(6, 108, 124, 11, 0.5, 4.5, -2) + schwade(-18, 119, 150, 9, 0.6, 7, -5)
      : a.w === "eiskalt"
        ? `<g fill="#fff"><circle class="hauch" cx="75" cy="66" r="4"/><circle class="hauch" cx="75" cy="66" r="5" style="animation-delay:-.75s"/></g>`
        : "";

  const AUGE = {
    auf: `<ellipse cx="58.5" cy="53.5" rx="2.5" ry="3.2" fill="#222"/><circle cx="59.3" cy="52.3" r=".9" fill="#fff"/>`,
    zu: `<path d="M54.500,53.500 Q58.500,57 62.500,53.500" stroke="#222" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  };
  const MUND = {
    normal: `<path d="M57,64.5 Q61,68.5 65,64" stroke="#8c3b2a" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    o: `<ellipse cx="61" cy="65.500" rx="3" ry="3.800" fill="#8c3b2a"/>`,
    zaehne: `<rect x="56" y="62.5" width="9" height="5.5" rx="2" fill="#fff" stroke="#8c3b2a" stroke-width="1.3"/><path d="M59,62.5 v5.5 M62,62.5 v5.5 M56,65.2 h9" stroke="#8c3b2a" stroke-width=".7"/>`,
    sauer: `<path d="M57,67.5 Q61,63 65,67" stroke="#8c3b2a" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    gaehn: `<ellipse class="gaehn" cx="60" cy="65" rx="5" ry="6.500" fill="#8c3b2a"/>`,
  };

  // aktiv: Aktion läuft · false: er geht nur dorthin oder weiter
  function figur(a, aktiv, effekte = true) {
    const o = OUTFIT[a.w];
    const klasse = [a.geht || !aktiv ? "geht" : "", aktiv ? `aktion a-${a.id}` : ""].join(" ");
    const auge = o.ohneAuge ? "" : AUGE[(aktiv && a.auge) || "auf"];
    const mund = MUND[(aktiv && a.mund) || o.mund || "normal"];
    const prop = (inhalt) => (aktiv && inhalt ? `<g class="prop">${inhalt}</g>` : "");
    const arm = (x, h) =>
      `<g transform="translate(${x} 80)"><g class="arm ${h ? "h" : "v"}">${linie(20, h ? HAUT2 : HAUT, 7)}${o.aermel ? linie(o.aermelLang || 17, o.aermel, o.aermelBreit || 9) : ""}${(!h && o.armExtra) || ""}<circle cy="22" r="4.8" fill="${o.hand === HAUT && h ? HAUT2 : o.hand}"/></g></g>`;
    const bein = (x, h) =>
      `<g transform="translate(${x} 99)"><g class="bein ${h ? "h" : "v"}">${linie(20, h ? HAUT2 : HAUT, 8)}${linie(o.hoseLang, o.hose, 11)}${o.schuh(h ? HAUT2 : HAUT)}</g></g>`;
    return `<svg class="f ${klasse}" viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg">
      ${immerHinten(a, aktiv)}${effekte ? wetterteile(a.w) : ""}
      <ellipse class="schatten" cx="50" cy="126.5" rx="20" ry="2.6" fill="rgba(0,0,0,.2)"/>
      ${prop(a.hinten)}
      <g class="koerper">
        ${prop(a.innenHinten)}
        ${arm(45, true)}${bein(45, true)}${bein(54, false)}${o.rumpf}
        <g class="kopf-g">
          <circle cx="48" cy="55" r="19" fill="${HAUT}"/><circle cx="67.5" cy="58" r="3.4" fill="${HAUT2}"/>
          ${auge}<circle cx="54" cy="62.5" r="3.4" fill="#F28B82" opacity=".5"/>${mund}
          ${HAARE}<circle cx="41" cy="57" r="4.2" fill="${HAUT2}"/>${o.kopf || ""}${o.hut && !(aktiv && a.ohneHut) ? o.hut : ""}
        </g>
        ${o.kragen || ""}
        ${prop(a.innenVorn)}
        ${arm(54, false)}
      </g>
      ${prop(a.vorn)}${immerVorn(a)}
    </svg>`;
  }
  const bleibendes = (a) => (a.bleibt ? `<svg class="f" viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg">${a.bleibt}</svg>` : "");

  // ================= Ein Auftritt von Rand zu Rand =================
  // abgebrochen(): liefert true, wenn der Auftritt nicht mehr gewünscht ist (nur für die Vorschau)
  async function auftritt(bahn, a, { hoehe = HOEHE, tempo = 80, effekte = true, abgebrochen = () => false } = {}) {
    const faktor = hoehe / HOEHE;
    const breite = (hoehe * 120) / 130;
    const w = bahn.clientWidth;
    const rechts = Math.random() < 0.5;
    const rand = 45 * faktor;
    const von = rechts ? -breite - rand : w + rand;
    const bis = rechts ? w + rand : -breite - rand;
    const halt = w * (0.35 + Math.random() * 0.3) - breite / 2;

    bahn.innerHTML = "";
    const el = document.createElement("div");
    el.className = "lauf" + (rechts ? "" : " links");
    el.style.width = breite + "px";
    el.style.height = hoehe + "px";
    bahn.append(el);
    const gehe = (x1, x2, schnell = 1) =>
      el.animate([{ transform: `translateX(${x1}px)` }, { transform: `translateX(${x2}px)` }], {
        duration: (Math.abs(x2 - x1) / (tempo * faktor * schnell)) * 1000,
        fill: "forwards",
      }).finished;

    if (a.geht) {
      el.innerHTML = figur(a, true, effekte);
      await gehe(von, bis, a.tempo);
      return;
    }
    el.innerHTML = figur(a, false, effekte);
    await gehe(von, halt);
    if (abgebrochen()) return;
    if (a.bleibt) {
      const b = el.cloneNode(false);
      b.innerHTML = bleibendes(a);
      b.style.transform = `translateX(${halt}px)`;
      bahn.prepend(b);
    }
    el.innerHTML = figur(a, true, effekte);
    await new Promise((r) => setTimeout(r, a.dauer));
    if (abgebrochen()) return;
    el.innerHTML = figur(a, false, effekte);
    await gehe(halt, bis);
  }

  // ================= Welches Wetter ist gerade? =================
  const ZUSTAND = {
    lightning: "gewitter", "lightning-rainy": "gewitter",
    snowy: "schnee", "snowy-rainy": "schnee",
    rainy: "regen", pouring: "regen", hail: "regen",
    windy: "wind", "windy-variant": "wind",
    fog: "nebel", "clear-night": "nacht",
  };
  const zahl = (x) => (x === null || x === undefined || x === "" || isNaN(Number(x)) ? null : Number(x));
  const celsius = (wert, einheit) => (wert === null ? null : einheit === "°F" ? ((wert - 32) * 5) / 9 : wert);
  const kmh = (wert, einheit) =>
    wert === null ? null : wert * ({ "m/s": 3.6, mph: 1.609, kn: 1.852, "ft/s": 1.097 }[einheit] || 1);

  function wetterlage(states, cfg) {
    if (cfg.lage && EIGENE[cfg.lage]) return cfg.lage;
    const wetter = states[cfg.wetter];
    const at = (wetter && wetter.attributes) || {};
    const nachZustand = wetter && ZUSTAND[wetter.state];
    // Nachts hat die Nacht immer Vorrang, danach das Wetter, zuletzt die Temperatur
    if (nachZustand === "nacht" || states["sun.sun"]?.state === "below_horizon") return "nacht";
    if (nachZustand) return nachZustand;
    const wind = kmh(zahl(at.wind_speed), at.wind_speed_unit);
    if (wind !== null && wind >= WIND_AB) return "wind";
    const sensor = states[cfg.temperatur];
    const grad =
      celsius(zahl(sensor?.state), sensor?.attributes?.unit_of_measurement) ??
      celsius(zahl(at.temperature), at.temperature_unit);
    if (grad === null) return "mild";
    if (grad < EISKALT_UNTER) return "eiskalt";
    return grad >= HEISS_AB ? "heiss" : grad < KALT_UNTER ? "kalt" : "mild";
  }

  // ================= Ablauf in Home Assistant =================
  let config = null;
  let bahn = null;
  let host = null;
  let laeuft = false;
  let timer = null;
  let ersterLauf = true;
  let letzte = null;
  const hass = () => document.querySelector("home-assistant")?.hass;

  function aufbauen() {
    if (host) return;
    host = document.createElement("div");
    host.id = "dingo-wetterlaeufer";
    host.style.cssText =
      "position:fixed;left:0;right:0;top:env(safe-area-inset-top,0px);height:var(--header-height,56px);pointer-events:none;z-index:9998;overflow:hidden;display:none";
    const wurzel = host.attachShadow({ mode: "open" });
    wurzel.innerHTML = `<style>${CSS}\n.bahn { position: absolute; inset: 0; }</style><div class="bahn"></div>`;
    bahn = wurzel.querySelector(".bahn");
    document.body.appendChild(host);
  }

  function planen(ms) {
    clearTimeout(timer);
    if (!config || !config.aktiv) return;
    const min = Math.max(1, Number(config.pause_min) || 5) * 60000;
    const max = Math.max(min, (Number(config.pause_max) || 15) * 60000);
    timer = setTimeout(() => lauf(), ms ?? min + Math.random() * (max - min));
  }

  // Läuft gerade der Dingo Weihnachtsläufer? Dann warten.
  const leisteBelegt = () => {
    const wl = document.getElementById("wl-bahn");
    return !!wl && wl.style.display === "block";
  };

  async function lauf(lage, id, erzwingen = false) {
    if (laeuft) return;
    if (!erzwingen) {
      if (!config || !config.aktiv) return;
      if (document.hidden) return planen();
      if (leisteBelegt()) return planen(20000);
    }
    laeuft = true;
    clearTimeout(timer);
    try {
      aufbauen();
      const cfg = config || {};
      const w = EIGENE[lage] ? lage : wetterlage(hass()?.states || {}, cfg);
      const moeglich = AKTIONEN.filter((a) => a.w === w);
      const andere = moeglich.filter((a) => a.id !== letzte);
      const a = moeglich.find((x) => x.id === id) || andere[Math.floor(Math.random() * andere.length)];
      letzte = a.id;
      host.style.display = "block";
      await auftritt(bahn, a, { tempo: Math.max(10, Number(cfg.tempo) || 80), effekte: cfg.effekte !== false });
    } catch (err) {
      console.warn("Dingo Wetterläufer:", err);
    } finally {
      host.style.display = "none";
      bahn.innerHTML = "";
      laeuft = false;
      planen();
    }
  }

  function nachricht(msg) {
    if (msg && "config" in msg) {
      config = msg.config;
      clearTimeout(timer);
      if (config) {
        planen(ersterLauf ? ERSTER_LAUF : undefined);
        ersterLauf = false;
      }
    }
    if (msg && msg.run) lauf(undefined, undefined, true);
  }

  async function verbinden() {
    for (;;) {
      const conn = hass()?.connection;
      if (conn) {
        try {
          await conn.subscribeMessage(nachricht, { type: "dingo_wetterlaeufer/subscribe" });
        } catch (err) {
          console.warn("Dingo Wetterläufer: Verbindung fehlgeschlagen", err);
        }
        return;
      }
      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  window.dingoWetterlaeufer = {
    lauf: (lage, id) => lauf(lage, id, true),
    lagen: LAGEN,
    aktionen: AKTIONEN,
    wetterlage: (states, cfg) => wetterlage(states ?? hass()?.states ?? {}, cfg ?? config ?? {}),
    get config() {
      return config;
    },
    _: { CSS, HOEHE, figur, bleibendes, auftritt, nachricht },
  };

  verbinden();
})();
