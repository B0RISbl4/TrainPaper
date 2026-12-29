// Город, подсветка и насыпь повторяются по горизонтали. 1 единица = 1 см.
export function makeLandscape(save, random) {
  const shape = (d, color) => `<path fill="${color}" d="${d}"/>`;
  const box = (x,y,w,h) => `M${x} ${y}h${w}v${h}h-${w}Z`;
  const between = (min,max) => Math.round(min + random() * (max-min));
  let town = "", lights = "";
  // Сопки в несколько планов.
  town += shape("M0 235Q146 222 302 143T690 137Q821 95 962 149T1385 191Q1650 92 1851 136T2400 235V500H0Z","#b6bbd1");
  town += shape("M0 268Q124 256 298 202T705 225Q965 188 1304 265Q1581 234 1792 204T2179 218T2400 268V500H0Z","#939dba");
  for (let x=0; x<2400;) {
    const w=between(48,142), y=between(226,324);
    const roof = box(x,y,w,500-y) + box(x+10,y-7,18,8);
    town += shape(roof, random()<.5 ? "#727f99" : "#828eaa");
    if (random() < .24) town += shape(box(x+24,y-31,2,31)+box(x+18,y-25,13,2),"#687589");
    let warm="",cool="";
    for (let j=y+10;j<377;j+=15) for(let i=x+6;i<x+w-7;i+=13) {
      if(random() < .26) warm+=box(i,j,6,6);
      else if(random() < .11) cool+=box(i,j,6,6);
    }
    lights+=shape(warm,"#ffd294")+shape(cool,"#bbdffc");
    x+=w;
  }
  save("town",2400,500,town,[24,5],"Город у подножия сопок");
  save("town-night",2400,500,lights,[24,5],"Огни города");
  let trees="";
  for (const [base, color] of [[85,"#46586a"],[121,"#344452"],[156,"#2a3442"]]) {
    let line = box(0,base,2400,240-base);
    for(let i=0;i<2400;i+=between(8,28)){
      const h=between(20,base-5), top=base-h, w=Math.round(h*.23);
      line+=`M${i} ${top}l${w} ${h}h-${2*w}Z`;
    }
    trees+=shape(line,color);
  }
  trees+=shape(box(0,194,2400,46),"#202634");
  save("pines",2400,240,trees,[24,2.4],"Хвойная лесополоса");
  let bed=shape(box(0,0,600,265),"#353844")+shape(box(0,18,600,247),"#242733");
  let stone="";
  for(let i=0;i<170;i++) stone+=box(between(0,599),between(10,110),between(2,7),between(1,3));
  bed+=shape(stone,"#636069");
  for (let x=0;x<600;x+=60) bed+=shape(box(x+6,3,33,12),"#564d4d")+shape(box(x+10,3,24,3),"#8f7664");
  bed+=shape(box(0,0,600,7),"#4c515f")+shape(box(0,0,600,2),"#cec3b7");
  save("rail",600,265,bed,[6,2.65],"Рельс и балласт");
  save("signal-light",609,1920,`<defs><radialGradient id="halo">
    <stop stop-color="#ff1800"/><stop offset=".32" stop-color="#ff1200" stop-opacity=".55"/>
    <stop offset="1" stop-color="#ff1000" stop-opacity="0"/></radialGradient></defs>
    <g transform="scale(3) translate(${lensCenter(2)})">
      <circle r="33" fill="url(#halo)"/><ellipse rx="9.8" ry="11.6" fill="#ff1709"/>
      <ellipse rx="6" ry="7" fill="#ff7760"/><circle r="3" fill="#fff5c8"/>
    </g>`,[2.03,6.4],"Красный огонь нижней линзы");
  save("signal",609,1920,signalMast(),[2.03,6.4],"Трёхзначный мачтовый светофор с площадкой обслуживания");
}

// Вид в три четверти. Размеры в сантиметрах от оголовка до уровня головки рельса.
const lensCenter = i => `126 ${52 + 30*i}`;
function signalMast() {
  const steps = Array.from({length: 12}, (_, i) =>
    `M${18 + 4*i} ${183 + 26*i}l22 -3`).join("");
  const lenses = ["#514526", "#174438", "#ff2511"].map((color, i) => `
    <g transform="translate(${lensCenter(i)})">
      <ellipse rx="13" ry="15" fill="#090d18" stroke="#525869" stroke-width="1.5"/>
      <ellipse rx="9.8" ry="11.6" fill="${color}"/>
      <ellipse rx="9.8" ry="11.6" fill="url(#grid)"/>
      <path d="M-9 4Q-4 14 6 8Q0 15-7 9Z" fill="#fff5c3" opacity=".35"/>
      <path d="M-12 -2Q-8 -18 5 -16L65 -23Q70 -22 67 -16L57 -7Q52 -4 12 3Q10 -12 0 -12Q-9 -12 -12 -2" fill="#101423"/>
      <path d="M-11 -5Q-6 -19 6 -17L65 -23L59 -19L4 -14Q-5 -14 -11 -5" fill="#414c63"/>
      <path d="M6 -12L66 -19L57 -8L13 1Z" fill="#080d19"/>
    </g>`).join("");
  return `<defs>
    <linearGradient id="mast">
      <stop stop-color="#424957"/><stop offset=".27" stop-color="#a7adb3"/>
      <stop offset=".48" stop-color="#737b87"/><stop offset="1" stop-color="#353c49"/>
    </linearGradient>
    <pattern id="grid" width="3" height="3" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r=".92" fill="#0c101a" opacity=".65"/>
    </pattern>
  </defs>
  <g transform="scale(3)">
    <!-- Откидная лестница, раскосы и ограждение площадки -->
    <g stroke="#343d4c" stroke-width="3.6" fill="none" stroke-linejoin="round">
      <path d="M13 160L69 494H92M35 157L86 489M13 160V49H91M35 157V49M13 85H89M13 122H89M16 161L89 224M36 160L85 198"/>
      <path d="${steps}" stroke-width="2.8"/>
    </g>
    <path d="M8 155H121V163H8Z" fill="#303744"/>
    <path d="M8 155H121" stroke="#9299a1" stroke-width="2"/>
    <!-- Трубчатая мачта, хомуты, башмак и кабель -->
    <rect x="83" y="1" width="15" height="632" rx="4" fill="url(#mast)"/>
    <path d="M81 7H100M80 27H123M80 171H130M80 220H101M80 269H101M80 491H101" stroke="#343b49" stroke-width="6"/>
    <path d="M100 169V338H89M117 129V199Q117 217 130 207V173" stroke="#282f3e" stroke-width="4" fill="none"/>
    <path d="M68 640V631H74V598H107V631H114V640Z" fill="#414958"/>
    <path d="M75 629L85 602V630M104 629L96 602V630" fill="#87919c"/>
    <!-- Корпус, фоновый щит и три независимых козырька -->
    <rect x="81" y="39" width="42" height="89" rx="8" fill="#343a48"/>
    <rect x="101" y="24" width="50" height="118" rx="8" fill="#1c2230" stroke="#474f5c" stroke-width="2"/>
    ${lenses}
  </g>`;
}
