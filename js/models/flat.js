/* โมเดลแผ่นบาง (เส้นช่องจอด) */
function modelFlat(b) {
  let h = '';
  // เส้นช่องจอด (บางและเตี้ย) วาดแค่หน้าบนหน้าเดียว แทน 5 หน้า + .floor — ที่นั่งยังวาดเต็มทุกหน้า
    h += `<div class="bld deco flat${b.cls ? ' ' + b.cls : ''}" style="--x:${b.x}px;--y:${b.y}px;--w:${b.w}px;--d:${b.d}px;--fh:${b.fh}px;--c:${b.c};--n:1;--rot:${b.rot || 0}deg${b.z ? `;transform:translateZ(${b.z}px) rotateZ(${b.rot || 0}deg)` : ''}"><div class="face top"></div></div>`;
  return h;
}
