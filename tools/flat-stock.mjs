// Боковины в сантиметрах. Все варианты используют общие оси колёс и окно таблички.
export function makeStock(save) {
  const rect = (x, y, w, h, color, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
  const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const defs = `<defs>
    <linearGradient id="glass" x2="0" y2="1"><stop stop-color="#293a52"/><stop offset="1" stop-color="#95b6c8"/></linearGradient>
    <linearGradient id="lit" x2="0" y2="1"><stop stop-color="#fff0ba"/><stop offset="1" stop-color="#e8974f"/></linearGradient>
    <linearGradient id="roof" x2="0" y2="1"><stop stop-color="#a8acb1"/><stop offset=".35" stop-color="#777e86"/><stop offset="1" stop-color="#393e47"/></linearGradient>
  </defs>`;
  const panto = '<path stroke="#474551" stroke-width="7" fill="none" d="M37 185V152H207V185M161 150L35 94 118 5M91 4h57"/>' +
    '<path stroke="#c85440" stroke-width="5" fill="none" d="M161 150L35 94 118 5M65 150L45 100"/>';
  save("pantograph",240,185,panto,[2.4,1.85],"Поднятый токоприёмник, полоз у верхнего края");
  const dark = "#282e37", green = "#17604d", cream = "#e3e1cf", red = "#d83230";
  // Два огня на кромке боковины. Центры на высоте 2,77 и 0,67 м от начала вагона.
  const markers = `<defs><radialGradient id="red">
    <stop stop-color="#fffadf"/><stop offset=".09" stop-color="#ffb5a2"/>
    <stop offset=".2" stop-color="#ff0028"/><stop offset=".4" stop-color="#ff0019" stop-opacity=".53"/>
    <stop offset="1" stop-color="#ff0021" stop-opacity="0"/></radialGradient></defs>`
    + [26,236].map(y => `<g transform="translate(26 ${y})">
      <circle r="9" fill="#252532" stroke="#62616a" stroke-width="1.5"/>
      <circle r="26" fill="url(#red)"/></g>`).join("");
  save("coach-markers",156,786,`<g transform="scale(3)">${markers}</g>`,[.52,2.62],"Верхний и нижний хвостовые огни");
  for (const [id, label] of [["double", "Двухэтажный"], ["ep2d-tail", "ЭП2Д с кабиной"], ["ep2d", "ЭП2Д"], ["emu-tail", "ЭД4М с кабиной"], ["emu", "Промежуточный электровагон"]]) {
    const cab = id.endsWith("-tail"), ep = id.startsWith("ep2d"), two = id === "double";
    let body = rect(18, 336, 2622, 31, dark) + rect(2570, 94, 72, 235, dark);
    let lights = "";
    for (const x of [214, 454, 2144, 2384]) {
      body += `<circle cx="${x}" cy="387" r="43" fill="#222734"/>` + rect(x-49, 359, 98, 36, "#424550", 9);
    }
    for (let x = 686; x < 1980; x += 302) body += rect(x, 355, 276, 60, "#404654", 6);
    // В проёмах дневная маска с отражением и отдельный ночной слой с разной яркостью.
    function windowAt(x, y, w, h, shade = 0) {
      body += rect(x-6, y-6, w+12, h+12, dark, 13) + rect(x, y, w, h, "url(#glass)", 8)
        + path(`M${x+4} ${y+h-4}l${w*.31} -${h-8}h${w*.23}l-${w*.31} ${h-8}Z`, "#ffffff38");
      lights += `<g opacity="${1-shade}">` + rect(x, y, w, h, "url(#lit)", 8)
        + rect(x+2, y+12, w-4, 4, "#30263585") + rect(x+5,y+h-20,w-10,18,"#94523788",3) + "</g>";
    }
    if (two) {
      body += rect(29, 4, 2555, 347, "#d7dbe0", 25) + rect(29, 30, 2555, 99, "#545e70")
        + rect(29, 218, 2555, 102, "#545e70") + rect(29, 322, 2555, 11, red)
        + path("M30 303V25Q30 4 54 4H360L259 130H204L101 303Z", red)
        + rect(30, 338, 2554, 14, "#666c75");
      for (const x of [89, 2390]) {
        body += rect(x, 105, 109, 246, "#9d2226", 12) + rect(x+5, 110, 99, 233, red, 10);
        windowAt(x+23, 137, 64, 77);
      }
      windowAt(401, 139, 127, 74);
      for (let i=0; i<10; i++) {
        const x=590+i*176;
        for (const y of [44, 232]) windowAt(x, y, 128, 74, (i*3+y)%5 === 0 ? .8 : .08);
      }
      body += path("M594 194l44-52h34l-43 52Zm46 0 44-52h34l-43 52Z",red);
    } else {
      body += rect(29, 53, 2555, 303, ep ? "#c4cad2" : green, 14) + rect(29, 84, 2555, 148, ep ? "#343e50" : cream)
        + rect(29, 245, 2555, 10, ep ? red : cream) + rect(29, 29, 2555, 39, "url(#roof)", 15)
        + rect(29, 64, 2555, 6, "#353f45");
      for(let x=385; x<2440; x+=460) body += rect(x, 13, 184, 20, "#606572", 7);
      for(let y=269; y<350; y+=14) body += rect(39,y,2540,4,"#ffffff2e") + rect(39,y+4,2540,3,"#00000029");
      if (ep) {
        body += path("M29 70H2584V81H29ZM29 312H2584V356H29Z","#51596a")
          + path("M29 302H2584V312H29Z",red);
        for (let x=380;x<2200;x+=780) body += rect(x,6,278,33,"#848b97",8) + rect(x+16,12,245,15,dark,3);
      }
      if (cab) {
        body += path("M29 135V29H83H315L243 70H63Z",dark)
          + path("M29 87H240L210 229H29Z",ep ? dark : green) + rect(24,316,204,21,red)
          + (ep ? path("M29 203H300L410 312H29ZM29 81H315L360 125V231H202V94H29Z",red) : "")
          + `<text x="64" y="286" font-family="Arial" font-weight="bold" font-size="29" fill="#fff">${ep ? "ЭП2Д" : "ЭД4М"}</text>`;
        windowAt(54, 105, 122, 91, .55);
        body += rect(211, 91, 91, 262, "#33463e", 6) + rect(216, 96, 81, 252, ep ? red : green, 6);
        windowAt(232, 119, 49, 101);
      }
      windowAt(388, 108, 151, 105);
      for (const x of [585, 2328]) {
        body += rect(x, 81, 211, 275, dark, 6);
        for (const dx of [6,108]) {
          body += rect(x+dx,88,97,262,ep ? red : green,5) + rect(x+dx+5,329,87,6,cream);
          windowAt(x+dx+17,114,63,93);
        }
      }
      for(let i=0; i<8; i++) {
        const x=844+i*185;
        windowAt(x,108,134,105,(i%3)*.17);
        body += rect(x,132,134,6,dark);
        lights += rect(x,132,134,6,dark);
      }
    }

    save(id,2645,430,defs+body,[26.45,4.3],label);
    save(id+"-lights",2645,430,defs+lights,[26.45,4.3],label+" — ночные окна");
    if (cab) save(ep ? "ep2d-head" : "emu-head",2360,515,defs+`<g transform="translate(2360 61) scale(-.892 1)">${body}</g>`,
      [23.6,5.15],"Головной электровагон");
  }
}
