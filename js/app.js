/* =====================================================================
   app.js — ตรรกะของแอป (ต้องโหลดหลัง data.js เพราะใช้ B, TEACH, DAYS, CLS)
   ส่วนประกอบ:
     1) สร้างฉาก 3D       2) ควบคุมกล้อง (ลากเลื่อน/หมุน/ซูม)
     3) สถานะ + แผงข้อมูล  4) ค้นหา       5) ซ่อน/แสดงเมนู
   ===================================================================== */

/* ---------- 1) สร้างฉาก 3D ---------- */
const $ = (s) => document.querySelector(s),
  world = $('#world'),
  panel = $('#panel');
/* ---------- โครงหลังคาโค้งสีส้ม (ทางเดินมีหลังคา / โดม) ----------
   สร้างในแกนท้องถิ่น: กว้าง W (ขวางทาง) × ยาว L (ตามทาง) แล้วหมุนถ้าทางวางแนวนอน
   ประกอบด้วย พื้นคอนกรีต + ซุ้มโค้งเหล็กสีส้ม (ทุก ~11px) + ฐานเสา + หลังคาครึ่งทรงกระบอกสีขาว */
function archBuild(x, y, w, d) {
  const horiz = w >= d,
    W = Math.min(w, d),
    L = Math.max(w, d),
    Hp = Math.min(W * 0.4, 12),
    R = Math.min(W * 0.55, 22),
    H = Hp + R,
    a = W / 2 + 1.5,
    N = 7;
    // เพิ่มระยะห่างเสาจาก 11px เป็น 24px เพื่อให้จำนวนเสาน้อยลงและดูโปร่งขึ้น
  const step = 24,
    cnt = Math.max(2, Math.floor(L / step) + 1),
    ps = (L - 2) / (cnt - 1); // ระยะห่างเสาจริง (ฐานเสาวาดด้วย gradient ใน CSS แทน element)
  let s = `<i class="slab" style="left:-2px;top:0;width:${W + 4}px;height:${L}px;--ps:${ps.toFixed(2)}px"></i>`;
  for (let i = 0; i < cnt; i++) {
    const t = Math.min(L - 2, (i * (L - 2)) / (cnt - 1));
    s += `<i class="arc" style="left:0;top:${t.toFixed(1)}px;width:${W}px;height:${H}px;border-radius:0 0 ${W / 2}px ${W / 2}px / 0 0 ${R}px ${R}px"></i>`;
  }

  const pt = (k) => {
    const f = (k * Math.PI) / N;
    return [W / 2 - a * Math.cos(f), Hp + 2 + (R + 1) * Math.sin(f)];
  };
  for (let k = 0; k < N; k++) {
    const [x0, z0] = pt(k),
      [x1, z1] = pt(k + 1),
      len = Math.hypot(x1 - x0, z1 - z0) + 0.8,
      th = (Math.atan2(-(z1 - z0), x1 - x0) * 180) / Math.PI,
      sh = Math.round(205 + 50 * Math.sin(((k + 0.5) * Math.PI) / N));
    // ใช้ rgba กึ่งโปร่งแสงเพื่อให้หลังคาโดมดูเบาและไม่ทึบตัน
    s += `<i class="rf" style="left:${((x0 + x1) / 2 - len / 2).toFixed(2)}px;top:-2px;width:${len.toFixed(2)}px;height:${L + 4}px;background-color:rgba(${sh},${sh},${sh + 4},0.65);transform:translateZ(${((z0 + z1) / 2).toFixed(2)}px) rotateY(${th.toFixed(2)}deg)"></i>`;
  }
  return `<div class="walk" style="left:${x}px;top:${y}px;width:${w}px;height:${d}px"><div class="walk-in" style="width:${W}px;height:${L}px;${horiz ? `transform:translateY(${W}px) rotateZ(-90deg)` : ''}">${s}</div></div>`;
}
let h = '<div class="ground"></div>';
/* ผังตามรูปที่แนบ (พิกัดแปลงด้วย P ใน data.js)
   ส้ม = ถนน/ทางเดิน (o)   ฟ้า = ทางเดินมีหลังคา (w)   น้ำตาล = ถนนดิน (d) */
