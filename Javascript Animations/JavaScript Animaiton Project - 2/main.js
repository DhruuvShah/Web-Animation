const imageSources = [
  "./assets/image1.png",
  "./assets/image2.png",
  "./assets/image3.png",
  "./assets/image4.png",
  "./assets/image5.png",
  "./assets/image6.png",
  "./assets/image7.png",
  "./assets/image8.png",
  "./assets/image9.png",
  "./assets/image10.png",
  "./assets/image11.png",
];

function workName(index) {
  return "Work " + String(index + 1).padStart(2, "0");
}

const COLUM_BASE = [7, 44, 74];
const CLUSTER_GAP = 720;
const COL_STAGGER = [20, 160, 80];

const imageData = imageSources.map((src, i) => {
  const colIndex = i % 3;
  const clusterIndex = Math.floor(i / 3);

  const jitterX = ((i * 17) % 12) - 6;
  const jitterY = (i * 37) % 90;
  const sizeVariation = (i * 53) % 110;
  const speedVariation = ((i * 13) % 21) / 100;

  return {
    src,
    leftPct: COLUM_BASE[colIndex] + jitterX,
    relativeTop:
      60 + clusterIndex * CLUSTER_GAP + COL_STAGGER[colIndex] + jitterY,
    width: 280 + sizeVariation,
    speed: 0.9 + speedVariation,
  };
});

const gallery = document.getElementById("gallery");
const imageElements = [];

if (gallery) {
  imageData.forEach((data, i) => {
    const img = document.createElement("img");
    img.src = data.src;
    img.alt = workName(i);
    img.className = `gallery-item`;
    img.style.width = `${data.width}px`;
    img.style.height = "auto";
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "work-trigger";
    trigger.tabIndex = -1;
    trigger.style.width = img.style.width;
    trigger.append(img);
    trigger.addEventListener("click", () => showWork(i));
    gallery.append(trigger);

    imageElements.push({
      element: trigger,
      leftPct: data.leftPct,
      relativeTop: data.relativeTop,
      speed: data.speed,
    });
  });
}

const scrollSpacer = document.getElementById("scroll-space");
if (scrollSpacer && imageData.length > 0) {
  const maxRelativeTop = Math.max(...imageData.map((d) => d.relativeTop));
  scrollSpacer.style.height = `${maxRelativeTop + window.innerHeight + 800}px`;
}

let targetScroll = window.scrollY;
let currentScroll = window.scrollY;

const ease = 0.085;

window.addEventListener(
  "scroll",
  () => {
    targetScroll = window.scrollY;
  },
  { passive: true },
);

