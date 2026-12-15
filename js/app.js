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
let h = '<div class="ground"></div>';
// ถนน 4 เส้น: [x, y, กว้าง, สูง, ทิศ] (h=แนวนอน, v=แนวตั้ง)
[
  [0, 300, 1200, 56, 'h'],
  [0, 640, 1200, 50, 'h'],
  [390, 0, 46, 900, 'v'],
  [785, 0, 46, 900, 'v'],
].forEach(
  ([x, y, w, d, k]) =>
    (h += `<div class="road ${k}" style="left:${x}px;top:${y}px;width:${w}px;height:${d}px"></div>`),
);
// สวน บ่อน้ำ สนามกีฬา และป้ายทางเข้า
h +=
  '<div class="park" style="left:40px;top:560px;width:330px;height:60px"></div>';
h +=
  '<div class="park" style="left:40px;top:700px;width:350px;height:170px"></div>';
h +=
  '<div class="pond" style="left:90px;top:735px;width:230px;height:100px"></div>';
h +=
  '<div class="field" style="left:760px;top:700px;width:380px;height:170px"></div>';
h += '<div class="gate" style="left:420px;top:866px">ทางเข้า / MAIN GATE</div>';
// ต้นไม้ 46 ต้น: วางตำแหน่งด้วยสูตรกึ่งสุ่ม (คงที่ทุกครั้ง) แล้ว "ข้าม" จุดที่ชนกับอาคาร ถนน บ่อน้ำ หรือสนาม
for (let i = 0; i < 46; i++) {
  const x = 40 + ((i * 173) % 1120),
    y = 30 + ((i * 97) % 850);
  if (
    B.some(
      (b) =>
        x > b.x - 30 &&
        x < b.x + b.w + 30 &&
        y > b.y - 30 &&
        y < b.y + b.d + 30,
    )
  )
    continue; // ชนอาคาร
  if (
    (x > 380 && x < 445) ||
    (x > 775 && x < 840) ||
    (y > 290 && y < 365) ||
    (y > 630 && y < 695)
  )
    continue; // ชนถนน
  if (x > 740 && y > 680) continue;
  if (x > 80 && x < 330 && y > 725 && y < 845) continue; // ชนสนาม/บ่อ
  h += `<div class="tree" style="left:${x}px;top:${y}px"><i></i></div>`;
}
// อาคาร: ส่งตำแหน่ง/ขนาด/สีเข้า CSS ผ่านตัวแปร (--x --y ...) แล้วสร้าง 1 .floor ต่อ 1 ชั้น
// ในแต่ละ .floor มี 5 หน้า: top (หลังคา), s/n/e/wst (ผนังใต้/เหนือ/ตะวันออก/ตะวันตก)
B.forEach((b) => {
  h += `<div class="bld" data-id="${b.id}" style="--x:${b.x}px;--y:${b.y}px;--w:${b.w}px;--d:${b.d}px;--fh:${b.fh}px;--c:${b.c};--n:${b.n}"><div class="shadow"></div>`;
  for (let i = 0; i < b.n; i++)
    h +=
      `<div class="floor" data-b="${b.id}" data-f="${i}" style="--i:${i}">` +
      '<div class="face top"></div><div class="face side s"></div><div class="face side n"></div><div class="face side e"></div><div class="face side wst"></div></div>';
  h += `<div class="lbl"><b>${b.name}<small>${b.n} ชั้น · ${b.rooms} ห้อง</small></b></div></div>`;
});
world.innerHTML = h; // ใส่ทั้งหมดลง DOM ครั้งเดียว (เร็วกว่าเพิ่มทีละชิ้น)

/* ---------- 2) กล้อง ----------
   V เก็บมุมมองและตำแหน่งเลื่อนปัจจุบัน
   - ลากซ้าย (ปุ่ม 0 หรือ 1 นิ้ว): เลื่อนแผนที่ (px, py)
   - ลากขวา (ปุ่ม 2) หรือกด Shift + ลาก: หมุนมุมกล้อง (rz, rx)
   - ล้อเมาส์: ซูมเข้า/ออก (z) */
