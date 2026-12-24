
const viewport = document.getElementById("mapViewport");
const img = document.getElementById("mapImage");

const label = document.getElementById("zoomLabel");

let scale = 1;
let x = 0;
let y = 0;

let pointers = new Map();
let start = null;
let pinch = null;

function update() {
  img.style.transform =
    `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${scale})`;

  label.textContent = Math.round(scale * 100) + "%";
}

function fitMap() {
  const vw = viewport.clientWidth;
  const vh = viewport.clientHeight;

  const iw = img.naturalWidth;
  const ih = img.naturalHeight;

  if (!iw || !ih) return;

  const ratio = Math.min(vw / iw, vh / ih);

  img.style.width = (iw * ratio) + "px";
  img.style.height = (ih * ratio) + "px";

  scale = 1;
  x = 0;
  y = 0;

  update();
}

function zoom(factor) {
  scale = Math.max(1, Math.min(6, scale * factor));

  if (scale === 1) {
    x = 0;
    y = 0;
  }

  update();
}

document.getElementById("plusBtn").onclick = () => {
  zoom(1.25);
};

document.getElementById("minusBtn").onclick = () => {
  zoom(0.8);
};

document.getElementById("fitBtn").onclick = fitMap;

document.getElementById("resetBtn").onclick = fitMap;

// タッチ・ドラッグ操作
viewport.addEventListener("pointerdown", (e) => {
  viewport.setPointerCapture(e.pointerId);

  pointers.set(e.pointerId, {
    x: e.clientX,
    y: e.clientY
  });

  if (pointers.size === 1) {
    start = {
      x: e.clientX,
      y: e.clientY,
      ox: x,
      oy: y
    };
  }

  if (pointers.size === 2) {
    const a = [...pointers.values()];

    pinch = {
      distance: Math.hypot(
        a[0].x - a[1].x,
        a[0].y - a[1].y
      ),
      scale: scale
    };
  }
});

viewport.addEventListener("pointermove", (e) => {
  if (!pointers.has(e.pointerId)) return;

  pointers.set(e.pointerId, {
    x: e.clientX,
    y: e.clientY
  });

  if (pointers.size === 1 && start) {
    x = start.ox + e.clientX - start.x;
    y = start.oy + e.clientY - start.y;

    update();
  }

  if (pointers.size === 2 && pinch) {
    const a = [...pointers.values()];

    const distance = Math.hypot(
      a[0].x - a[1].x,
      a[0].y - a[1].y
    );

    scale = Math.max(
      1,
      Math.min(6, pinch.scale * distance / pinch.distance)
    );

    update();
  }
});

function endPointer(e) {
  pointers.delete(e.pointerId);

  if (pointers.size < 2) {
    pinch = null;
  }

  if (pointers.size === 0) {
    start = null;
  }
}

viewport.addEventListener("pointerup", endPointer);
viewport.addEventListener("pointercancel", endPointer);

// 地図画像の読み込み
if (img.complete && img.naturalWidth) {
  fitMap();
} else {
  img.addEventListener("load", fitMap);
}

window.addEventListener("resize", fitMap);
