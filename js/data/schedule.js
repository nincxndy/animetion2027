/* แปลงข้อมูลห้อง + ตารางสอน */
/* ---------- แปลง string ของห้องเป็น object + สร้างตารางสอนตัวอย่าง ---------- */
const DAYS = ["จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์"];
const CLS = ["ม.1", "ม.2", "ม.4", "ม.5"];
B.forEach((b) => {
  b.floors = b.floors.map((fl) =>
    fl.map((s) => {
      const [code, name, t, sb] = s.split("|");
      const h = [...(code + name)].reduce((a, c) => a + c.charCodeAt(0), 0);
      const sched = (sb ? sb.split(";") : [])
        .map((sub, k) => {
          const i = (h + k * 3) % 10;
          return {
            day: i >> 1,
            time: i & 1 ? "13:00 – 14:40" : "08:30 – 10:10",
            sub,
            cls: CLS[(h + k) % 4],
          };
        })
        .sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
      return { code, name, t, sched };
    }),
  );
  b.n = b.floors.length;
  b.rooms = b.floors.reduce((a, f) => a + f.length, 0);
});
/* ชื่อชั้น: ใช้ b.fn ถ้ามี ไม่งั้น "ชั้น N" */
const FN = (b, i) => (b.fn && b.fn[i]) || "ชั้น " + (i + 1);