const R = (x, y, w, d, k) => {
  const p = P(x, y, w, d);
  return [p.x, p.y, p.w, p.d, k];
};
const ROADS = [
  R(215, 330, 200, 28, 'o'),
  R(468, 615, 290, 28, 'o'),
  R(735, 630, 22, 120, 'o'),
  R(388, 712, 370, 34, 'o'),
  R(150, 822, 400, 14, 'o'),
  R(140, 720, 20, 200, 'o'),
  R(505, 795, 20, 200, 'd'),
  R(712, 750, 24, 240, 'd'),
  R(505, 990, 230, 40, 'd'),
  R(52, 617, 100, 18, 'o'),
  R(375, 300, 25, 330, 'w'),
  R(95, 610, 275, 28, 'w'),
  R(445, 705, 22, 70, 'w'),
  R(403, 812, 22, 26, 'w'),
];
ROADS.forEach(([x, y, w, d, k]) => {
  if (k === 'w') h += archBuild(x, y, w, d); // ทางเดินมีหลังคาแบบโค้ง
  else
    h += `<div class="road ${k} ${w >= d ? 'h' : 'v'}${Math.min(w, d) < 16 ? ' nc' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${d}px"></div>`;
});
// เนินป่ากลางโรงเรียน, สนามฟุตบอล, บ่อน้ำ
const _h = P(410, 170, 390, 430),
  _f = P(806, 248, 410, 560),
  _p = P(595, 910, 100, 100);
const HILL = [_h.x, _h.y, _h.w, _h.d],
  FIELD = [_f.x, _f.y, _f.w, _f.d],
  POND = [_p.x, _p.y, _p.w, _p.d];
h += `<div class="park" style="left:${HILL[0]}px;top:${HILL[1]}px;width:${HILL[2]}px;height:${HILL[3]}px;border-radius:48%"></div>`;
h += `<div class="field" style="left:${FIELD[0]}px;top:${FIELD[1]}px;width:${FIELD[2]}px;height:${FIELD[3]}px;border-radius:150px"></div>`;
h += `<div class="pond" style="left:${POND[0]}px;top:${POND[1]}px;width:${POND[2]}px;height:${POND[3]}px"></div>`;
// ต้นไม้: สุ่มแบบคงที่ ข้ามจุดที่ชนอาคาร ถนน สนาม บ่อน้ำ
const inR = (x, y, [rx, ry, rw, rh], m = 0) =>
  x > rx - m && x < rx + rw + m && y > ry - m && y < ry + rh + m;
const blocked = (x, y) =>
  B.some((b) => inR(x, y, [b.x, b.y, b.w, b.d], 25)) ||
  DECO.some((b) => inR(x, y, [b.x, b.y, b.w, b.d], 12)) ||
  ROADS.some((r) => inR(x, y, r, 12)) ||
  inR(x, y, FIELD, 10) ||
  inR(x, y, POND, 15);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
/* ---------- ฟังก์ชันวางต้นไม้ (เรียกใช้เพิ่มได้ ต้องอยู่ก่อนบรรทัดสร้างอาคารด้านล่าง) ----------
   addTree(x, y)                  วาง 1 ต้น ณ พิกัด (ไม่เช็คการชน)
   scatterTrees(พื้นที่, จำนวน, ตัวเลือก)
       พื้นที่ = [x, y, กว้าง, ลึก]   สุ่มแบบคงที่ ข้ามอาคาร/ถนน/สนาม/บ่อน้ำอัตโนมัติ
       ตัวเลือก: { ellipse: true  = สุ่มในวงรีของพื้นที่ (ขอบไม่เป็นเหลี่ยม),
                   edge: 0.85     = ขนาดวงรี (0-1) ใช้คู่กับ ellipse,
                   skip: [[x,y,w,d],…] = พื้นที่ที่ไม่ให้ขึ้น,
                   tries: 600     = จำนวนครั้งที่ลองสุ่มสูงสุด }
   treeLine(x1, y1, x2, y2, ระยะห่าง)  วางเรียงเป็นแถว เช่น ริมถนน/ริมรั้ว (ข้ามจุดที่ชน)
   ตัวอย่าง:
     scatterTrees([70, 20, 1020, 850], 25, { skip: [HILL] });   // กระจายทั่วโรงเรียนยกเว้นดอย
     treeLine(100, 40, 600, 40, 40);                              // แถวต้นไม้ตามแนวนอน */
