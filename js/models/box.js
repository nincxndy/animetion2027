/* โมเดลสิ่งปลูกสร้างทรงกล่อง */
function modelBox(b) {
  let h = '';
  const roofHtml = modelRoof(b);
  h += `<div class="bld deco${b.roof === 'carport' ? ' carport-item' : ''}${b.roof === 'canopy' ? ' canopy-item' : ''}${b.cls ? ' ' + b.cls : ''}" style="--x:${b.x}px;--y:${b.y}px;--w:${b.w}px;--d:${b.d}px;--fh:${b.fh}px;--c:${b.c};--n:1;--rot:${b.rot || 0}deg${b.roofColor ? `;--roof:${b.roofColor}` : ''}${b.z ? `;transform:translateZ(${b.z}px) rotateZ(${b.rot || 0}deg)` : ''}">${b.noshadow || b.w * b.d < 300 ? '' : '<div class="shadow"></div>'}<div class="floor" style="--i:0">${faces}</div>${roofHtml}`;
  if (b.label && b.name) h += `<div class="lbl"><b>${b.name}</b></div>`;
  h += '</div>';
  return h;
}
