/* หน้าเว็บส่วน: header */
document.body.insertAdjacentHTML('beforeend', `
<header class="ui title">
  <small>PADAD WITTAYAKHOM SCHOOL</small>
  <a class="logo-link" href="https://padad.ac.th" target="_blank" rel="noopener noreferrer">
    <img id="logo" decoding="async" src="https://res.cloudinary.com/op4q4mqx/image/upload/v1797329920/PWK_fbc4sy.png" alt="โลโก้โรงเรียนป่าแดดวิทยาคม">
  </a>
  <h1>โรงเรียน<span>ป่าแดดวิทยาคม</span></h1>
  <div class="search">
    <input id="q" placeholder="ค้นหาห้อง / อาจารย์ / วิชา…" autocomplete="off">
    <div id="res"></div>
  </div>
</header>
`);
