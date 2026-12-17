/* โมเดลหลังคา: จั่ว / โรงรถ / กันสาด */
function modelRoof(b) {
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
  return roofHtml;
}
