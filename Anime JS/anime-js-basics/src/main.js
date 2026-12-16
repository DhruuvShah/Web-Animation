import "./style.css";
import { animate, stagger, createTimeline, onScroll } from "animejs";


const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const state = { phase: 0 };

function draw() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-0.34);
  const scale = Math.min(w / 390, h / 385);
  ctx.scale(scale, scale);
  for (let i = 0; i < 51; i++) {
    const t = i / 50;
    const angle = state.phase + t * 4.8;
    const radius = 68 + 30 * Math.sin(t * Math.PI);
    ctx.save();
    ctx.translate(31 * Math.sin(angle), 129 - t * 258);
    ctx.rotate(0.43 * Math.cos(angle));
    const metal = ctx.createLinearGradient(-radius, 0, radius, 0);
    for (const [offset, color] of [
      [0, "#74381e"],
      [0.12, "#ffbc81"],
      [0.28, "#b9673d"],
      [0.48, "#512716"],
      [0.73, "#efa46e"],
      [0.86, "#ffe0bd"],
      [1, "#854825"],
    ]) {
      metal.addColorStop(offset, color);
    }
    ctx.strokeStyle = metal;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, 22 + 7 * Math.cos(angle), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

new ResizeObserver(() => {
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.clientWidth * ratio;
  canvas.height = canvas.clientHeight * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw();
}).observe(canvas);

const orbit = animate(state, {
  phase: Math.PI * 2,
  duration: 16000,
  loop: true,
  ease: "linear",
  autoplay: !reduced,
  onUpdate: draw,
});
const motion = document.querySelector("#motion");
function labelMotion() {
  motion.textContent = orbit.paused ? "Play motion" : "Pause motion";
}
motion.onclick = () => {
  if (orbit.paused) orbit.play();
  else orbit.pause();
  labelMotion();
};
labelMotion();

if (!reduced) {
  createTimeline()
    .add(canvas, { scale: [1.15, 1], duration: 1000, ease: "outCubic" })
    .add(
      "h1 > *",
      { y: [40, 0], opacity: [0, 1], delay: stagger(100), ease: "outExpo" },
      0,
    );
}

const studies = [
  [
    "Quarter turn",
    "Turn a copper tile through ninety degrees.",
    1,
    "Rotate",
    (nodes) =>
      animate(nodes, { rotate: "+=90", duration: 500, ease: "outExpo" }),
  ],
  [
    "Phase shift",
    "Six bars rise in a wave from the centre.",
    6,
    "Play",
    (nodes) =>
      animate(nodes, {
        opacity: [0, 1],
        y: [40, 0],
        delay: stagger(80, { from: "center" }),
        ease: "outQuad",
      }),
  ],
  [
    "Overlap",
    "Four movements share one timeline.",
    4,
    "Play",
    (nodes) => {
      const timeline = createTimeline();
      nodes.forEach((node, i) =>
        timeline.add(
          node,
          { x: [-46, 46, 0], duration: 800, ease: "inOutCubic" },
          [0, 300, 0, 800][i],
        ),
      );
      return timeline;
    },
  ],
  [
    "Gravity",
    "A sphere falls and fades into the field.",
    1,
    "Drop",
    (nodes) =>
      animate(nodes, {
        y: [-44, 50],
        opacity: [1, 0],
        duration: 1400,
        ease: "outExpo",
      }),
  ],
  [
    "Waypoints",
    "A tile moves, holds, then returns to its origin.",
    1,
    "Play",
    (nodes) =>
      animate(nodes, {
        x: [0, -40, -40, 62, 62, 0],
        rotate: [0, 360],
        duration: 1800,
      }),
  ],
  [
    "Elastic return",
    "Four tiles spring back in reverse order.",
    4,
    "Play",
    (nodes) =>
      animate(nodes, {
        y: [55, 0],
        opacity: [0, 1],
        delay: stagger(100, { from: "last" }),
        ease: "outElastic",
      }),
  ],
  [
    "Side step",
    "Move the copper stick one notch along its track.",
    1,
    "Nudge",
    ([stick]) => {
      const stops = [0, 32, 64, 32, 0, -32, -64, -32];
      const next = (Number(stick.dataset.stop || 0) + 1) % stops.length;
      stick.dataset.stop = next;
      return animate(stick, { x: stops[next], duration: 300, ease: "outExpo" });
    },
  ],
  [
    "Rolling stock",
    "A tile travels out and rolls back home.",
    1,
    "Roll",
    (nodes) =>
      animate(nodes, {
        x: [-55, 55],
        rotate: [0, 360],
        alternate: true,
        loop: 1,
        duration: 900,
      }),
  ],
  [
    "Scroll exposure",
    "Scroll to uncover the archive’s original smiley.",
    1,
    "Reveal",
    (nodes) =>
      animate(nodes, {
        clipPath: ["inset(0 90% 0 0)", "inset(0 0% 0 0)"],
        duration: 750,
      }),
  ],
];

for (const [title, description, count, action, play] of studies) {
  const card = document.createElement("article");
  card.className = title.toLowerCase().replaceAll(" ", "-");
  card.innerHTML =
    '<div class="stage" aria-hidden="true"></div><div class="card-head"><h3></h3><button></button></div><p></p>';
  card.querySelector("h3").textContent = title;
  card.querySelector("p").textContent = description;
  const button = card.querySelector("button");
  button.textContent = action;
  button.setAttribute("aria-label", action + " — " + title);
  const stage = card.querySelector(".stage");
  for (let i = 0; i < count; i++) {
    const shape = document.createElement(
      title === "Scroll exposure" ? "img" : "span",
    );
    shape.className = title === "Gravity" ? "shape ball" : "shape";
    if (shape instanceof HTMLImageElement) {
      shape.src = "/smiley.webp";
      shape.alt = "";
      shape.style.cssText =
        "width:84px;height:84px;background:none;object-fit:contain";
    }
    stage.append(shape);
  }
  document.querySelector(".grid").append(card);
  const nodes = Array.from(stage.children);
  let current;
  button.onclick = () => {
    current?.cancel();
    current = play(nodes);
  };
  if (title === "Scroll exposure" && !reduced) {
    animate(stage, {
      x: [-28, 0],
      clipPath: ["inset(0 75% 0 0)", "inset(0 0% 0 0)"],
      ease: "linear",
      autoplay: onScroll({
        target: card,
        enter: "bottom top",
        leave: "center center",
        sync: true,
      }),
    });
  }
}