const addTree = (x, y) =>
  (h += `<div class="tree" style="left:${x | 0}px;top:${y | 0}px"><i></i></div>`);
function scatterTrees(area, count, { ellipse = false, edge = 0.85, skip = [], tries = 600 } = {}) {
  const [ax, ay, aw, ad] = area;
  for (let i = 0, n = 0; i < tries && n < count; i++) {
    const x = ax + rnd() * aw,
      y = ay + rnd() * ad;
    if (ellipse) {
      const ex = (x - ax - aw / 2) / (aw / 2),
        ey = (y - ay - ad / 2) / (ad / 2);
      if (ex * ex + ey * ey > edge) continue;
    }
    if (blocked(x, y) || skip.some((r) => inR(x, y, r, 0))) continue;
    addTree(x, y);
    n++;
  }
}
function treeLine(x1, y1, x2, y2, gap = 40) {
  const len = Math.hypot(x2 - x1, y2 - y1),
    k = Math.max(1, Math.round(len / gap));
  for (let i = 0; i <= k; i++) {
    const x = x1 + ((x2 - x1) * i) / k,
      y = y1 + ((y2 - y1) * i) / k;
    if (!blocked(x, y)) addTree(x, y);
  }
}

// ต้นไม้บนดอย (เนินป่ากลางโรงเรียน) เท่านั้น
scatterTrees(HILL, 60, { ellipse: true });
// อาคารหลัก (คลิกได้): 1 .floor ต่อ 1 ชั้น ชั้นละ 5 หน้า
const faces =
  '<div class="face top"></div><div class="face side s"></div><div class="face side n"></div><div class="face side e"></div><div class="face side wst"></div>';
