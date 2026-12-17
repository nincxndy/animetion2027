/* หน้าเว็บส่วน: dock */
document.body.insertAdjacentHTML('beforeend', `
<nav class="ui dock">
  <button id="dk-all" title="ซ่อน/แสดงเมนูทั้งหมด (H)">☰</button>
  <button data-t="ctrl" class="on">ปุ่มควบคุม</button>
  <button data-t="panel">แผงข้อมูล</button>
  <button data-t="lbl" title="ซ่อน/แสดงชื่ออาคาร (L)">ชื่ออาคาร</button>
  <button id="dk-lite" title="โหมดประหยัดแรง: ลดรายละเอียดให้ลื่นขึ้น">⚡ ประหยัดแรง</button>
</nav>
`);
