/* ระบบเมนู + โหมดประหยัดแรง */
/* ---------- 5) ซ่อน/แสดงเมนู ----------
   ปุ่มใน dock สลับคลาส hide-ctrl / hide-panel บน <body> (ยกเว้นชื่อและโลโก้)
   ☰ หรือกดปุ่ม H = สลับ hide-all (ซ่อนทุกอย่างยกเว้นชื่อและโลโก้) */
const dk = document.querySelector('.dock'),
  B_ = document.body;
dk.addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.id == 'dk-all') {
    B_.classList.toggle('hide-all');
    B_.classList.remove('hide-title');
    return;
  }
  if (t.id == 'dk-lite') {
    setLite(!document.body.classList.contains('lite'));
    return;
  }
  if (t.dataset.t === 'title') return;

  B_.classList.toggle('hide-' + t.dataset.t);
  t.classList.toggle('on', !B_.classList.contains('hide-' + t.dataset.t));
});
addEventListener('keydown', (e) => {
  if (e.key == 'h' || e.key == ' ้') {
    if (document.activeElement.id != 'q') {
      B_.classList.toggle('hide-all');
      B_.classList.remove('hide-title');
    }
  }
});
addEventListener('keydown', (e) => {
  if ((e.key == 'l' || e.key == 'L' || e.key == 'ส') && document.activeElement.id != 'q') {
    B_.classList.toggle('hide-lbl');
    dk.querySelector('[data-t=lbl]').classList.toggle('on', !B_.classList.contains('hide-lbl'));
  }
});
dk.addEventListener('pointerdown', (e) => e.stopPropagation());

/* ---------- โหมดประหยัดแรง (body.lite) ----------
   ซ่อนต้นไม้/เงา/ลายหน้าต่าง/ธงโบก เพื่อให้เครื่องช้าลื่นขึ้น; เปิดเองเมื่อวัดได้ว่าเฟรมช้า */
function setLite(on, auto) {
  document.body.classList.toggle('lite', on);
  const b = document.getElementById('dk-lite');
  if (b) b.classList.toggle('on', on);
  if (!auto) _liteManual = true;
}
