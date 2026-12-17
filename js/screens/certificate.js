import * as S from "../state.js";
import { el, toast, fmtDate } from "../ui.js";
import { play } from "../sound.js";
import { FINAL_BOSS_ID, WORLDS, NODES } from "../../content/index.js";

const W = 1600, H = 1131; // A4 landscape ratio

export default function certificateScreen(root, _p, { go }) {
  const s = S.getState();
  if (!S.isDone(FINAL_BOSS_ID)) {
    root.append(el("div", { class: "page-wrap" }, el("section", { class: "pixel-box center" },
      el("h1", {}, "📜 Certificate of Mastery"),
      el("p", {}, "Defeat the final boss of World 7 to earn your certificate."),
      el("button", { class: "btn btn-gold", onclick: () => go("map") }, "Back to the map"))));
    return;
  }
  if (!s.certificate) { s.certificate = { name: s.name, date: new Date().toISOString() }; S.save(); }

  const canvas = el("canvas", { width: W, height: H, class: "cert-canvas", role: "img", "aria-label": `Certificate of Mastery for ${s.certificate.name}` });
  const printImg = el("img", { class: "cert-print", alt: "Certificate of Mastery" });
  const nameInput = el("input", { class: "text-input", value: s.certificate.name, maxlength: 32, "aria-label": "Name on certificate" });
  nameInput.addEventListener("input", () => { s.certificate.name = nameInput.value.trim() || s.name; S.save(); draw(); });

  async function draw() {
    try { await document.fonts.ready; await document.fonts.load("32px 'Press Start 2P'"); } catch { /* fonts optional */ }
    const c = canvas.getContext("2d");
    // parchment
    const g = c.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 900);
    g.addColorStop(0, "#fbf3dc");
    g.addColorStop(1, "#e7d3a1");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // borders
    c.strokeStyle = "#3b2a5c"; c.lineWidth = 18; c.strokeRect(30, 30, W - 60, H - 60);
    c.strokeStyle = "#c8962e"; c.lineWidth = 6; c.strokeRect(62, 62, W - 124, H - 124);
    c.setLineDash([12, 10]); c.lineWidth = 2; c.strokeRect(80, 80, W - 160, H - 160); c.setLineDash([]);
    // corner gems
    [[62, 62], [W - 62, 62], [62, H - 62], [W - 62, H - 62]].forEach(([x, y]) => {
      c.fillStyle = "#7c5cff"; c.beginPath(); c.moveTo(x, y - 22); c.lineTo(x + 22, y); c.lineTo(x, y + 22); c.lineTo(x - 22, y); c.closePath(); c.fill();
      c.strokeStyle = "#3b2a5c"; c.lineWidth = 3; c.stroke();
    });
    c.textAlign = "center";
    c.fillStyle = "#3b2a5c";
    c.font = "26px 'Press Start 2P', monospace";
    c.fillText("THE KINGDOM OF PYTHONIA", W / 2, 180);
    c.fillStyle = "#8a2b4a";
    c.font = "60px 'Press Start 2P', monospace";
    c.fillText("CERTIFICATE", W / 2, 290);
    c.font = "34px 'Press Start 2P', monospace";
    c.fillText("OF MASTERY", W / 2, 350);
    c.fillStyle = "#3b2a5c";
    c.font = "italic 32px Georgia, serif";
    c.fillText("This certifies that", W / 2, 440);
    // name
    const name = s.certificate.name;
    let size = 72;
    c.font = `bold ${size}px Georgia, serif`;
    while (c.measureText(name).width > W - 400 && size > 30) { size -= 4; c.font = `bold ${size}px Georgia, serif`; }
    c.fillStyle = "#1d1b2e";
    c.fillText(name, W / 2, 540);
    c.strokeStyle = "#c8962e"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(W / 2 - 420, 570); c.lineTo(W / 2 + 420, 570); c.stroke();
    c.fillStyle = "#3b2a5c";
    c.font = "30px Georgia, serif";
    c.fillText("has completed CODE KINGDOM: THE OOP QUEST, mastering", W / 2, 640);
    c.fillText("classes, encapsulation, inheritance, polymorphism, abstraction", W / 2, 685);
    c.fillText("and object relationships in Python, and defeated all seven bosses.", W / 2, 730);
    const quests = NODES.filter((n) => n.type === "quest").length;
    c.font = "22px 'Press Start 2P', monospace";
    c.fillStyle = "#8a2b4a";
    c.fillText(`${quests} QUESTS · ${WORLDS.length} BOSSES · ${s.xp} XP · LEVEL ${S.levelInfo().level}`, W / 2, 815);
    // seal
    c.fillStyle = "#b3263e";
    c.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, r = i % 2 ? 78 : 92;
      c.lineTo(1290 + Math.cos(a) * r, 950 + Math.sin(a) * r);
    }
    c.closePath(); c.fill();
    c.fillStyle = "#ffd23f"; c.font = "54px serif"; c.fillText("👑", 1290, 970);
    // date + signature
    c.fillStyle = "#3b2a5c";
    c.font = "26px Georgia, serif";
    c.textAlign = "left";
    c.fillText(`Awarded ${fmtDate(s.certificate.date)}`, 170, 935);
    c.font = "italic 40px 'Brush Script MT', cursive";
    c.fillText("The Archmage of Objects", 170, 1005);
    c.strokeStyle = "#3b2a5c"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(170, 1020); c.lineTo(640, 1020); c.stroke();
    c.font = "18px Georgia, serif";
    c.fillText("Royal Academy of Pythonia", 170, 1048);
    printImg.src = canvas.toDataURL("image/png");
  }

  function downloadPng() {
    canvas.toBlob((blob) => {
      const a = el("a", { href: URL.createObjectURL(blob), download: `code-kingdom-certificate-${s.certificate.name.replace(/\W+/g, "-")}.png` });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      play("success");
      toast("Certificate downloaded!", "good");
    }, "image/png");
  }

  root.append(el("div", { class: "page-wrap cert-wrap" },
    el("div", { class: "page-head no-print" },
      el("h1", {}, "📜 Certificate of Mastery"),
      el("span", { class: "spacer" }),
      el("label", { class: "field-label inline" }, "Name on certificate", nameInput)),
    el("div", { class: "cert-frame" }, canvas, printImg),
    el("div", { class: "btn-row center no-print" },
      el("button", { class: "btn btn-gold", onclick: downloadPng }, "⤓ Download image (PNG)"),
      el("button", { class: "btn", onclick: () => window.print() }, "🖨 Print / Save as PDF"),
      el("button", { class: "btn btn-ghost", onclick: () => go("map") }, "Back to the map"))));
  draw();
}
