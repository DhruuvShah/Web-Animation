import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
const studies = [
  {
    name: "Fold",
    paper: "#f9b293",
    inks: ["#cc3d20", "#332a53"],
    subtitle: "Parallel creases",
  },
  {
    name: "Tide",
    paper: "#d5e9d4",
    inks: ["#248888", "#332f68"],
    subtitle: "Interference field",
  },
  {
    name: "Orbit",
    paper: "#f3d25f",
    inks: ["#dc672d", "#30352c"],
    subtitle: "Eccentric circles",
  },
];
const get = (id) => document.getElementById(id);
const preview = get("preview");
const proof = get("proof");
const register = get("register");
const media = gsap.matchMedia();
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const state = { registration: 0 };
let selected = 0;
let plates = [];
let impression;
let finished = false;

function makePlate(pass) {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 900;
  const ctx = canvas.getContext("2d");
  ctx.strokeStyle = studies[selected].inks[pass];
  ctx.lineWidth = selected === 0 ? 11 : 7;
  ctx.save();
  ctx.beginPath();
  ctx.rect(36, 100, 648, 574);
  ctx.clip();
  for (let i = 0; i < 34; i++) {
    ctx.beginPath();
    if (selected === 0) {
      const y = 95 + i * 17;
      const peak = pass ? 507 : 247;
      ctx.moveTo(-30, y + 175);
      ctx.lineTo(peak, y - 132);
      ctx.lineTo(760, y + 145);
    } else if (selected === 1) {
      const y = 80 + i * 17;
      ctx.moveTo(5, y);
      ctx.bezierCurveTo(
        pass ? 245 : 130,
        y - 218,
        pass ? 344 : 470,
        y + 255,
        730,
        y - 38,
      );
    } else {
      ctx.ellipse(
        pass ? 448 : 275,
        385,
        12 + i * 11,
        15 + i * 12,
        pass ? 0.38 : -0.38,
        0,
        Math.PI * 2,
      );
    }
    ctx.stroke();
  }
  ctx.restore();
  for (const x of [27, 693])
    for (const y of [85, 683]) {
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 7, y);
      ctx.lineTo(x + 7, y);
      ctx.moveTo(x, y - 7);
      ctx.lineTo(x, y + 7);
      ctx.stroke();
    }
  return canvas;
}

const grain = document.createElement("canvas");
grain.width = grain.height = 128;
const grainContext = grain.getContext("2d");
const pixels = grainContext.createImageData(128, 128);
let seed = 713;
for (let n = 3; n < pixels.data.length; n += 4) {
  seed = (seed * 16807) % 2147483647;
  pixels.data[n] = seed % 22;
}
grainContext.putImageData(pixels, 0, 0);

function printSheet(canvas, registration) {
  const ctx = canvas.getContext("2d");
  const { name, paper, subtitle } = studies[selected];
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 720, 900);
  ctx.fillStyle = "#262722";
  ctx.font = "bold 22px monospace";
  ctx.fillText("PULL PROOF", 36, 54);
  ctx.textAlign = "right";
  ctx.fillText("OPTICAL STUDIES   /   0" + (selected + 1), 684, 54);
  ctx.textAlign = "left";
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  const offset = (1 - registration) * 108;
  ctx.drawImage(plates[0], -offset, 0);
  ctx.drawImage(plates[1], offset, offset * 0.42);
  ctx.restore();
  ctx.font = "italic 132px Georgia";
  ctx.fillText(name, 33, 808);
  ctx.fillRect(36, 835, 648, 2);
  ctx.font = "20px monospace";
  ctx.fillText(subtitle.toUpperCase(), 36, 871);
  ctx.textAlign = "right";
  ctx.fillText("ED. 0" + (selected + 1) + " / 03", 684, 871);
  ctx.textAlign = "left";
  ctx.fillStyle = ctx.createPattern(grain, "repeat");
  ctx.fillRect(0, 0, 720, 900);
}
function render() {
  const percent = Math.round(state.registration * 100);
  register.value = percent;
  get("percentage").value = percent + "%";
  printSheet(proof, state.registration);
}
function clearImpression() {
  finished = false;
  get("save").hidden = true;
  get("status").textContent = "";
}
function selectStudy(index) {
  impression?.kill();
  selected = index;
  clearImpression();
  plates = [makePlate(0), makePlate(1)];
  document
    .querySelectorAll("[data-study]")
    .forEach((button, i) =>
      button.setAttribute("aria-pressed", String(index === i)),
    );
  const study = studies[index];
  preview.setAttribute(
    "aria-label",
    study.name + " optical print, " + study.subtitle,
  );
  get("caption").textContent =
    "0" + (index + 1) + " / " + study.name + " study";
  get("stock").textContent = study.name + " / " + study.subtitle;
  printSheet(preview, 1);
  state.registration = 0;
  render();
  if (!reduced.matches)
    gsap.fromTo(
      preview,
      { rotation: -2, y: 6 },
      {
        rotation: 2,
        y: 0,
        duration: 0.42,
        ease: "power2.out",
        overwrite: true,
      },
    );
}
document
  .querySelectorAll("[data-study]")
  .forEach(
    (button) =>
      (button.onclick = () => selectStudy(Number(button.dataset.study))),
  );
register.oninput = () => {
  impression?.kill();
  clearImpression();
  state.registration = Number(register.value) / 100;
  render();
};
get("pull").onclick = () => {
  impression?.kill();
  clearImpression();
  impression = gsap.timeline({
    onComplete: () => {
      finished = true;
      get("save").hidden = false;
      get("status").textContent = studies[selected].name + " impression ready.";
    },
  });
  impression
    .to(state, {
      registration: 1,
      duration: reduced.matches ? 0 : 0.55,
      ease: "power2.inOut",
      onUpdate: render,
    })
    .fromTo(
      proof,
      { scale: 1 },
      {
        scale: reduced.matches ? 1 : 0.98,
        yoyo: true,
        repeat: 1,
        duration: reduced.matches ? 0 : 0.13,
      },
    );
};
get("save").onclick = () => {
  const link = document.createElement("a");
  link.download = "pull-proof-" + studies[selected].name.toLowerCase() + ".png";
  link.href = proof.toDataURL("image/png");
  link.click();
};
selectStudy(0);
media.add("(prefers-reduced-motion: no-preference)", () => {
  gsap.from(".intro > *", {
    y: 14,
    opacity: 0,
    stagger: 0.065,
    duration: 0.5,
    ease: "power2.out",
  });
});
media.add(
  "(min-width: 761px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)",
  () => {
    const scrollPlate = { position: 0 };
    gsap.to(scrollPlate, {
      position: 1,
      ease: "none",
      scrollTrigger: {
        trigger: "#press",
        start: "top top",
        end: "+=65%",
        pin: true,
        scrub: true,
      },
      onUpdate: () => {
        if (
          finished ||
          impression?.isActive() ||
          document.activeElement === register
        )
          return;
        state.registration = scrollPlate.position;
        render();
      },
    });
  },
);
