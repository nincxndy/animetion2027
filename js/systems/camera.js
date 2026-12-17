/* ระบบกล้อง */
/* ---------- 2) กล้อง ----------
   V เก็บมุมมองและตำแหน่งเลื่อนปัจจุบัน
   CAM_OVERVIEW = มุมภาพรวมเริ่มต้น, CAM_BUILDING = มุมกล้องแนวนอนเมื่อคลิกดูตึก */
const CAM_OVERVIEW = { rx: 58, rz: -90, z: 0.72, px: 0, py: 0 },
  CAM_BUILDING = { rx: 46, rz: -90, z: 1.05 };

const V = { ...CAM_OVERVIEW },
  stage = $('#stage'),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const cmp = $('#cmp'); // เข็มทิศ: หมุนตามแผนที่ (ทิศเหนืออยู่บนแผนที่เมื่อ rz=0)
// apply(): รวมการอัปเดตหลายครั้งในเฟรมเดียว (rAF) และเขียน --rx/--rz เฉพาะตอนมุมเปลี่ยนจริง
// (ลาก/ซูมอย่างเดียวไม่ต้องคำนวณสไตล์ของต้นไม้/ป้ายใหม่ทั้งหมด)
let _raf = 0,
  _lrx = null,
  _lrz = null,
  _ft = 0,
  _fs = 0,
  _fn = 0,
  _liteManual = false;
// ป้ายชื่อ + ต้นไม้ = billboard ที่ต้องหมุนกลับตามกล้อง เขียนตัวแปรเฉพาะ element เหล่านี้ (ไม่แตะ :root)
const BILL = [...world.querySelectorAll('.tree, .lbl')];
const flush = (ts) => {
  _raf = 0;
  // วัดความลื่นตอนขยับกล้อง: ถ้าเฟรมช้าต่อเนื่อง เปิดโหมดประหยัดแรงให้เอง
  if (ts && _ft && ts - _ft < 200) {
    _fs += ts - _ft;
    if (++_fn >= 30) {
      if (_fs / _fn > 45 && !_liteManual && !document.body.classList.contains('lite')) setLite(true, true);
      _fs = _fn = 0;
    }
  } else _fs = _fn = 0;
  _ft = ts || 0;
  if (V.rx !== _lrx || V.rz !== _lrz) {
    _lrx = V.rx;
    _lrz = V.rz;
    const rx = V.rx + 'deg',
      rz = V.rz + 'deg';
    for (const el of BILL) {
      el.style.setProperty('--rx', rx);
      el.style.setProperty('--rz', rz);
    }
    cmp.style.transform = `rotate(${V.rz}deg)`;
    cmp.style.setProperty('--cr', rz); // ใช้หมุนตัวอักษรกลับ ให้ตั้งตรงเสมอ
  }
  world.style.transform = `translate3d(${V.px}px, ${V.py}px, 0) scale(${V.z}) rotateX(${V.rx}deg) rotateZ(${V.rz}deg)`;
};
const apply = () => {
  if (!_raf) _raf = requestAnimationFrame(flush);
};

const getPanLimits = (z = V.z) => ({
  limX: Math.max(1200, 1600 * z),
  limY: Math.max(900, 1200 * z),
});

// หาจุดกึ่งกลางของ #world (อิงจากขนาด .ground ถ้ามี)
let _origin = null; // ขนาดพื้นคงที่ อ่านครั้งเดียวพอ (เลี่ยง layout ซ้ำทุกครั้งที่ซูม)
function getWorldOrigin() {
  if (_origin) return _origin;
  const g = world.querySelector('.ground');
  return (_origin = g
    ? {
        ox: (g.offsetLeft || 0) + (g.offsetWidth || 1200) / 2,
        oy: (g.offsetTop || 0) + (g.offsetHeight || 1000) / 2,
      }
    : { ox: 600, oy: 500 });
}

// คำนวณ px, py เพื่อดึงจุดโลก (wx, wy) มาอยู่กลางพื้นที่ว่างของหน้าจอ (ชดเชยแผงขวา)
let _pw = 0;
addEventListener('resize', () => (_pw = 0));
function focusWorldPoint(wx, wy, targetZ = V.z) {
  const zVal = clamp(targetZ, 0.35, 20);
  const { ox, oy } = getWorldOrigin();

  // พิกัดเทียบกับจุดกึ่งกลางของ #world
  const dxw = wx - ox;
  const dyw = wy - oy;

  const radZ = (V.rz * Math.PI) / 180;
  const radX = (V.rx * Math.PI) / 180;

  // หมุนรอบแกน Z แล้วฉายลงระนาบหน้าจอตามมุมก้ม rx
  const rotX = dxw * Math.cos(radZ) - dyw * Math.sin(radZ);
  const rotY = (dxw * Math.sin(radZ) + dyw * Math.cos(radZ)) * Math.cos(radX);

  // เผื่อพื้นที่ด้านขวาที่แผงข้อมูล (#panel) กินไป เพื่อให้ตึกอยู่กลางพื้นที่ว่างด้านซ้าย
  const panelEl = $('#panel');
  const isPanelVisible =
    panelEl &&
    !document.body.classList.contains('hide-panel') &&
    !document.body.classList.contains('hide-all');
  const panelW = isPanelVisible ? _pw || (_pw = panelEl.getBoundingClientRect().width || 380) : 0;
  const screenShiftX = -(panelW * 0.5);

  const { limX, limY } = getPanLimits(zVal);
  V.z = zVal;
  V.px = clamp(-rotX * V.z + screenShiftX, -limX, limX);
  V.py = clamp(-rotY * V.z, -limY, limY);
  apply();
}