function animate() {
  currentScroll += (targetScroll - currentScroll) * ease;
  document
    .getElementById("app")
    .classList.toggle("browsing", currentScroll > 80);
  const screenWidth = window.innerWidth;
  const screenHeight = window.innerHeight;

  imageElements.forEach((item) => {
    const leftPx = (item.leftPct / 100) * screenWidth;
    const yPos = screenHeight + item.relativeTop - currentScroll * item.speed;
    item.element.style.transform = `translate3d(${leftPx}px, ${yPos}px, 0)`;
  });

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

const pupil = document.getElementById("pupil");
const eyeContainer = document.getElementById("eye");

if (pupil && eyeContainer) {
  window.addEventListener("mousemove", (e) => {
    const rect = eyeContainer.getBoundingClientRect();
    const eyeCenterX = rect.left + rect.width / 2;
    const eyeCenterY = rect.top + rect.height / 2;
    const deltaX = e.clientX - eyeCenterX;
    const deltaY = e.clientY - eyeCenterY;
    const dist = Math.hypot(deltaX, deltaY);
    const maxMove = 4;
    const moveX =
      dist > 0 ? (deltaX / dist) * Math.min(dist * 0.05, maxMove) : 0;
    const moveY =
      dist > 0 ? (deltaY / dist) * Math.min(dist * 0.05, maxMove) : 0;

    pupil.style.transform = `translate(${moveX}px, ${moveY}px)`;
  });
}

const viewer = document.querySelector("#viewer");
const thumbs = document.querySelector("#thumbs");
const detail = document.querySelector("#detail");
const heading = document.querySelector("#viewer-title");
const closeButton = document.querySelector("#close-viewer");
let selected = 0;

function showIndex() {
  detail.hidden = true;
  thumbs.hidden = false;
  heading.textContent = "Visual index";
  if (!viewer.open) viewer.showModal();
  thumbs.children[selected].focus();
}

function showWork(index) {
  selected = (index + imageSources.length) % imageSources.length;
  const name =
    workName(selected) + " / " + (selected + 1) + " / " + imageSources.length;
  heading.textContent = name;
  const image = document.querySelector("#large-work");
  image.src = imageSources[selected];
  image.alt = name;
  thumbs.hidden = true;
  detail.hidden = false;
  if (!viewer.open) viewer.showModal();
  if (!detail.contains(document.activeElement)) closeButton.focus();
}

imageSources.forEach((src, index) => {
  const button = document.createElement("button");
  const image = document.createElement("img");
  image.src = src;
  image.alt = "View " + workName(index);
  button.append(image);
  button.addEventListener("click", () => showWork(index));
  thumbs.append(button);
});
document
  .querySelectorAll("[data-index]")
  .forEach((button) => button.addEventListener("click", showIndex));
closeButton.addEventListener("click", () => viewer.close());
document
  .querySelector("#prev")
  .addEventListener("click", () => showWork(selected - 1));
document
  .querySelector("#next")
  .addEventListener("click", () => showWork(selected + 1));
viewer.addEventListener("keydown", (event) => {
  if (detail.hidden) return;
  if (event.key === "ArrowLeft") showWork(selected - 1);
  if (event.key === "ArrowRight") showWork(selected + 1);
});

document.querySelectorAll("[data-open]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const panel = document.getElementById(trigger.dataset.open);
    panel.showModal();
  });
});
imageSources.forEach((src, i) => {
  const title = workName(i);
  const button = document.createElement("button");
  const preview = document.createElement("img");
  preview.src = imageSources[i];
  preview.alt = "";
  button.append(preview, title);
  button.addEventListener("click", () => {
    document.querySelector("#artist").close();
    showWork(i);
  });
  document.querySelector("#series").append(button);
});
const edition = document.querySelector("#edition");
const size = document.querySelector("#size");
const proof = document.querySelector("#proof");
const feedback = document.querySelector("#feedback");
imageSources.forEach((_, i) => edition.add(new Option(workName(i), i)));
function updateProof() {
  const index = Number(edition.value);
  proof.src = imageSources[index];
  proof.alt = workName(index) + " print proof";
  proof.style.setProperty("--inset", size.value === "A3" ? "8px" : "20px");
  document.querySelector("#price").textContent =
    size.value === "A3" ? "EUR 36" : "EUR 24";
  feedback.textContent = "";
}
edition.addEventListener("change", updateProof);
size.addEventListener("change", updateProof);
updateProof();
const saved = document.querySelector("#saved");
const savedKeys = new Set();
document.querySelector("#save-proof").addEventListener("click", () => {
  const key = workName(Number(edition.value)) + " / " + size.value;
  if (savedKeys.has(key)) {
    feedback.textContent = "That proof is already on your list.";
    return;
  }
  savedKeys.add(key);
  const row = document.createElement("li");
  const remove = document.createElement("button");
  remove.textContent = "Remove";
  remove.setAttribute("aria-label", "Remove " + key);
  remove.addEventListener("click", () => {
    savedKeys.delete(key);
    row.remove();
    saved.hidden = !savedKeys.size;
    feedback.textContent = key + " removed.";
    document.querySelector("#save-proof").focus();
  });
  row.append(key, remove);
  saved.querySelector("ul").append(row);
  saved.hidden = false;
  feedback.textContent = key + " saved.";
});