B.forEach((b) => {
  h += `<div class="bld" data-id="${b.id}" style="--x:${b.x}px;--y:${b.y}px;--w:${b.w}px;--d:${b.d}px;--fh:${b.fh}px;--c:${b.c};--n:${b.n}"><div class="shadow"></div>`;
  for (let i = 0; i < b.n; i++)
    h += `<div class="floor${b.stilt && i == 0 ? ' stilt' : ''}" data-b="${b.id}" data-f="${i}" style="--i:${i}">${faces}</div>`;
  h += `<div class="lbl"><b>${b.name}<small>${b.n} ชั้น · ${b.rooms} ห้อง</small></b></div></div>`;
});
// สิ่งปลูกสร้างอื่นๆ (แสดงอย่างเดียว คลิกไม่ได้)
DECO.forEach((b) => {
  if (b.type === 'flagpole') {
    const fw = b.flagW || 42;
    const fhFlag = b.flagH || 28;
    const poleH = b.fh || 75;
    h += `<div class="bld deco flagpole-item" style="--x:${b.x}px;--y:${b.y}px;--w:${b.w}px;--d:${b.d}px;--fh:${poleH}px;--c:${b.c};--n:1;--rot:${b.rot || 0}deg;--fw:${fw}px;--flag-h:${fhFlag}px">
      <div class="shadow"></div>
      <div class="flagpole-3d">
        <div class="pole-base"></div>
        <div class="pole-shaft"></div>
        <div class="pole-finial"></div>
        <div class="flag-assembly">
          <div class="flag-wave">
            <i class="s-red1"></i>
            <i class="s-white1"></i>
            <i class="s-blue"></i>
            <i class="s-white2"></i>
            <i class="s-red2"></i>
          </div>
        </div>
      </div>`;
    if (b.label && b.name) h += `<div class="lbl"><b>${b.name}</b></div>`;
    h += '</div>';
    return;
  }

  if (b.arch) {
    // โดม/ทางเดินหลังคาโค้ง (โครงส้ม + หลังคาขาว)
    h += `<div class="bld deco arch-item" style="--x:${b.x}px;--y:${b.y}px;--w:${b.w}px;--d:${b.d}px;--fh:26px;--c:${b.c};--n:1;--rot:${b.rot || 0}deg"><div class="shadow"></div>${archBuild(0, 0, b.w, b.d)}`;
    if (b.label && b.name) h += `<div class="lbl"><b>${b.name}</b></div>`;
    h += '</div>';
    return;
  }
  // เส้นช่องจอด (บางและเตี้ย) วาดแค่หน้าบนหน้าเดียว แทน 5 หน้า + .floor — ที่นั่งยังวาดเต็มทุกหน้า
  if (!b.roof && !b.cls && b.w <= 1 && b.fh <= 3) {
    h += `<div class="bld deco flat${b.cls ? ' ' + b.cls : ''}" style="--x:${b.x}px;--y:${b.y}px;--w:${b.w}px;--d:${b.d}px;--fh:${b.fh}px;--c:${b.c};--n:1;--rot:${b.rot || 0}deg${b.z ? `;transform:translateZ(${b.z}px) rotateZ(${b.rot || 0}deg)` : ''}"><div class="face top"></div></div>`;
    return;
  }
  let roofHtml = '';
  if (b.roof === 'carport' || b.roof === 'canopy')
    roofHtml = `<div class="carport-roof" style="--rh:${b.roofH || b.fh}px"></div>`;
  if (b.roof === 'gable' && b.ridge === 'y') {
    // หลังคาจั่วหมุน 90° (สันหลังคาขนานแกน y)
    const half = b.w / 2,
      rise = b.w * 0.3,
      L = Math.hypot(half, rise),
      th = (Math.atan2(rise, half) * 180) / Math.PI,
      // ขนาดและลายกระเบื้องหมุนตามสันหลังคา (ทับค่าใน .gable)
      base = `top:-2px;height:${b.d + 4}px;width:${L}px;background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 2px,transparent 2px 7px)`;
    roofHtml =
      `<div class="gable" style="${base};left:0;transform-origin:left;transform:translateZ(${b.fh}px) rotateY(${-th}deg)"></div>` +
      `<div class="gable b" style="${base};left:${b.w - L}px;transform-origin:right;transform:translateZ(${b.fh}px) rotateY(${th}deg)"></div>`;
  } else if (b.roof === 'gable') {
    // หลังคาจั่ว 2 ด้าน (สันหลังคาขนานแกน x)
    const half = b.d / 2,
      rise = b.d * 0.3,
      L = Math.hypot(half, rise),
      th = (Math.atan2(rise, half) * 180) / Math.PI;
    roofHtml =
      `<div class="gable" style="top:0;height:${L}px;transform-origin:top;transform:translateZ(${b.fh}px) rotateX(${th}deg)"></div>` +
      `<div class="gable b" style="top:${b.d - L}px;height:${L}px;transform-origin:bottom;transform:translateZ(${b.fh}px) rotateX(${-th}deg)"></div>`;
  }
  h += `<div class="bld deco${b.roof === 'carport' ? ' carport-item' : ''}${b.roof === 'canopy' ? ' canopy-item' : ''}${b.cls ? ' ' + b.cls : ''}" style="--x:${b.x}px;--y:${b.y}px;--w:${b.w}px;--d:${b.d}px;--fh:${b.fh}px;--c:${b.c};--n:1;--rot:${b.rot || 0}deg${b.roofColor ? `;--roof:${b.roofColor}` : ''}${b.z ? `;transform:translateZ(${b.z}px) rotateZ(${b.rot || 0}deg)` : ''}">${b.noshadow || b.w * b.d < 300 ? '' : '<div class="shadow"></div>'}<div class="floor" style="--i:0">${faces}</div>${roofHtml}`;
  if (b.label && b.name) h += `<div class="lbl"><b>${b.name}</b></div>`;
  h += '</div>';
});
world.innerHTML = h;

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

