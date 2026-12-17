/* ประกอบสิ่งปลูกสร้างลงฉาก */
DECO.forEach((b) => {
  if (b.type === 'flagpole') h += modelFlagpole(b);
  else if (b.arch) h += modelDome(b);
  else if (!b.roof && !b.cls && b.w <= 1 && b.fh <= 3) h += modelFlat(b);
  else h += modelBox(b);
});
world.innerHTML = h;
