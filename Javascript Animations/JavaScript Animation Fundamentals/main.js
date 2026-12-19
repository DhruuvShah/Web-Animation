const lerp = (a, b, n) => (1 - n) * a + n * b;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

const cursor = document.querySelector(".cursor");

let mouseX = 9999;
let mouseY = 9999;

window.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

let cx = mouseX,
  cy = mouseY,
  cursorLastX = mouseX,
  cursorLastY = mouseY;

function animate() {
  cx = lerp(cx, mouseX, 0.18);
  cy = lerp(cy, mouseY, 0.18);
  const vx = mouseX - cursorLastX;
  const vy = mouseY - cursorLastY;
  cursorLastX = mouseX;
  cursorLastY = mouseY;
  const speed = clamp(Math.hypot(vx, vy), 0, 40);
  const stretch = 1 + speed / 60;
  const angle = Math.atan2(vx, vy) * (180 / Math.PI);

  cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${angle}deg) scale(${stretch}) scaleY(${1 / (stretch * 0.4 + 0.6)})`;

  requestAnimationFrame(animate);
}
animate();

const title = document.getElementById("hero-title");
title.querySelectorAll(".word").forEach((word) => {
  const text = word.textContent;
  word.textContent = "";
  [...text].forEach((ch) => {
    const span = document.createElement("span");
    span.className = "ch";
    span.textContent = ch;
    word.appendChild(span);
  });
});

const chars = [...title.querySelectorAll(".ch")];
const state = chars.map(() => ({ x: 0, y: 0, tx: 0, ty: 0 }));
let rects = [];
function measure() {
  rects = chars.map((el) => {
    const r = el.getBoundingClientRect();
    return {
      cx: r.left + r.width / 2,
      cy: r.top + window.scrollY + r.height / 2,
    };
  });
}
measure();
window.addEventListener("resize", measure);

const RADIUS = 320;
const STRENGTH = 42;

function animate2() {
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    window.scrollY >= window.innerHeight
  ) {
    requestAnimationFrame(animate2);
    return;
  }
  for (let i = 0; i < chars.length; i++) {
    const r = rects[i];
    const d = dist(mouseX, mouseY + window.scrollY, r.cx, r.cy);

    if (d < RADIUS) {
      const falloff = 1 - d / RADIUS; // 1 = right at the cursor, 0 = at the edge
      const angle = Math.atan2(r.cy - mouseY - window.scrollY, r.cx - mouseX);
      state[i].tx = Math.cos(angle) * falloff * STRENGTH;
      state[i].ty = Math.sin(angle) * falloff * STRENGTH;
    } else {
      state[i].tx = 0;
      state[i].ty = 0;
    }

    state[i].x = lerp(state[i].x, state[i].tx, 0.14);
    state[i].y = lerp(state[i].y, state[i].ty, 0.14);
    chars[i].style.transform =
      `translate3d(${state[i].x}px, ${state[i].y}px, 0)`;
  }
  requestAnimationFrame(animate2);
}
animate2();

const zone = document.querySelector("[data-trail-zone]");
const layer = document.getElementById("trail-layer");

const images = [
  "assets/phanto-blood.webp",
  "assets/battle-tendency.webp",
  "assets/stardust-crusaders.webp",
  "assets/diamon-is-unbreakable.webp",
  "assets/golden-wind.webp",
  "assets/stone-oceans.webp",
  "assets/steel-ball-run.webp",
  "assets/jojolion.webp",
  "assets/the-jojolands.webp",
];
const POOL_SIZE = images.length;
const pool = [];
for (let i = 0; i < POOL_SIZE; i++) {
  const el = document.createElement("div");
  el.className = "trail-item";
  const img = document.createElement("img");
  img.src = images[i % images.length];
  img.addEventListener(
    "error",
    () => {
      img.src = images[0];
    },
    { once: true },
  );
  el.appendChild(img);
  layer.appendChild(el);
  pool.push(el);
}

let poolIndex = 0;
let lastX = null,
  lastY = null;
let inside = false;

zone.addEventListener("mouseenter", () => {
  inside = true;
});
zone.addEventListener("mouseleave", () => {
  inside = false;
  lastX = null;
  lastY = null;
});

window.addEventListener("mousemove", (e) => {
  if (!inside) return;
  if (lastX == null) {
    lastX = e.clientX;
    lastY = e.clientY;
  }
  if (dist(e.clientX, e.clientY, lastX, lastY) < 220) return;
  lastX = e.clientX;
  lastY = e.clientY;

  const el = pool[poolIndex % POOL_SIZE];
  poolIndex++;
  const rot = (Math.random() * 16 - 8).toFixed(1);

  const origin =
    "translate3d(" +
    (e.clientX - 150) +
    "px," +
    (e.clientY - 190) +
    "px,0) rotate(" +
    rot +
    "deg)";
  clearTimeout(el._hideTimer);
  el.getAnimations().forEach((animation) => animation.cancel());
  el.style.transform = origin;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.animate(
    [
      { transform: origin + " scale(.6)", opacity: 0 },
      { transform: origin, opacity: 1 },
    ],
    { duration: 600, easing: "ease-out", fill: "forwards" },
  );
  el._hideTimer = setTimeout(() => {
    el.getAnimations().forEach((animation) => animation.cancel());
    el.animate(
      [
        { transform: origin, opacity: 1 },
        { transform: origin + " scale(.8)", opacity: 0 },
      ],
      { duration: 450, easing: "ease-out" },
    );
  }, 820);
});

const chapters = [
  [
    "England / 1888",
    "A stone mask splits two brothers' paths. Draw the Ripple out of the quiet before the fight.",
    "#ffc677",
    "#bd63a2",
    "RIPPLE",
  ],
  [
    "Europe / 1938",
    "Breath becomes a weapon. Follow Joseph and the Ripple masters into the Pillar Men's shadow.",
    "#a9e5cc",
    "#e88359",
    "BREATH",
  ],
  [
    "Tokyo to Cairo / 50 days",
    "Five travelers and one dog cross a continent. Each encounter brings another rule for how a Stand can fight.",
    "#ffd447",
    "#9571de",
    "ORA",
  ],
  [
    "Morioh / 1999",
    "Something is wrong with this ordinary town. Turn the page from its everyday faces to their extraordinary abilities.",
    "#ffc0d7",
    "#63baa9",
    "DORA",
  ],
  [
    "Italy / 2001",
    "Follow Bucciarati's team through Passione. Behind every familiar face there could be another allegiance.",
    "#efdb77",
    "#c075a8",
    "PASSIONE",
  ],
  [
    "Florida / 2011",
    "Pull a thread from Green Dolphin Street Prison. Jolyne's fate is tangled with everyone on the other end.",
    "#97e4cc",
    "#9491ef",
    "THREAD",
  ],
  [
    "Across America / 1890",
    "A continental horse race becomes a contest over the Spin. Trace the riders from the starting line.",
    "#fac8a1",
    "#79b9c9",
    "SPIN",
  ],
  [
    "Morioh / 2011",
    "A stranger wakes beside the Wall Eyes. Memories and identities surface like bubbles in another Morioh.",
    "#a7e8ff",
    "#b29ae1",
    "BUBBLE",
  ],
  [
    "Hawaii / Oahu",
    "Jodio's crew works the islands. A single drop can turn the balance of an entire job.",
    "#fda7af",
    "#77d5bb",
    "RAIN",
  ],
];
const $ = (id) => document.getElementById(id);
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const scene = document.querySelector(".scene");
const fieldGuide = [
  [
    "Joestar estate",
    "Stone Mask",
    "Blood wakes the spikes concealed inside the mask. Dio's discovery turns a family rivalry into a fight against something Jonathan has never seen before.",
    "Windknight's Lot",
    "Zeppeli teaches Jonathan to send the Ripple through other materials. The ruined town becomes his first real test.",
    "Breath and contact",
    "Watch the light travel outward from Jonathan. Speedwagon fights with the blades in his hat, while Dio draws on the mask's vampiric power.",
    "M24 8 Q50 -2 76 8 L83 38 74 72 55 96 42 96 24 76 16 38Z M23 34 44 43 39 50 26 47Z M77 34 56 43 61 50 74 47Z M50 40 44 62 56 62Z M32 66 Q50 77 68 66 L62 81 55 75 50 86 45 75 38 81Z",
    "M0 90V57H9V40L15 25 21 40V57H28V45H39V23L48 7 57 23V45H66V52H78V29L85 17 92 29V52H100V100H0Z",
  ],
  [
    "Air Supplena Island",
    "Red Stone of Aja",
    "A red jewel in Lisa Lisa's keeping concentrates light. Kars needs a flawless stone to complete his modified mask.",
    "The Hell Climb Pillar",
    "Joseph and Caesar must climb an oil-slick pillar using only the Ripple. The smallest lapse in breathing costs them their grip.",
    "Conducting sunlight",
    "Caesar shapes his Hamon with soap. Lisa Lisa channels it through a scarf. Follow the electrical branches as the charge rises.",
    "M44 6H56L75 25 84 52 54 94H46L16 52 25 25Z M25 25 50 36 75 25 M16 52 50 36 84 52 M50 36 50 89 M44 6 33 26 M56 6 67 26",
    "M0 80Q10 65 20 80T40 80T60 80T80 80T100 80V100H0Z M12 73V28H21V73Z M33 76V16H43V76Z M61 75V24H72V75Z M85 75V10H94V75Z",
  ],
  [
    "The road to Cairo",
    "Tarot card",
    "Avdol names Star Platinum after the Star. Tarot imagery gives the travelers a language for the invisible opponents waiting along their route.",
    "Crossing the desert",
    "After crossing Asia, the Crusaders enter Egypt. Battles shift from cramped vehicles and hotel rooms to open sand and the streets of Cairo.",
    "Stand perception",
    "The puzzle is usually discovering the enemy's rule. A water attack, a wager and a stopped clock can be as dangerous as a punch.",
    "M20 6H80V94H20Z M26 12H74V88H26Z M50 22 56 40 74 43 59 54 62 72 50 62 36 72 40 54 26 43 44 40Z",
    "M0 90 30 38 60 90 78 53 100 85V100H0Z M28 39 21 89 42 89Z",
  ],
  [
    "Morioh town plan",
    "Stand Arrow",
    "Keicho uses an Arrow to awaken Stand users around Morioh. The investigation gives ordinary streets and homes a hidden history.",
    "A killer in plain sight",
    "Josuke's circle follows a trail of disappearances. Kira's insistence on an ordinary routine makes small details especially important.",
    "Repair and erasure",
    "Crazy Diamond can restore broken objects. The Hand erases space with a swipe. Their effects change the geography of a fight.",
    "M50 4 77 49 56 44 55 91 45 96 45 44 22 49Z M50 12 51 40 66 43 M50 12 35 41",
    "M0 90V66L12 52 25 66V82H32V49L46 37 59 49V73H64V57L75 46 88 57V74H94V50H100V100H0Z",
  ],
  [
    "Passione's territory",
    "Ladybug brooch",
    "Giorno wears ladybug-shaped brooches on his suit. In his hands, a small inanimate object can become a living part of an escape plan.",
    "Escort through Italy",
    "Protecting Trish turns a promotion into a crisis of loyalty. An express train, a canal and the Colosseum each force the team to improvise.",
    "Who controls the interval?",
    "Moody Blues can replay an action. King Crimson erases an interval. Try moving between Abbacchio and Diavolo to read those ideas side by side.",
    "M29 36Q30 18 50 17Q69 18 71 36Q88 70 52 93Q13 72 29 36Z M30 36H70 M50 38V89 M37 47L40 51 36 55 33 51Z M62 61L66 65 62 69 58 65Z M38 68L42 72 38 76 34 72Z",
    "M0 25H100V40H0Z M0 90V40H100V90H88V65Q82 43 74 65V90H61V65Q54 43 47 65V90H33V65Q24 43 17 65V90Z",
  ],
  [
    "Green Dolphin Street",
    "Stand DISC",
    "Whitesnake can extract memories and Stands as discs. Recovering what Pucci takes from Jotaro gives Jolyne a reason to stay inside the prison.",
    "The ghost room",
    "Emporio shelters in a room left behind by a fire. His ability turns a piece of the building's past into a place people can still enter.",
    "Thread and distance",
    "Jolyne can unravel her body into string. A strand can carry sound or stretch her reach, but using more of it commits more of her body.",
    "M50 7A43 43 0 1 1 49.9 7Z M50 40A10 10 0 1 0 50.1 40Z M22 49Q23 27 45 22 M27 53Q28 33 44 28 M60 75Q74 68 77 55",
    "M0 16H100V22H0Z M0 69H100V76H0Z M12 0H17V100H12Z M38 0H43V100H38Z M64 0H69V100H64Z M89 0H94V100H89Z",
  ],
  [
    "The transcontinental race",
    "Steel Ball",
    "Gyro's grooved steel balls preserve a carefully applied rotation. Watching that rotation gives Johnny a reason to enter the race.",
    "San Diego starting line",
    "Riders set out for New York with wildly different plans. The checkpoints keep score while a second contest develops along the route.",
    "Reading the Spin",
    "Rotation can pass from a steel ball into another object. Watch the spiral widen as you move through the reveal.",
    "M50 8A42 42 0 1 1 49.9 8Z M50 8Q24 39 45 54T50 92 M21 20Q43 19 61 39T89 65 M11 56Q30 78 61 65T87 28",
    "M0 74 17 54 25 56 35 32 48 36 52 63 65 69 72 48 84 48 91 72 100 62V100H0Z",
  ],
  [
    "The Wall Eyes",
    "Locacaca fruit",
    "The fruit heals one part of a body at a cost to another. Competing interests in equivalent exchange pull Josuke toward the Higashikata family.",
    "A name borrowed in Morioh",
    "Yasuho finds an unidentified young man near the Wall Eyes. Tracing his identity exposes connections between a hospital, a fruit business and a family curse.",
    "Pursuit and calamity",
    "Paisley Park offers useful routes through information. Wonder of U turns pursuit itself into a source of danger.",
    "M50 33Q27 16 18 41Q12 67 49 92Q87 69 82 43Q75 16 50 33Z M50 32Q44 12 64 6Q68 23 50 32Z M28 46L38 53 27 59 M45 60L55 67 45 74 M65 42L73 49 64 56",
    "M0 83 8 75 17 80 23 47 28 72 38 51 45 75 55 32 61 69 72 42 77 75 86 54 94 73 100 61V100H0Z",
  ],
  [
    "Oahu field report",
    "Lava rock",
    "A small volcanic rock redirects the movement of valuable things. The crew tests its behavior before risking it on something much larger.",
    "The land deeds",
    "A job involving HOWLER's land pushes Jodio's crew into a conflict over property and influence. Hacca Howler has his own stake in where the money flows.",
    "Pressure from above",
    "November Rain produces heavy localized rain. Inspect Jodio alongside Howler to see the contrasting forms of November Rain and Eclipse Eight.",
    "M14 69 21 41 42 16 69 23 87 49 78 79 53 91 29 85Z M21 41 44 48 42 16 M44 48 62 66 87 49 M62 66 53 91 M29 85 44 48",
    "M0 74Q20 78 37 59T59 24Q69 44 83 50T100 63V100H0Z M0 91Q20 84 40 91T80 91T100 91",
  ],
];
const svgNS = "http://www.w3.org/2000/svg";
function engraving(container, outline) {
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svgNS, "path");
  path.setAttribute("d", outline);
  svg.append(path);
  container.replaceChildren(svg);
  return svg;
}
function drawGuide(i) {
  const [
    place,
    relic,
    history,
    site,
    story,
    technique,
    lesson,
    object,
    landscape,
  ] = fieldGuide[i];
  $("archive").dataset.edition = i + 1;
  $("place").textContent = place;
  $("relic-name").textContent = relic;
  $("relic-note").textContent = history;
  $("site").textContent = site;
  $("site-note").textContent = story;
  $("technique").textContent = technique;
  $("technique-note").textContent = lesson;
  $("relic").open = false;
  engraving($("object"), object);
  engraving($("scene-object"), object);
  $("inspect-object").setAttribute("aria-label", "Inspect the " + relic);
  engraving($("scenery"), landscape).setAttribute(
    "preserveAspectRatio",
    "none",
  );
  $("ledger").replaceChildren(
    ...animeCatalog.parts[i].cast.map(([name, ability], index) => {
      const row = document.createElement("tr");
      const number = row.insertCell();
      number.textContent = String(index + 1).padStart(2, "0");
      const head = document.createElement("th");
      head.scope = "row";
      const button = document.createElement("button");
      button.textContent = name;
      button.onclick = () => {
        pickCast(index);
        scene.focus({ preventScroll: true });
        scene.scrollIntoView({ block: "center", behavior: "instant" });
      };
      head.append(button);
      row.append(head);
      row.insertCell().textContent = ability.replace(" (Stand)", "");
      return row;
    }),
  );
}
const effectColors = {
  gold: "#ffbe18",
  silver: "#a5daef",
  red: "#d12452",
  ice: "#86faff",
  sand: "#cc8637",
  blue: "#3186ed",
  violet: "#a45dff",
  fire: "#ff673a",
  jade: "#26d99a",
  pink: "#ff5caa",
};
const techniques = new Map(
  "Jonathan Joestar|gold|trace|M20 68l12 -6 -4 -7 15 3 -1 -9 16 3 5 -7 22 2\nBladed hat|silver|flight|M-17 0Q0 -6 17 0Q0 5 -17 0ZM-9 -2l3 -5 7 1 5 4M-26 3l-12 3M-23 -2l-17 1\nVampirism|red|drain|M89 18Q76 22 76 39T38 64M93 46Q79 40 67 54T38 64M81 80Q78 60 61 64T38 64\nJoseph Joestar|gold|coil|M19 68q4 -23 12 -8t12 -8 12 -8 12 -8 12 -8l8 -9\nBubble Launcher|ice|lift|M35 57a8 8 0 1 0 .1 0M58 38a11 11 0 1 0 .1 0M76 20a5 5 0 1 0 .1 0M54 44q2 -3 5 -3\nRipple scarf|gold|wave|M15 65C40 90 44 20 68 42S79 55 94 24M15 68C40 94 44 23 68 46S81 58 94 27\nDivine Sandstorm|sand|coil|M21 26C115 3 108 50 44 40S24 62 68 53 57 75 47 86\nHeat Control|red|trace|M26 82Q45 64 40 56T57 34L61 15M42 57Q58 54 70 62M52 39Q46 33 40 31\nLight Mode|ice|slash|M15 85Q54 70 90 10Q74 61 15 85ZM70 30l7 -12m-3 18 12 -9\nStar Platinum|violet|strike|M14 68L63 38l9 1 6 7 -5 7 -22 7M61 41l8 6m-3 -9 8 6M24 79l38 -22M11 57l43 -27\nHermit Purple|violet|trace|M16 73C43 77 32 37 57 46S73 57 88 23M36 62l-4 -9m16 -10 2 -8m18 16 5 -7m7 -11 -2 -9\nMagician's Red|fire|lift|M36 81Q14 57 47 31Q39 48 52 53Q68 36 63 11Q100 54 67 76Q72 62 62 55Q60 72 49 82\nHierophant Green|jade|trace|M20 64L44 31 75 52 48 78ZM20 64L75 52M44 31L48 78M75 52L90 34 82 70Z\nSilver Chariot|silver|slash|M13 76L85 18 30 72ZM23 61q15 2 14 16M15 82l10 -10\nThe Fool|sand|rise|M8 82Q22 78 33 57L46 53 52 36 56 50 68 36 69 55 86 63 75 70 61 66 44 78Z\nEmperor|gold|flight|M-19 0h31l7 2 -7 2h-31M-32 2h9\nGeb|blue|wave|M8 77Q42 82 51 48T88 36L74 38Q62 40 62 57T8 77Z\nBastet|red|converge|M20 45C27 10 73 11 82 45M28 47C34 23 68 22 74 47M36 49Q50 24 66 49M20 55Q51 89 82 55\nHorus|ice|rise|M15 80l15 -37 6 32 16 -56 9 52 16 -33 9 41M52 19l-3 54\nOsiris|gold|tip|M49 17v64m-15 2h31M17 38l64 -9M24 38l-9 24h21ZM74 31l-10 25h21Z\nCream|violet|sink|M75 49a25 25 0 1 1 -50 0 25 25 0 1 1 50 0M84 41Q80 14 53 12\nThe World|gold|clock|M50 14a36 36 0 1 1 -.1 0M50 23v7m27 20h-7M50 77v-7M24 50h7M50 31v19l17 8\nCrazy Diamond|pink|converge|M23 33l18 -6 5 17 -18 6ZM54 23l18 6 -5 19 -17 -6ZM27 58l19 -5 6 20 -20 5ZM56 55l17 -5 6 17 -18 7Z\nHeaven's Door|gold|unfold|M18 22Q33 16 50 28Q67 16 85 22V71Q64 67 50 79Q34 66 18 71ZM50 28v51M24 35q10 -2 17 3m-17 8q10 -2 17 3\nThe Hand|blue|slash|M12 75Q41 71 70 19L64 41 85 24Q64 64 30 76L57 62Z\nEchoes|jade|wave|M22 51q6 -10 13 0t13 0M54 37q14 14 0 29m8 -39q24 24 0 48m10 -57q31 33 0 65\nKiller Queen|pink|sink|M60 51a16 16 0 1 1 -32 0 16 16 0 1 1 32 0M51 36q-1 -14 12 -12l7 -7m0 10 9 2m-18 -14 1 -8\nGold Experience|jade|rise|M37 86Q44 54 69 17M48 62Q26 62 26 42Q49 43 48 62ZM57 43Q58 22 80 25Q75 41 57 43Z\nSticky Fingers|silver|unfold|M21 78L46 52 64 21M46 52l36 -20M30 65l7 5m0 -14 7 5m4 -20 7 3m1 -14 7 3m3 8 4 6M39 54l8 -10 7 5 -8 10Z\nMoody Blues|blue|reverse|M28 32v39l-20 -19ZM53 32v39L33 52ZM61 65h26M63 40h21m-18 8h12\nSex Pistols|gold|trace|M8 70l24 -24 13 9 19 -27 24 10M27 44l6 -2 -1 6m27 -21 6 -2 1 6\nAerosmith|red|flight|M-12 0l12 -2 6 -11 3 1 -2 10 11 2 -1 2 -10 1 -4 7 -3 -1 1 -7 -13 1Z\nPurple Haze|violet|bloom|M24 64Q10 56 26 46Q22 29 40 34Q48 11 62 30Q83 18 78 43Q98 55 78 66Q65 83 54 67Q32 82 24 64Z\nSpice Girl|pink|wave|M18 56Q30 16 53 43T87 42M19 66Q30 31 53 56T86 53M31 73Q43 55 59 67\nKing Crimson|red|slash|M12 53H34l9 -19 -2 39 19 -55 -4 43 10 -12h23\nEpitaph|pink|unfold|M14 51Q50 15 87 51Q50 83 14 51ZM50 39a12 12 0 1 0 .1 0M23 30l15 -6m26 0 12 6\nBlack Sabbath|violet|rise|M18 86L34 60 38 34 54 19 69 37 62 57 84 84ZM40 43l10 4m5 -1 8 -5\nMetallica|silver|converge|M18 70l31 -43 -23 49ZM44 78l20 -47 -11 50ZM64 75l20 -32 -11 34Z\nStone Free|blue|trace|M11 70C29 80 30 24 49 43S70 74 84 30M11 72C32 80 32 27 49 46S72 76 85 32M65 53q-9 -11 -14 1t12 8\nKiss|gold|split|M25 34l18 -5 9 31 -20 6ZM54 39l18 -5 9 31 -20 6ZM32 45l6 3 4 -7m19 8 7 4 3 -8\nFoo Fighters (Stand)|jade|bloom|M28 45q-13 -9 -10 7t17 0 -7 -7Zm30 -12q-10 -9 -12 5t12 1 0 -6Zm12 30q-9 -8 -11 5t12 3 -1 -8Z\nWeather Report (Stand)|ice|wave|M12 52Q8 40 22 36Q26 20 44 29Q58 11 67 32Q89 29 88 48ZM53 50l-12 18 11 -3 -8 13\nDiver Down|blue|sink|M15 39q18 -11 36 0t35 0M15 51q18 -11 36 0t35 0M43 24l11 33 9 -5 -8 23 -19 -16 11 -1Z\nBurning Down the House|fire|unfold|M18 78V40l32 -24 31 24v38H60V55H43v23ZM27 44h10v11H27Z\nWhitesnake|silver|coil|M72 52a23 15 -20 1 1 -44 0 23 15 -20 1 1 44 0M54 50a5 3 0 1 1 -9 0 5 3 0 1 1 9 0M22 68l35 -8\nGreen, Green Grass of Home|jade|drain|M12 24h24v24H12ZM43 41h16v16H43ZM66 53h9v9h-9ZM80 61h4v4h-4Z\nBohemian Rhapsody|pink|unfold|M15 72Q29 63 45 73L48 43Q30 32 17 39ZM48 43l28 -20 10 31 -41 19M60 34l3 -15 9 8\nSky High|jade|flight|M-18 1Q0 -3 18 1Q0 4 -18 1ZM-11 1q-9 -12 1 -6t9 6q1 -10 8 -8t1 8\nUnder World|sand|reverse|M11 34q18 8 36 0t42 0M13 48q18 8 36 0t37 0M16 65q17 6 32 -1t35 0M33 75l15 -19 11 3 6 -13\nTusk|pink|coil|M50 50q3 -5 7 0t-7 8q-13 0 -13 -11t18 -14q20 0 19 21T45 77Q14 76 19 44\nScan|jade|clock|M73 50a23 23 0 1 1 -46 0 23 23 0 1 1 46 0M17 50h66M50 22v56M32 36q18 -12 36 0m-36 27q18 12 36 0\nDirty Deeds Done Dirt Cheap|violet|split|M16 26l24 -9v58l-24 10ZM42 22l17 5v50l-17 -4ZM63 28l20 -6v55l-20 7Z\nScary Monsters|jade|slash|M13 78Q35 61 53 22Q48 58 13 78ZM34 81Q63 59 71 22Q67 65 34 81ZM57 77Q77 59 87 35\nTicket to Ride|ice|lift|M57 16Q49 38 37 55Q25 80 50 78Q72 73 57 16ZM43 68Q48 58 53 40\nRace promoter|sand|trace|M8 74Q24 74 34 61T59 50L80 29M22 62v-21l14 3 -6 5 -8 -2M79 41V16l13 4 -6 5 -7 -2\nCream Starter|pink|wave|M15 62Q24 49 42 52T75 34Q64 54 47 57T19 67M30 64q20 4 34 -8\nMandom|silver|reverse|M23 43A28 28 0 1 1 26 69M13 34l9 12 13 -10M50 34v17l-13 7\nSoft & Wet|ice|lift|M71 49a21 21 0 1 1 -42 0 21 21 0 1 1 42 0M35 48q1 -11 12 -14M48 60l5 -21m-10 9 15 4\nPaisley Park|pink|trace|M12 71h21V48h25V28h19M68 21l11 7 -11 7M18 39h15m25 21v12h20\nDoggy Style|blue|wave|M10 65Q37 11 57 42T89 38M10 68Q37 19 56 47T89 41M14 73Q39 33 54 55T86 51\nWonder of U|red|tip|M15 38l12 -5 15 43 -12 4ZM42 30l12 -4 11 39 -12 4ZM68 24l13 -2 5 32 -12 3Z\nNovember Rain|blue|rain|M19 15l-3 28m16 -15 -5 42m19 -57 -4 34m19 -23 -5 48m19 -58 -4 37m16 -23 -5 39\nSmooth Operators|gold|trace|M14 62h18V44h17v13h18V35h17M21 54l6 -5m13 -11 6 -5m11 17 6 -5m10 -17 6 -5\nThe Hustle|fire|converge|M12 68Q35 22 61 42T88 34M18 74Q36 38 57 50T80 46M32 73Q44 52 61 57\nThe MATTEKUDASAI|jade|unfold|M18 63l16 -12 10 -22 8 15 15 -5 16 8 -16 3 -6 12 -24 5 -13 12ZM49 66l-2 11m9 -13 4 11\nEclipse Eight|violet|bloom|M11 59Q32 43 55 54T89 48M16 68Q38 54 61 64T87 59M64 29A13 13 0 1 1 49 15Q46 28 64 29Z"
    .trim()
    .split("\n")
    .map((line) => {
      const [id, color, movement, path] = line.split("|");
      return [id, { color: effectColors[color], movement, path }];
    }),
);
const strokes = [...$("technique-art").querySelectorAll("path")];
const poses = {
  trace: (t) => [0, 0, 1, 0],
  flight: (t) => [
    12 + 76 * t,
    35 - 19 * Math.sin(t * Math.PI) + 12 * t,
    1,
    -12 + 22 * t,
  ],
  drain: (t) => [-10 * t, 6 * t, 1.18 - 0.3 * t, 0],
  coil: (t) => [0, 0, 0.72 + 0.28 * t, 95 * t - 68],
  lift: (t) => [6 * t, -18 * t, 0.7 + 0.3 * t, 0],
  wave: (t) => [9 * t, 4 * Math.sin(t * 7), 1, 7 * Math.sin(t * 5)],
  slash: (t) => [-22 + 30 * t, 14 - 18 * t, 1, -6 + 9 * t],
  strike: (t) => [Math.sin(t * 27) * 8 + t * 8, -4 * t, 1, 0],
  rise: (t) => [0, 24 * (1 - t), 0.75 + 0.25 * t, 0],
  converge: (t) => [0, 0, 1.55 - 0.55 * t, 8 * (1 - t)],
  tip: (t) => [0, 0, 1, -23 + 38 * t],
  sink: (t) => [0, 0, 1.38 - 0.66 * t, -38 * t],
  clock: (t) => [0, 0, 1, Math.floor(t * 8) * 6],
  unfold: (t) => [0, 0, 0.5 + 0.5 * t, 14 * (1 - t)],
  reverse: (t) => [20 * (1 - t), 0, 1, -60 * t],
  bloom: (t) => [0, 0, 0.42 + 0.8 * t, 9 * t],
  split: (t) => [11 * t, 0, 0.82 + 0.18 * t, 0],
  rain: (t) => [0, 22 * t - 12, 1, 0],
};
let activeEffect;
function prepareTechnique(name, ability) {
  const id = ability === "Ripple" ? name : ability;
  activeEffect = techniques.get(id);
  const hamon = id === "Jonathan Joestar";
  scene.toggleAttribute("data-hamon", hamon);
  $("current").style.display = hamon ? "block" : "none";
  $("technique-art").style.display = hamon ? "none" : "block";
  $("technique-art").style.setProperty("--energy", activeEffect.color);
  strokes.forEach((p) => p.setAttribute("d", activeEffect.path));
  document.querySelector('label[for="charge"]').textContent = [
    "Ripple",
    "Ripple scarf",
    "Bubble Launcher",
  ].includes(ability)
    ? "Channel Hamon"
    : "Reveal the second layer";
  quiet();
  previousCharge = 0;
  armed = true;
}
function conduct(t) {
  soundtrack(t);
  if (!scene.hasAttribute("data-hamon")) {
    const { movement } = activeEffect;
    const [x, y, scale, angle] = poses[movement](t);
    const pivot = movement === "flight" ? 0 : 50;
    const art = $("technique-art");
    art.style.opacity = Math.min(1, t * 3);
    strokes.forEach((path, i) => {
      const echo =
        i === 0 && ["strike", "flight", "split", "reverse"].includes(movement);
      const offset = echo ? -10 * t : 0;
      path.setAttribute(
        "transform",
        `translate(${x + offset} ${y - offset * 0.4}) translate(${pivot} ${pivot}) rotate(${angle}) scale(${scale}) translate(${-pivot} ${-pivot})`,
      );
      path.style.strokeDashoffset = String(
        1 - Math.min(1, t * (movement === "trace" ? 1.2 : 2.6)),
      );
    });
    return;
  }
  const energy = $("current");
  energy.style.opacity = t;
  [...energy.children].forEach((bolt, k) => {
    let d = "M32 61";
    for (let s = 1; s <= 22; s++) {
      const f = s / 22,
        phase = motion.matches ? 0 : t * 14;
      const x = 32 + f * (10 + 54 * t);
      const y =
        61 +
        (k - 2) * f * 12 +
        Math.sin(s * 2.3 + k + phase) * f * 7 +
        Math.cos(s * 0.7 + phase) * 3;
      d += " L" + x.toFixed(2) + " " + y.toFixed(2);
    }
    bolt.setAttribute("d", d);
  });
  $("actor").style.filter =
    `drop-shadow(0 0 ${2 + 13 * t}px rgba(255,211,57,${t})) drop-shadow(4px 4px 0 #20152e88)`;
}
const scores = [
  [146.83, [0, 7, 12], "triangle"],
  [164.81, [0, 3, 10], "sawtooth"],
  [110, [0, 7, 5], "square"],
  [196, [0, 4, 9], "sine"],
  [174.61, [0, 3, 7, 14], "triangle"],
  [130.81, [0, 6, 10], "sine"],
  [146.83, [0, 5, 12], "triangle"],
  [185, [0, 2, 9], "sine"],
  [155.56, [0, 7, 10], "triangle"],
];
const samples = {
  trace: "laserSmall",
  flight: "impactMetal",
  drain: "slime",
  coil: "engineCircular",
  lift: "forceField",
  wave: "slime",
  slash: "impactMetal",
  strike: "explosionCrunch",
  rise: "thrusterFire",
  converge: "impactMetal",
  tip: "computerNoise",
  sink: "lowFrequency_explosion",
  clock: "computerNoise",
  unfold: "forceField",
  reverse: "computerNoise",
  bloom: "slime",
  split: "laserSmall",
  rain: "thrusterFire",
};
let context, volume, sample;
let soundOn = false,
  armed = true,
  previousCharge = 0,
  lastGrain = 0;