/* ---------- 3) สถานะ + แผงข้อมูล ----------
   S = สถานะปัจจุบัน: b=อาคารที่เลือก, f=ชั้นที่เลือก, r=ห้องที่เลือก ({i:ลำดับห้อง})
   มี 3 หน้าจอของแผง: (ก) ภาพรวมโรงเรียน  (ข) รายการห้องในชั้น  (ค) รายละเอียดห้อง+ตาราง */
let S = { b: null, f: 0, r: null };
const today = (new Date().getDay() + 6) % 7; // แปลงวันของ JS (0=อาทิตย์) เป็น 0=จันทร์

function open(id, f = 0, r = null) {
  document.body.classList.remove('hide-panel', 'hide-all'); // ถ้าแผงถูกซ่อนอยู่ ให้แสดงกลับมา
  document.querySelector('[data-t=panel]').classList.add('on');
  S = { b: B.find((x) => x.id == id), f, r };
  sync();
  render();
  if (S.b) {
    V.rx = CAM_BUILDING.rx;
    V.rz = CAM_BUILDING.rz;
    focusWorldPoint(
      S.b.x + S.b.w / 2,
      S.b.y + S.b.d / 2,
      Math.max(V.z, CAM_BUILDING.z),
    );
  }
}

function close() {
  const wasSelected = !!S.b;
  S = { b: null, f: 0, r: null };
  if (wasSelected) {
    Object.assign(V, CAM_OVERVIEW);
    apply();
  }
  sync();
  render();
}
// sync(): สลับคลาสบนฉาก 3D ให้ตรงกับ S — .sel (อาคารแยกชั้น), .act (ชั้นที่ไฮไลต์), .focus (อาคารอื่นจาง)
const MAIN_BLD = [...world.querySelectorAll('.bld:not(.deco)')],
  MAIN_FLOOR = [...world.querySelectorAll('.bld:not(.deco) .floor')];
function sync() {
  MAIN_BLD.forEach((el) =>
    el.classList.toggle('sel', !!S.b && el.dataset.id == S.b.id),
  );
  MAIN_FLOOR.forEach((el) =>
    el.classList.toggle(
      'act',
      !!S.b && el.dataset.b == S.b.id && +el.dataset.f == S.f,
    ),
  );
  world.classList.toggle('focus', !!S.b);
}
const NOTE =
  '<p class="note">* ข้อมูลห้อง อาจารย์ และตารางสอนเป็นข้อมูลตัวอย่าง แก้ไขให้ตรงกับของจริงได้ในไฟล์ data.js (ส่วน TEACH และ B)</p>';
