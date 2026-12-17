/* โมเดลชุดโต๊ะม้านั่งในโดม 1-3 */
/* ---------- ที่นั่งในโดม 1-3: ชุดโต๊ะหินล้าง/หินขัด + ม้านั่ง 4 ตัว (ตามรูป) ----------
   วางเป็นชุดๆ ตามความยาวโดม (ชุดละ ~22px) แก้ระยะห่างที่ตัวหาร 22 */
(() => {
  const SZ = 9, BD = 3, GAP = 1; // โต๊ะ 9x9, ม้านั่งลึก 3, เว้นช่อง 1
  const add = (o) => DECO.push({ name: "", fh: 1, c: "#e4e6e3", noshadow: 1, cls: "concrete-item", ...o });
  const bench = (x, y, long, alongX) => {
    // ม้านั่ง = ขา 2 ข้าง + แผ่นนั่ง
    const lw = 2;
    if (alongX) {
      add({ x, y, w: lw, d: BD, fh: 3, z: 2 });
      add({ x: x + long - lw, y, w: lw, d: BD, fh: 3, z: 2 });
      add({ x, y, w: long, d: BD, fh: 2, z: 5 });
    } else {
      add({ x, y, w: BD, d: lw, fh: 3, z: 2 });
      add({ x, y: y + long - lw, w: BD, d: lw, fh: 3, z: 2 });
      add({ x, y, w: BD, d: long, fh: 2, z: 5 });
    }
  };
  ["โดม 1", "โดม 2", "โดม 3"].forEach((nm) => {
    const D = DECO.find((d) => d.name === nm && d.arch);
    const L = Math.max(D.w, D.d), horiz = D.w >= D.d;
    const n = Math.max(1, Math.floor(L / 25));
    for (let k = 0; k < n; k++) {
      const c = L * (k + 0.5) / n;
      const cx = Math.round(horiz ? D.x + c : D.x + D.w / 2),
        cy = Math.round(horiz ? D.y + D.d / 2 : D.y + c),
        h = SZ / 2;
      add({ x: cx - 2, y: cy - 2, w: 4, d: 4, fh: 6, z: 2, c: "#d6d9d5" });             // ฐานโต๊ะ
      add({ x: Math.round(cx - h), y: Math.round(cy - h), w: SZ, d: SZ, fh: 2, z: 8, c: "#eef0ee" }); // แผ่นท็อป
      const o = h + GAP;
      bench(Math.round(cx - h), Math.round(cy - o - BD), SZ, true);   // เหนือ
      bench(Math.round(cx - h), Math.round(cy + o), SZ, true);        // ใต้
      bench(Math.round(cx - o - BD), Math.round(cy - h), SZ, false);  // ตะวันตก
      bench(Math.round(cx + o), Math.round(cy - h), SZ, false);       // ตะวันออก
    }
  });
})();
