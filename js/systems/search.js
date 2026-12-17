/* ระบบค้นหา */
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