const V = { rx: 58, rz: 40, z: 0.72, px: 0, py: 0 },
  stage = $('#stage'),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const apply = () => {
  const s = document.documentElement.style;
  s.setProperty('--rx', V.rx + 'deg');
  s.setProperty('--rz', V.rz + 'deg');
  s.setProperty('--zoom', V.z);
  world.style.transform = `translate3d(${V.px}px, ${V.py}px, 0) scale(${V.z}) rotateX(${V.rx}deg) rotateZ(${V.rz}deg)`;
};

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
  drag.x = e.clientX;
  drag.y = e.clientY;

  if (drag.mode === 'rotate') {
    V.rz += dx * 0.35;
    V.rx = clamp(V.rx - dy * 0.25, 15, 80);
  } else {
    V.px = clamp(V.px + dx, -700, 700);
    V.py = clamp(V.py + dy, -500, 500);
  }
  apply();
});

addEventListener('pointerup', () => {
  drag = null;
  stage.classList.remove('drag');
});

// ล้อเมาส์ซูม จำกัด 0.35x–2x (passive:false เพื่อให้ preventDefault กันหน้าเลื่อนได้)
stage.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    V.z = clamp(V.z * (e.deltaY < 0 ? 1.08 : 0.926), 0.35, 2);
    apply();
  },
  { passive: false },
);

// ปุ่มควบคุม: อ่านจาก data-a ของปุ่ม (in/out/rl/rr/reset)
document.querySelector('.ctrl').addEventListener('click', (e) => {
  const a = e.target.closest('button')?.dataset.a;
  if (!a) return;
  if (a == 'in') V.z = clamp(V.z * 1.2, 0.35, 2);
  if (a == 'out') V.z = clamp(V.z / 1.2, 0.35, 2);
  if (a == 'rl') V.rz -= 30;
  if (a == 'rr') V.rz += 30;
  if (a == 'reset') {
    V.rx = 58;
    V.rz = 40;
    V.z = 0.72;
    V.px = 0;
    V.py = 0;
    close();
  }
  apply();
});

// คลิกที่ชั้นของอาคาร -> เปิดข้อมูลอาคาร/ชั้นนั้น (ถ้าลากเกิน 6px ถือว่าเป็นการลาก ไม่ใช่คลิก)
stage.addEventListener('click', (e) => {
  if (moved > 6) return;
  const f = e.target.closest('.floor');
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
}
function close() {
  S = { b: null, f: 0, r: null };
  sync();
  render();
}
// sync(): สลับคลาสบนฉาก 3D ให้ตรงกับ S — .sel (อาคารแยกชั้น), .act (ชั้นที่ไฮไลต์), .focus (อาคารอื่นจาง)
function sync() {
  document
    .querySelectorAll('.bld')
    .forEach((el) =>
      el.classList.toggle('sel', !!S.b && el.dataset.id == S.b.id),
    );
  document
    .querySelectorAll('.floor')
    .forEach((el) =>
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
      `<h2>ภาพรวมโรงเรียน</h2><div class="sub">เลือกอาคารจากรายการหรือคลิกบนแผนที่</div>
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
      `<button class="close" data-close>✕</button><button class="back" data-back>← ชั้น ${S.f + 1} · ${b.name}</button>
    <h2>ห้อง ${r.code}</h2><div class="sub">${r.name} · ชั้น ${S.f + 1}</div>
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
  <div class="tabs">${b.floors.map((f, i) => `<button data-f="${i}" class="${i == S.f ? 'on' : ''}">ชั้น ${i + 1}<small>${f.length} ห้อง</small></button>`).join('')}</div>` +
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
  else if ('close' in t.dataset || 'all' in t.dataset)
    close(); // ปิด / กลับทุกอาคาร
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
    el.innerHTML = `${h.b.name} · ห้อง ${h.r.code} ${h.r.name}<small>ชั้น ${h.f + 1} · ${TEACH[h.r.t][0]}</small>`;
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
   ปุ่มใน dock สลับคลาส hide-title / hide-ctrl / hide-panel บน <body> (CSS จัดการแอนิเมชันให้)
   ☰ หรือกดปุ่ม H = สลับ hide-all (ซ่อนทุกอย่าง) */
const dk = document.querySelector('.dock'),
  B_ = document.body;
dk.addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.id == 'dk-all') {
    B_.classList.toggle('hide-all');
    return;
  }
  B_.classList.toggle('hide-' + t.dataset.t);
  t.classList.toggle('on', !B_.classList.contains('hide-' + t.dataset.t));
});
addEventListener('keydown', (e) => {
  if (e.key == 'h' || e.key == 'H') {
    if (document.activeElement.id != 'q') B_.classList.toggle('hide-all');
  }
});
dk.addEventListener('pointerdown', (e) => e.stopPropagation());

/* ---------- เริ่มต้น ---------- */
apply();
render();