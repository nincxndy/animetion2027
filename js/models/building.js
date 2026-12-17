/* โมเดลอาคารหลัก */
// อาคารหลัก (คลิกได้): 1 .floor ต่อ 1 ชั้น ชั้นละ 5 หน้า
const faces =
  '<div class="face top"></div><div class="face side s"></div><div class="face side n"></div><div class="face side e"></div><div class="face side wst"></div>';
B.forEach((b) => {
  h += `<div class="bld" data-id="${b.id}" style="--x:${b.x}px;--y:${b.y}px;--w:${b.w}px;--d:${b.d}px;--fh:${b.fh}px;--c:${b.c};--n:${b.n}"><div class="shadow"></div>`;
  for (let i = 0; i < b.n; i++)
    h += `<div class="floor${b.stilt && i == 0 ? ' stilt' : ''}" data-b="${b.id}" data-f="${i}" style="--i:${i}">${faces}</div>`;
  h += `<div class="lbl"><b>${b.name}<small>${b.n} ชั้น · ${b.rooms} ห้อง</small></b></div></div>`;
});
