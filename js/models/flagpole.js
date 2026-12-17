/* โมเดลเสาธง */
function modelFlagpole(b) {
  let h = '';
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
  return h;
}
