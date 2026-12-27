export function buildShots(E) {
  const KID = { name: 'kid', skin: '#f2c7a5', shirt: '#ff8a1f', style: 'puffer', sleeves: '#ff8a1f', pants: '#2c3e66', shoes: '#5a3a22', hat: 'beanie', beanie: '#2fae62', pompom: '#ffffff', scarf: '#e23b3b', mittens: '#2fae62', face: {} };
  const home = E.town.home;
  return [
    { at: 0, name: 'street-day', snow: 0.6,
      enter(E) { E.setEnv('winter-day');
        this.kid = E.human(KID, -12.5, home.z + 1.5, Math.PI / 2 + 0.3);
        this.sm = E.snowman({ sweatband: true }, -12.5, home.z - 2.2, Math.PI / 2 + 0.2);
        this.others = [];
        const acc = [{ hat: 'chef' }, { bowtie: '#d6336c' }, { hat: 'tophat', sash: '#c0392b' }, { scarf: '#3b7be2' }, { hat: 'beanie', hatColor: '#8e44ad' }, { headphones: true }];
        for (let i = 0; i < 6; i++) this.others.push(E.snowman(acc[i], (i % 2 ? 2.5 : -2) + (i % 3) * 0.6, home.z - 6 - i * 5, 0));
        const R = E.rng(5); this.people = [];
        for (let i = 0; i < 5; i++) this.people.push(E.human({ shirt: ['#e74c3c', '#3498db', '#9b59b6', '#f1c40f', '#1abc9c'][i], skin: E.SKINS[i % 6], pants: '#34495e', hair: ['short', 'bun', 'spiky', 'long', 'curly'][i], scarf: i % 2 ? '#ffffff' : null }, 3 + R() * 3, home.z - 10 - i * 6, Math.PI + 0.3));
        E.focus(-6, 0, home.z - 6);
      },
      update(E, lt, t) { this.kid.setExpr('determined').apply(E.A.idle(t)); this.sm.apply(E.SA.idle(t));
        this.others.forEach((s, i) => s.apply(E.SA.hop(t, i * 0.3, 0.6)));
        this.people.forEach((p, i) => p.apply(E.A.walk(t, i * 0.4)));
        E.cam([-3.5, 3.2, home.z + 9], [-9, 3.4, home.z - 3], { fov: 52 });
      } },
    { at: 1.5, name: 'kid-closeup', snow: 0.8,
      enter(E) { E.setEnv('winter-day'); this.kid = E.human(KID, -12.5, home.z + 1.5, Math.PI / 2); this.sm = E.snowman({ sweatband: true }, -12.5, home.z - 2.4, Math.PI / 2); E.focus(-12, 0, home.z); },
      update(E, lt, t) { this.kid.setExpr('huss').apply(E.A.punch(t)); this.sm.apply({});
        E.breath(t - 0.01, [-11.4, 6.1, home.z + 1.5], [1, 0.1, 0], { life: 0.8 });
        E.cam([-5.5, 5.6, home.z + 3.5], [-12.5, 5.6, home.z + 0.6], { fov: 40 });
      } },
    { at: 3.0, name: 'street-night', snow: 0.5,
      enter(E) { E.setEnv('winter-night'); this.sms = [];
        for (let i = 0; i < 8; i++) this.sms.push(E.snowman({ scarf: ['#e23b3b', '#3b7be2', '#2fae62', '#f1c40f'][i % 4] }, (i % 2 ? 1.5 : -1.5), E.town.partyZ + 30 - i * 3.6, Math.PI * 0.5 + 0.3));
        E.focus(6, 0, E.town.partyZ + 10); },
      update(E, lt, t) { this.sms.forEach((s, i) => { s.root.position.x = (i % 2 ? 1.5 : -1.5) + Math.max(0, lt * 3 - i * 0.6); s.apply(E.SA.hop(t, i * 0.25, 0.5)); });
        E.cam([-6, 3.5, E.town.partyZ + 34], [10, 5, E.town.partyZ], { fov: 55 }); } },
    { at: 4.5, name: 'party', snow: 0,
      enter(E) { E.setEnv('party'); const P = E.party.root.position; this.sms = []; const R = E.rng(3);
        for (let i = 0; i < 18; i++) this.sms.push(E.snowman({ scarf: ['#e23b3b', '#3b7be2', '#2fae62', '#f1c40f', null][i % 5], hat: i % 4 === 0 ? 'beanie' : null, hatColor: '#8e44ad' }, P.x + (R() - 0.5) * 20, P.z + (R() - 0.5) * 18, R() * 6));
        this.dj = E.human({ shirt: '#1d1d24', style: 'dj', pants: '#222', hat: 'cap', capColor: '#ff3d9a', headphones: true, face: { shades: true } }, P.x, P.z - 13.6, 0);
        E.points[0].position.set(P.x - 8, 10, P.z); E.points[0].color.set('#ff4fa3'); E.points[0].intensity = 120;
        E.points[1].position.set(P.x + 8, 10, P.z + 4); E.points[1].color.set('#3fd2ff'); E.points[1].intensity = 120;
        E.focus(P.x, 0, P.z); },
      update(E, lt, t) { const P = E.party.root.position; E.party.update(t); this.sms.forEach((s, i) => s.apply(E.SA.dance(t, i * 0.13, i % 3)));
        this.dj.setExpr('happy').apply(E.A.dance(t, 0, 1));
        E.cam([P.x + 4, 6, P.z + 16], [P.x, 3, P.z - 2], { fov: 58 }); } },
  ];
}