// โฟกัสอาคารที่เลือก (ถ้ามี) หรือซูมเข้า/ออกรอบจุดกึ่งกลางปัจจุบัน
function zoomToTarget(nextZ) {
  const clampedZ = clamp(nextZ, 0.35, 20);
  if (S.b) {
    focusWorldPoint(S.b.x + S.b.w / 2, S.b.y + S.b.d / 2, clampedZ);
    return;
  }

  const ratio = clampedZ / V.z;
  const { limX, limY } = getPanLimits(clampedZ);
  V.z = clampedZ;
  V.px = clamp(V.px * ratio, -limX, limX);
  V.py = clamp(V.py * ratio, -limY, limY);
  apply();
}

let drag = null,
  moved = 0;

stage.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, input, #panel, .dock, .title, .ctrl')) return;
  drag = {
    x: e.clientX,
    y: e.clientY,
    mode: e.button === 2 || e.shiftKey ? 'rotate' : 'pan',
  };
  moved = 0;
  stage.classList.add('drag');
});

stage.addEventListener('contextmenu', (e) => e.preventDefault());

addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  moved += Math.abs(dx) + Math.abs(dy);
  if (moved > 6) stage.classList.add('moving');
  drag.x = e.clientX;
  drag.y = e.clientY;

  if (drag.mode === 'rotate') {
    V.rz -= dx * 0.35;
    V.rx = clamp(V.rx - dy * 0.25, 15, 80);
    if (S.b) {
      focusWorldPoint(S.b.x + S.b.w / 2, S.b.y + S.b.d / 2, V.z);
      return;
    }
  } else {
    const { limX, limY } = getPanLimits(V.z);
    V.px = clamp(V.px + dx, -limX, limX);
    V.py = clamp(V.py + dy, -limY, limY);
  }
  apply();
});

const endDrag = () => {
  drag = null;
  stage.classList.remove('drag', 'moving');
};
addEventListener('pointerup', endDrag);
addEventListener('pointercancel', endDrag);
let _mt = 0;

// ล้อเมาส์ซูม จำกัด 0.35x–20x (passive:false เพื่อให้ preventDefault กันหน้าเลื่อนได้)
stage.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    stage.classList.add('moving');
    clearTimeout(_mt);
    _mt = setTimeout(() => stage.classList.remove('moving'), 160);
    const factor = e.deltaY < 0 ? 1.08 : 0.926;
    zoomToTarget(V.z * factor);
  },
  { passive: false },
);

// ปุ่มควบคุม: อ่านจาก data-a ของปุ่ม (in/out/rl/rr/reset)
document.querySelector('.ctrl').addEventListener('click', (e) => {
  const a = e.target.closest('button')?.dataset.a;
  if (!a) return;
  if (a == 'in') zoomToTarget(V.z * 1.2);
  if (a == 'out') zoomToTarget(V.z / 1.2);
  if (a == 'rl') {
    V.rz -= 30;
    if (S.b) focusWorldPoint(S.b.x + S.b.w / 2, S.b.y + S.b.d / 2, V.z);
    else apply();
  }
  if (a == 'rr') {
    V.rz += 30;
    if (S.b) focusWorldPoint(S.b.x + S.b.w / 2, S.b.y + S.b.d / 2, V.z);
    else apply();
  }
  if (a == 'reset') {
    Object.assign(V, CAM_OVERVIEW);
    close();
    apply();
  }
});

// คลิกที่ชั้นของอาคาร -> เปิดข้อมูลอาคาร/ชั้นนั้น (ถ้าลากเกิน 6px ถือว่าเป็นการลาก ไม่ใช่คลิก)
stage.addEventListener('click', (e) => {
  if (moved > 6) return;
  const f = e.target.closest('.bld:not(.deco) .floor');
  if (f) open(f.dataset.b, +f.dataset.f);
});

addEventListener('keydown', (e) => {
  if (e.key == 'Escape') close();
});