// render(): วาด HTML ของแผงตาม S (ไม่มีอาคาร=ภาพรวม / มีห้อง=รายละเอียด / อื่นๆ=รายการห้อง)
function render() {
  if (!S.b) {
    // (ก) ภาพรวม
    const tr = B.reduce((a, b) => a + b.rooms, 0);
    panel.innerHTML =
      `<button class="close" data-close>✕</button>
      <h2>ภาพรวมโรงเรียน</h2><div class="sub">เลือกอาคารจากรายการหรือคลิกบนแผนที่</div>
    <div class="chips"><span class="chip"><b>${B.length}</b> อาคาร</span><span class="chip"><b>${tr}</b> ห้อง</span><span class="chip"><b>${Object.keys(TEACH).length}</b> บุคลากร</span></div>` +
      B.map(
        (b) =>
          `<button class="bl" data-open="${b.id}"><span><i style="background:${b.c}"></i>${b.name}</span><small>${b.n} ชั้น · ${b.rooms} ห้อง</small></button>`,
      ).join('') +
      NOTE;
    return;
  }
  const b = S.b;
  if (S.r) {
    // (ค) รายละเอียดห้อง: การ์ดอาจารย์ + ตารางจันทร์–ศุกร์ (ไฮไลต์วันนี้)
    const r = b.floors[S.f][S.r.i],
      [tn, tr] = TEACH[r.t];
    panel.innerHTML =
      `<button class="close" data-close>✕</button><button class="back" data-back>← ${FN(b, S.f)} · ${b.name}</button>
    <h2>ห้อง ${r.code}</h2><div class="sub">${r.name} · ${FN(b, S.f)}</div>
    <div class="teacher"><div class="av">${tn.replace(/^(อ\.|นาย|นางสาว|นาง|พยาบาล)/, '').charAt(0)}</div><div><small>ผู้ประจำห้อง</small><b>${tn}</b><small>${tr}</small></div></div>
    <h3 style="margin:14px 0 4px;font-size:16px">📅 ตารางการใช้ห้อง/การสอน</h3>` +
      (r.sched.length
        ? DAYS.map((d, i) => {
            const s = r.sched.filter((x) => x.day == i);
            return `<div class="day ${i == today ? 'today' : ''}"><b>${d}</b><div>${s.length ? s.map((x) => `<div class="slot">${x.time}<small>${x.sub} · ${x.cls}</small></div>`).join('') : '<em>ว่าง</em>'}</div></div>`;
          }).join('')
        : '<p class="sub" style="margin-top:8px">ห้องนี้ไม่มีตารางสอน (ใช้งานตามเวลาทำการ 08:00 – 16:30)</p>') +
      NOTE;
    return;
  }
  // (ข) รายการห้อง: แท็บเลือกชั้น + การ์ดห้องของชั้นนั้น
  panel.innerHTML =
    `<button class="close" data-close>✕</button><button class="back" data-all>← ทุกอาคาร</button>
  <h2>${b.name}</h2><div class="sub">${b.en}</div>
  <div class="chips"><span class="chip"><b>${b.n}</b> ชั้น</span><span class="chip"><b>${b.rooms}</b> ห้อง</span></div>
  <div class="tabs">${b.floors.map((f, i) => `<button data-f="${i}" class="${i == S.f ? 'on' : ''}">${FN(b, i)}<small>${f.length} ห้อง</small></button>`).join('')}</div>
  ${(b.facs && b.facs[S.f] ? b.facs[S.f] : []).map((x) => `<div class="fac">${x}</div>`).join('')}` +
    b.floors[S.f]
      .map(
        (r, i) =>
          `<button class="room" data-r="${i}"><span class="code">${r.code}</span><div>${r.name}<small>👤 ${TEACH[r.t][0]}${r.sched.length ? ' · สอน ' + r.sched.length + ' คาบ/สัปดาห์' : ''}</small></div>›</button>`,
      )
      .join('') +
    NOTE;
}
// Event delegation: ฟังคลิกที่แผงจุดเดียว แล้วดูว่าปุ่มที่กดมี data-* อะไร (เพราะปุ่มถูกสร้างใหม่ทุกครั้งที่ render)
panel.addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.open)
    open(t.dataset.open); // เลือกอาคาร
  else if ('close' in t.dataset) {
    close(); // ✕ = ล้างที่เลือก แล้วซ่อนแผง (เปิดใหม่ได้จากปุ่ม "แผงข้อมูล" หรือคลิกอาคาร)
    document.body.classList.add('hide-panel');
    document.querySelector('[data-t=panel]').classList.remove('on');
  } else if ('all' in t.dataset)
    close(); // กลับทุกอาคาร
  else if ('back' in t.dataset) {
    S.r = null;
    render();
  } // กลับไปรายการห้อง
  else if (t.dataset.f !== undefined) {
    S.f = +t.dataset.f;
    sync();
    render();
  } // เปลี่ยนชั้น
  else if (t.dataset.r !== undefined) {
    S.r = { i: +t.dataset.r };
    render();
  } // เลือกห้อง
  panel.scrollTop = 0;
});

