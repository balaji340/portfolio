// ===================== Hero background (MagicRings) =====================
const magicRingsBg = document.getElementById("magicRingsBg");
if (magicRingsBg && window.createMagicRings) {
  window.createMagicRings(magicRingsBg, {
    color: "#E8A33D",     // matches --accent
    colorTwo: "#4FB3A9",  // matches --accent-2
    ringCount: 5,
    speed: 0.8,
    attenuation: 9,
    lineThickness: 1.4,
    baseRadius: 0.3,
    radiusStep: 0.12,
    scaleRate: 0.15,
    opacity: 0.45,
    blur: 1,
    noiseAmount: 0.05,
    followMouse: false,
    clickBurst: false,
  });
}

// ===================== Hero typewriter =====================
const REPLY_TEXT = "I'm Balaji's portfolio-bot. He builds web apps and small AI chatbots like me — scroll down and see for yourself.";

function typeReply() {
  const el = document.getElementById("typedReply");
  let i = 0;
  const caret = '<span class="caret">▍</span>';

  function tick() {
    if (i <= REPLY_TEXT.length) {
      el.innerHTML = REPLY_TEXT.slice(0, i) + caret;
      i++;
      setTimeout(tick, 18);
    } else {
      el.innerHTML = REPLY_TEXT + caret;
    }
  }
  tick();
}

// ===================== Guestbook (comments) =====================
typeReply();