const notes = new Set();
function quiet() {
  if (sample) {
    sample.pause();
    sample = null;
  }
  for (const osc of notes) {
    try {
      osc.stop();
    } catch {}
  }
  notes.clear();
}
function note(freq, delay, duration, type, level, end = freq) {
  const at = context.currentTime + delay;
  const osc = context.createOscillator(),
    env = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  osc.frequency.exponentialRampToValueAtTime(end, at + duration);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(level, at + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(env).connect(volume);
  notes.add(osc);
  osc.onended = () => {
    notes.delete(osc);
    osc.disconnect();
    env.disconnect();
  };
  osc.start(at);
  osc.stop(at + duration + 0.02);
}
function chord(reverse = false) {
  const [root, steps, type] = scores[currentPart];
  (reverse ? [...steps].reverse() : steps).forEach((step, i) =>
    note(root * 2 ** (step / 12), i * 0.075, 0.16, type, 0.12),
  );
}
function soundtrack(t) {
  if (!soundOn || context.state !== "running") {
    previousCharge = t;
    return;
  }
  const [root, , type] = scores[currentPart];
  const now = context.currentTime;
  if (Math.abs(t - previousCharge) > 0.002 && now - lastGrain > 0.06) {
    lastGrain = now;
    const pitch = root * (0.6 + t * 0.9 + currentCast * 0.024);
    note(
      pitch,
      0,
      0.115,
      type,
      0.055,
      pitch * (t > previousCharge ? 1.16 : 0.84),
    );
  }
  if (armed && t >= 0.72) {
    armed = false;
    sample?.pause();
    sample = new Audio(
      "assets/audio/" + samples[activeEffect.movement] + "_000.ogg",
    );
    sample.volume = 0.19;
    sample.playbackRate = 0.83 + (currentCast % 7) * 0.065;
    sample.play().catch(() => {});
    if (activeEffect.movement === "strike") {
      for (let i = 0; i < 4; i++)
        note(150 - i * 13, i * 0.055, 0.09, "triangle", 0.25, 42);
    } else chord();
  } else if (!armed && t < 0.22) {
    armed = true;
    chord(true);
  }
  previousCharge = t;
}
$("audio-switch").onclick = async () => {
  if (!context) {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) {
      $("audio-switch").textContent = "Audio unavailable";
      return;
    }
    context = new AudioEngine();
    volume = context.createGain();
    volume.gain.value = 0.32;
    volume.connect(context.destination);
  }
  soundOn = !soundOn;
  $("audio-switch").setAttribute("aria-pressed", String(soundOn));
  $("audio-switch").textContent = soundOn ? "Sound on" : "Sound off";
  if (soundOn) {
    await context.resume();
    if (soundOn) chord();
  } else quiet();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) quiet();
});
const partButtons = [];
let currentPart = 2;
let currentCast = 0;
let playback = 0;
function terminateReveal() {
  cancelAnimationFrame(playback);
  playback = 0;
}
function showImage(id, key) {
  const el = $(id);
  const path = animeCatalog.art[key]?.image;
  el.hidden = !path;
  if (path) el.src = path;
  else el.removeAttribute("src");
}
function expose(value) {
  const t = value / 100;
  conduct(t);
  $("charge").value = value;
  $("actor").style.transform = `translateX(${-12 * t}%) rotate(${-3 * t}deg)`;
  $("power").style.opacity = t;
  $("power").style.transform =
    `translateX(${18 * (1 - t)}%) scale(${0.72 + 0.28 * t})`;
  if ($("power").hidden)
    $("wordmark").textContent =
      t >= 0.45
        ? $("signature").textContent
        : $("actor").hidden
          ? $("subject").textContent.split(" ")[0]
          : chapters[currentPart][4];
  $("wordmark").style.transform = `rotate(-8deg) scale(${1 + 0.12 * t})`;
  $("wordmark").style.opacity = 0.65 + 0.35 * t;
  $("signature").hidden = value < 25;
  $("trigger").textContent = value >= 50 ? "Reset reveal" : "Activate";
}
function pickCast(index) {
  terminateReveal();
  const records = animeCatalog.parts[currentPart].cast;
  currentCast = (index + records.length) % records.length;
  const [name, ability, actor, power] = records[currentCast];
  $("cast").selectedIndex = currentCast;
  $("subject").textContent = name;
  $("signature").textContent = ability.replace(" (Stand)", "");
  $("sequence").textContent =
    "Encounter " +
    String(currentCast + 1).padStart(2, "0") +
    " / " +
    String(records.length).padStart(2, "0");
  showImage("actor", actor);
  showImage("power", power);
  $("wordmark").textContent = actor
    ? chapters[currentPart][4]
    : name.split(" ")[0];
  $("actor").style.filter = "";
  prepareTechnique(name, ability, power);
  [...$("ledger").rows].forEach((row, i) =>
    row.setAttribute("aria-current", String(i === currentCast)),
  );
  expose(0);
  if (!motion.matches)
    scene.animate([{ clipPath: "inset(0 8% 0 0)" }, { clipPath: "inset(0)" }], {
      duration: 260,
      easing: "ease-out",
    });
}
function openPart(i) {
  currentPart = i;
  drawGuide(i);
  const part = animeCatalog.parts[i];
  const [location, description, paper, spot] = chapters[i];
  partButtons.forEach((b, n) =>
    b.setAttribute("aria-pressed", String(n === i)),
  );
  $("archive").style.setProperty("--paper", paper);
  $("archive").style.setProperty("--spot", spot);
  $("chapter").textContent = part.name;
  $("issue").textContent = "Part 0" + (i + 1) + " / " + location;
  $("synopsis").textContent = description;
  $("cast").replaceChildren(...part.cast.map(([name]) => new Option(name)));
  pickCast(0);
  if (soundOn && context.state === "running") chord();
}
animeCatalog.parts.forEach((p, i) => {
  const b = document.createElement("button");
  b.textContent = "0" + (i + 1);
  b.title = p.name;
  b.setAttribute("aria-label", "Part " + (i + 1) + ", " + p.name);
  b.onclick = () => openPart(i);
  partButtons.push(b);
  $("parts").append(b);
});
$("prev").onclick = () => pickCast(currentCast - 1);
$("next").onclick = () => pickCast(currentCast + 1);
$("cast").onchange = (e) => pickCast(e.target.selectedIndex);
$("charge").oninput = (e) => {
  terminateReveal();
  expose(Number(e.target.value));
};
$("trigger").onclick = () => {
  terminateReveal();
  const from = Number($("charge").value),
    to = from >= 50 ? 0 : 100;
  if (motion.matches) {
    expose(to);
    return;
  }
  const start = performance.now();
  function frame(now) {
    const t = Math.min((now - start) / 520, 1);
    expose(from + (to - from) * (1 - (1 - t) ** 3));
    if (t < 1) playback = requestAnimationFrame(frame);
  }
  playback = requestAnimationFrame(frame);
};
let activePointer = null;
function scrubScene(event) {
  const bounds = scene.getBoundingClientRect();
  expose(100 * clamp((event.clientX - bounds.left) / bounds.width, 0, 1));
}
scene.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest("button"))
    return;
  terminateReveal();
  activePointer = event.pointerId;
  scene.setPointerCapture(activePointer);
  scrubScene(event);
});
scene.addEventListener("pointermove", (event) => {
  if (event.pointerId === activePointer) scrubScene(event);
});
scene.addEventListener("lostpointercapture", () => {
  activePointer = null;
});
$("inspect-object").onclick = () => {
  $("relic").open = true;
  $("relic").querySelector("summary").focus({ preventScroll: true });
  $("relic").scrollIntoView({ block: "center" });
};
openPart(currentPart);
