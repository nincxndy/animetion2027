/* โมเดลทางเดินหลังคาโค้ง */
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
