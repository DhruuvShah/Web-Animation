import "./style.css";
import { animate, createTimeline, stagger } from "animejs";

const stations = [
  {
    name: "Soft Focus",
    fm: "88.4",
    genre: "Ambient",
    sleeve: "#bcabff",
    label: "#dbff64",
    bpm: 72,
    wave: "sine",
    root: 130.81,
    notes: [0, 7, 12, 14, 7, 3, 10, 7],
    description: "Slow keys and warm bass for the hours before the city wakes.",
  },
  {
    name: "Night Bus",
    fm: "96.2",
    genre: "Electro",
    sleeve: "#a5d9ff",
    label: "#ff92bb",
    bpm: 114,
    wave: "triangle",
    root: 110,
    notes: [0, 12, 7, 3, 0, 10, 7, 15],
    description:
      "A clipped bassline and a steady kick for the last ride across town.",
  },
  {
    name: "Air Wave",
    fm: "104.8",
    genre: "Minimal",
    sleeve: "#d4f68a",
    label: "#9db5ff",
    bpm: 94,
    wave: "sine",
    root: 174.61,
    notes: [0, 7, 16, 12, 19, 12, 7, 4],
    description: "Bright ascending tones drift over a soft, two-note pulse.",
  },
];

const $ = (selector) => document.querySelector(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let selected = 0;
let playing = false;
let busy = false;
let audio;
let master;
let bus;
let timer;
let beat = 0;
let nextBeat = 0;

for (let i = 0; i < 10; i++) $(".meter").append(document.createElement("i"));
const spin = animate(".vinyl", {
  rotate: "1turn",
  duration: 10000,
  loop: true,
  ease: "linear",
  autoplay: false,
});
const meter = animate(".meter i", {
  scaleY: [0.25, 1],
  delay: stagger(70, { from: "center" }),
  duration: 390,
  loop: true,
  alternate: true,
  autoplay: false,
});
const sleeveChange = createTimeline({ autoplay: false })
  .add(".stripes", { scaleX: [0.55, 1], duration: 350, ease: "outExpo" })
  .add("#cover-title", { y: [16, 0], opacity: [0.35, 1], duration: 380 }, 0);

function reflectPlayback() {
  $("#transport").textContent = playing ? "Pause station" : "Play station";
  $(".play-icon").textContent = playing ? "Ⅱ" : "▶";
  for (const animation of [spin, meter]) {
    if (playing && !reduced.matches) animation.play();
    else animation.pause();
  }
}
reduced.addEventListener("change", reflectPlayback);

function tone(
  frequency,
  time,
  duration,
  wave,
  strength,
  endFrequency = frequency,
) {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(frequency, time);
  oscillator.frequency.exponentialRampToValueAtTime(
    endFrequency,
    time + duration,
  );
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(strength, time + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  oscillator.connect(gain).connect(bus);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
  oscillator.start(time);
  oscillator.stop(time + duration + 0.01);
}

function schedule() {
  const station = stations[selected];
  const step = 30 / station.bpm;
  nextBeat = Math.max(nextBeat, audio.currentTime);
  while (nextBeat < audio.currentTime + 0.12) {
    const note = station.notes[beat % station.notes.length];
    tone(
      station.root * 2 ** (note / 12),
      nextBeat,
      step * 1.6,
      station.wave,
      0.22,
    );
    if (beat % 4 === 0)
      tone(station.root / 2, nextBeat, step * 3, "sine", 0.27);
    if (selected === 1 && beat % 2 === 0)
      tone(116, nextBeat, 0.16, "sine", 0.34, 45);
    nextBeat += step;
    beat++;
  }
}

function startLoop() {
  silenceLoop();
  bus = audio.createGain();
  bus.connect(master);
  beat = 0;
  nextBeat = audio.currentTime + 0.025;
  schedule();
  timer = setInterval(schedule, 50);
}

function silenceLoop() {
  clearInterval(timer);
  if (!bus) return;
  const previous = bus;
  previous.gain.setTargetAtTime(0, audio.currentTime, 0.008);
  setTimeout(() => previous.disconnect(), 80);
  bus = null;
}

$(".play").addEventListener("click", async () => {
  if (busy) return;
  busy = true;
  try {
    if (playing) {
      silenceLoop();
      playing = false;
    } else {
      if (!audio) {
        audio = new AudioContext();
        master = audio.createGain();
        master.gain.value = Number($(".volume input").value) / 100;
        master.connect(audio.destination);
      }
      await audio.resume();
      startLoop();
      playing = true;
    }
    $("#message").textContent = "";
  } catch {
    silenceLoop();
    playing = false;
    $("#message").textContent =
      "Playback is unavailable. Try a browser with Web Audio support.";
  } finally {
    busy = false;
    reflectPlayback();
  }
});

function tune(index) {
  const previous = selected;
  selected = index;
  const channels = $("#channels");
  if (reduced.matches || previous === index) {
    channels.style.setProperty("--lens-y", index * 100 + "%");
  } else {
    animate(channels, {
      "--lens-y": index * 100 + "%",
      duration: 380,
      ease: "outCubic",
    });
  }
  const station = stations[index];
  $("#title").textContent = station.name;
  const [first, last] = station.name.split(" ");
  $("#cover-title").replaceChildren(first, document.createElement("br"), last);
  $("#genre").textContent = station.genre;
  $("#description").textContent = station.description;
  $("#frequency").textContent = station.fm;
  $("#catalog").textContent = "PR—00" + (index + 1);
  $(".scale i").style.left = (Number(station.fm) - 86) * 5 + "%";
  document.documentElement.style.setProperty("--sleeve", station.sleeve);
  document.documentElement.style.setProperty("--label", station.label);
  [...$("#channels").children].forEach((button, i) =>
    button.setAttribute("aria-pressed", String(i === index)),
  );
  if (!reduced.matches) sleeveChange.restart();
  if (playing) startLoop();
}

stations.forEach((station, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "station";
  const name = document.createElement("strong");
  const frequency = document.createElement("small");
  name.textContent = station.name;
  frequency.textContent = station.fm + " FM";
  button.append(name, frequency);
  button.addEventListener("click", () => {
    if (selected !== index) tune(index);
  });
  $("#channels").append(button);
});
$(".volume input").addEventListener("input", (event) => {
  $("#level").textContent = event.target.value + "%";
  event.target.style.setProperty("--volume", event.target.value + "%");
  if (master)
    master.gain.setTargetAtTime(
      Number(event.target.value) / 100,
      audio.currentTime,
      0.015,
    );
});
tune(0);
