/* โมเดลโดม (ใช้ archBuild) */
function modelDome(b) {
  let h = '';
    // โดม/ทางเดินหลังคาโค้ง (โครงส้ม + หลังคาขาว)
    h += `<div class="bld deco arch-item" style="--x:${b.x}px;--y:${b.y}px;--w:${b.w}px;--d:${b.d}px;--fh:26px;--c:${b.c};--n:1;--rot:${b.rot || 0}deg"><div class="shadow"></div>${archBuild(0, 0, b.w, b.d)}`;
    if (b.label && b.name) h += `<div class="lbl"><b>${b.name}</b></div>`;
    h += '</div>';
  return h;
}
