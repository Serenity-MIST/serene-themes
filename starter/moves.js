// Next: six leaves run once round the cover, then fly off.
serene.on('next', (e) => {
  const r = e.box ? e.box.width / 2 : 60;
  const count = Math.max(3, Math.round(6 * serene.room));
  serene.animate(0.9, (pen, t) => {
    const out = r + 60 * serene.ease.in(t);
    for (let i = 0; i < count; i++) {
      const turn = (i / count + serene.ease.out(t)) * 2 * Math.PI;
      pen.sprite('leaf', e.x + Math.cos(turn) * out, e.y + Math.sin(turn) * out, 24, {
        turn: (turn * 180) / Math.PI + 180,
        opacity: 1 - t * t,
      });
    }
  });
});