/* ---------- 4) ค้นหา ----------
   ค้นจากข้อความรวมของ: เลขห้อง + ชื่อห้อง + ชื่ออาจารย์ + วิชา + ชื่ออาคาร (ไม่สนตัวพิมพ์เล็ก/ใหญ่)
   แสดงสูงสุด 7 ผล; คลิกผลลัพธ์ = เปิดห้องนั้นทันที */
const q = $('#q'),
  res = $('#res');
q.addEventListener('input', () => {
  const v = q.value.trim().toLowerCase();
  res.innerHTML = '';
  if (!v) return;
  const hits = [];
  B.forEach((b) =>
    b.floors.forEach((fl, f) =>
      fl.forEach((r, i) => {
        const txt = (
          r.code +
          r.name +
          TEACH[r.t][0] +
          r.sched.map((s) => s.sub).join(' ') +
          b.name
        ).toLowerCase();
        if (txt.includes(v)) hits.push({ b, f, i, r });
      }),
    ),
  );
  hits.slice(0, 7).forEach((h) => {
    const el = document.createElement('button');
    el.innerHTML = `${h.b.name} · ห้อง ${h.r.code} ${h.r.name}<small>${FN(h.b, h.f)} · ${TEACH[h.r.t][0]}</small>`;
    el.onclick = () => {
      open(h.b.id, h.f, { i: h.i });
      res.innerHTML = '';
      q.value = '';
    };
    res.appendChild(el);
  });
  if (!hits.length) res.innerHTML = '<button>ไม่พบข้อมูล</button>';
});
q.addEventListener('pointerdown', (e) => e.stopPropagation()); // กันการกดช่องค้นหาไปกระตุ้นการลากแผนที่

/* ---------- 5) ซ่อน/แสดงเมนู ----------
   ปุ่มใน dock สลับคลาส hide-ctrl / hide-panel บน <body> (ยกเว้นชื่อและโลโก้)
   ☰ หรือกดปุ่ม H = สลับ hide-all (ซ่อนทุกอย่างยกเว้นชื่อและโลโก้) */
const dk = document.querySelector('.dock'),
  B_ = document.body;
dk.addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.id == 'dk-all') {
    B_.classList.toggle('hide-all');
    B_.classList.remove('hide-title');
    return;
  }
  if (t.id == 'dk-lite') {
    setLite(!document.body.classList.contains('lite'));
    return;
  }
  if (t.dataset.t === 'title') return;

  B_.classList.toggle('hide-' + t.dataset.t);
  t.classList.toggle('on', !B_.classList.contains('hide-' + t.dataset.t));
});
addEventListener('keydown', (e) => {
  if (e.key == 'h' || e.key == ' ้') {
    if (document.activeElement.id != 'q') {
      B_.classList.toggle('hide-all');
      B_.classList.remove('hide-title');
    }
  }
});
addEventListener('keydown', (e) => {
  if ((e.key == 'l' || e.key == 'L' || e.key == 'ส') && document.activeElement.id != 'q') {
    B_.classList.toggle('hide-lbl');
    dk.querySelector('[data-t=lbl]').classList.toggle('on', !B_.classList.contains('hide-lbl'));
  }
});
dk.addEventListener('pointerdown', (e) => e.stopPropagation());

/* ---------- โหมดประหยัดแรง (body.lite) ----------
   ซ่อนต้นไม้/เงา/ลายหน้าต่าง/ธงโบก เพื่อให้เครื่องช้าลื่นขึ้น; เปิดเองเมื่อวัดได้ว่าเฟรมช้า */
function setLite(on, auto) {
  document.body.classList.toggle('lite', on);
  const b = document.getElementById('dk-lite');
  if (b) b.classList.toggle('on', on);
  if (!auto) _liteManual = true;
}

/* ---------- เริ่มต้น ---------- */
apply();
render();