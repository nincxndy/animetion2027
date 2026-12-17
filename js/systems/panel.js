/* ระบบสถานะ + แผงข้อมูล */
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
