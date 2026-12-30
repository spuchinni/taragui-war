// Pruebas de humo: el juego abre, un jugador nuevo entra a una batalla y cada época arma su mapa y juega sin errores.
const { test, expect } = require('@playwright/test');
const { abrir, jugar, sinErrores } = require('./ayuda');

test('abre y llega al menú (español)', async ({ page }) => {
  const errores = await abrir(page);
  await expect(page.locator('#tkPick .pu').first()).toBeVisible();   // el nuevo entra derecho a elegir tanque
  sinErrores(errores);
});

test('abre y llega al menú (inglés)', async ({ page }) => {
  const errores = await abrir(page, '&lang=en');
  await expect(page.locator('#tkPick .pu').first()).toBeVisible();   // el nuevo entra derecho a elegir tanque
  sinErrores(errores);
});

test('jugador nuevo: elige tanque → batalla', async ({ page }) => {
  const errores = await abrir(page);
  await page.locator('#tkPick .pu').nth(1).click(); await page.locator('#tkPick .c').first().click();       // "Elegí tu tanque": el primero
  await page.waitForFunction(() => state === 'play' && player && !player.dead, null, { timeout: 90_000 });
  await jugar(page, 20);   // el entrenamiento puede frenar en una lección (state 'lesson'): igual cuenta
  sinErrores(errores);
});

// Una batalla de bots (modo espectador) en el primer mapa de cada época. ?evento=1 abre las épocas que son eventos con fecha.
for (const era of [1, 2, 3, 5]) {
  test(`época ${era}: arma el mapa y juega una batalla de bots`, async ({ page }) => {
    const errores = await abrir(page, '&evento=1');
    const mapa = await page.evaluate(e => {
      const m = eraMaps(e)[0];
      startBattle(true, m);
      return m;
    }, era);
    expect(mapa, `la época ${era} no tiene mapas`).toBeTruthy();
    await page.waitForFunction(() => state === 'brief', null, { timeout: 90_000 });
    await page.click('#briefGo');
    await page.waitForFunction(() => state === 'spectate');
    await jugar(page, 15);
    sinErrores(errores);
  });
}

// Misión de campaña (2ª Guerra, Alam Halfa): briefing → despliegue → objetivo en pantalla → se gana y sale el resumen.
test('campaña: misión Alam Halfa de punta a punta', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => startMission('alamhalfa'));
  await page.waitForFunction(() => state === 'brief', null, { timeout: 90_000 });
  await expect(page.locator('#briefGo')).toBeVisible();
  await page.click('#briefGo');
  await page.waitForFunction(() => state === 'deploy');
  await page.evaluate(() => {                                   // el primer tanque de la misión
    if (!selKey || !available(playerCrew, selKey)) selKey = playerCrew.lineup.find(k => available(playerCrew, k));
    doDeploy();
  });
  await page.waitForFunction(() => state === 'play' && player && !player.dead, null, { timeout: 30_000 });
  expect(await page.evaluate(() => player.key)).toMatch(/pz3j|pz4f2/);
  await jugar(page, 15);
  await expect(page.locator('#objT')).toBeVisible();          // el objetivo de la misión
  await page.evaluate(() => objEnd(true, 'prueba automática'));  // se da por cumplida para probar el final
  await page.waitForFunction(() => state === 'summary' || document.querySelector('.wts'), null, { timeout: 30_000 });
  await expect(page.locator('.wts')).toBeVisible();           // resumen de la batalla
  sinErrores(errores);
});

// Tanque destruido sin que vuele la torre: escotilla abierta y tripulantes que salen (algunos en llamas) sin errores.
test('tanque destruido: escotillas abiertas y tripulación que sale', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => startBattle(true, 'alamein'));
  await page.waitForFunction(() => state === 'brief', null, { timeout: 90_000 });
  await page.click('#briefGo');
  await page.waitForFunction(() => state === 'spectate');
  const r = await page.evaluate(() => {
    const vivos = tanks.filter(t => !t.dead && !t.T.static && !t.T.support).slice(0, 4);
    vivos.forEach((t, i) => { if (i % 2 === 0) t.fireT = 30; if (i === 1) t.mod.engine = 0; destroy(t, null, false); });
    return { escotillas: vivos.filter(t => (t._hatches || []).length > 0).length, total: vivos.length };
  });
  expect(r.escotillas, 'tanques destruidos sin escotilla abierta').toBe(r.total);
  await jugar(page, 12);
  sinErrores(errores);
});

// Desafíos del TAM (capítulo TAM, semana 3): cada uno arma su mapa, arranca y corre unos segundos sin errores.
for (const id of ['plaza', 'timbu', 'magda']) {
  test(`desafío del TAM: ${id}`, async ({ page }) => {
    const errores = await abrir(page);
    await page.evaluate((id) => { PROG.train = 0; PROG.owned.tam = 1; PROG.unlocked.tam = 1; PROG.owned.tam2c = 1; PROG.unlocked.tam2c = 1; startDesafioTAM(id); }, id);
    await page.waitForSelector('#desGo', { timeout: 90_000 });
    await page.click('#desGo');
    await page.waitForFunction(() => state === 'play' && tut && tut.tam && tut.phase === 'run');
    await page.waitForTimeout(5000);
    expect(await page.evaluate(() => player && !player.dead && player.key)).toBe(id === 'magda' ? 'tam2c' : 'tam');
    sinErrores(errores);
  });
}

// Cámara de muerte en el mundo (killcam.js): te destruye un tanque enemigo, la cámara vuela hasta él con el cartel y Espacio la saltea.
test('cámara de muerte: va hasta el que te destruyó', async ({ page }) => {
  const errores = await abrir(page);
  await page.locator('#tkPick .pu').nth(1).click(); await page.locator('#tkPick .c').first().click();
  await page.waitForFunction(() => state === 'play' && player && !player.dead, null, { timeout: 90_000 });
  await page.waitForTimeout(2000);
  await page.evaluate(() => {   // el entrenamiento esconde tanques fuera del mapa: se trae uno a 170 m
    const e = tanks.find(o => !o.dead && o.team !== player.team && !o.T.static); e._tutP = null; e.root.visible = true;
    e.pos.set(player.pos.x + Math.sin(player.heading) * 170, 0, player.pos.z + Math.cos(player.heading) * 170);
    e.pos.y = heightAt(e.pos.x, e.pos.z); e.root.position.copy(e.pos); killcamVer(); KILLCAM.t = 5; });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => ({ on: KILLCAM.on, tag: document.getElementById('kcTag').textContent }));
  expect(r.on, 'la cámara de muerte no arrancó').toBe(true);
  expect(r.tag, 'no salió el cartel del que te destruyó').toContain('Te destruyó');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => !KILLCAM.on, null, { timeout: 15_000 });
  sinErrores(errores);
});

// Apoyos como mejoras: cada clase pide lo suyo, sin la mejora no se puede, y los cazas llegan y tiran sus cohetes.
test('apoyos: cada tanque pide lo suyo y los cazas atacan', async ({ page }) => {
  const errores = await abrir(page);
  // con más de 3 batallas: a los nuevos el juego les bloquea los apoyos
  await page.evaluate(() => { PROG.stats = PROG.stats || {}; PROG.stats.battles = 9; startBattle(true, eraMaps(3)[0]); });
  await page.waitForFunction(() => state === 'brief', null, { timeout: 90_000 });
  await page.click('#briefGo');
  await page.waitForFunction(() => state === 'spectate');
  const r = await page.evaluate(() => {
    const T = (key, mods) => ({ key, isPlayer: true, mods, crew: {} });
    const e = tanks.find(t => t.team === 1 && !t.dead), n = planes.length;
    const by = { team: 0, name: 'Prueba', _ak: 'caza', T: { label: '' }, pos: e.pos.clone().add(new THREE.Vector3(300, 0, 0)), crew: { sp: 200, nation: 'us' } };
    const pidio = callAirstrike(by, e.pos.clone()), otra = callAirstrike(by, e.pos.clone()), sp = by.crew.sp;   // antes del ataque: si los cazas abaten algo, suman puntos
    let tiros = 0;
    for (let i = 0; i < 700; i++) { now += 1 / 30; updateArty(1 / 30); const P = planes.find(p => p.by === by); if (P) tiros = Math.max(tiros, P.caza.n | 0); }
    return { ligero: supOf('t70'), medio: supOf('m4a1'), pesado: supOf('tiger1'), cazat: supOf('su100'), sin: supCan(T('tiger1', 0), 'air'), con: supCan(T('tiger1', 256), 'air'), arty: supCan(T('tiger1', 511), 'arty'), pidio, otra, sp, tiros };
  });
  expect(r).toEqual({ ligero: ['art'], medio: ['art', 'caz'], pesado: ['bom'], cazat: ['caz'], sin: false, con: true, arty: false, pidio: true, otra: false, sp: 0, tiros: 8 });
  sinErrores(errores);
});

test('economía: tripulación, reparaciones y proyectiles', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => {
    PROG.train = 0; giveReserves(); PROG.unlocked.tiger1 = 1; delete PROG.owned.tiger1; PROG.crews = {}; PROG.ex = {};
    PROG.yp = ypCost('tiger1') - 1; const sinPlata = buyTank('tiger1');
    PROG.yp = ypCost('tiger1') + trainCost('tiger1'); const compra = buyTank('tiger1');
    const sinTrip = !trained('tiger1') && !listosDe('de').includes('tiger1'), entrena = trainTank('tiger1') && listosDe('de').includes('tiger1'), queda = PROG.yp;
    PROG.slots = 5; PROG.garage = { ar: ['a', 'b', 'c', 'd', 'e'], de: ['tiger1'] }; const lugares = [garMax('ar'), garMax('de')]; PROG.yp = 1e6; buySlot('de'); lugares.push(garMax('de'), garMax('us')); PROG.garage = {};
    crewOf('de').x = 1000; crewUp('de', 'car'); crewUp('de', 'car'); const tercero = crewUp('de', 'car');
    const cuenta = (uses, gan) => gastosBatalla({ uses, score: 1000 }, Object.keys(uses), gan, true, 'de').total;
    return { sinPlata, compra, sinTrip, entrena, lugares, queda, tercero, xp: crewOf('de').x, niveles: crewLvs('tiger1'), reserva: isReserve('pz3j') && repairCost('pz3j'), una: cuenta({ tiger1: 1 }, 3000) === repairCost('tiger1'), tope: cuenta({ tiger1: 20 }, 1000), sinPremio: cuenta({ tiger1: 2 }, 0) };
  });
  expect(r).toEqual({ sinPlata: false, compra: true, sinTrip: true, entrena: true, lugares: [5, 3, 4, 3], queda: 0, tercero: false, xp: 0, niveles: [0, 0, 2, 0, 0], reserva: 0, una: true, tope: 700, sinPremio: 0 });
  sinErrores(errores);
});

// Tripulación: otro toma el puesto del artillero, el relevo a pie llega, y las paredes de ruinas tapan la vista.
test('tripulación: cambio de puesto, relevo a pie y paredes de ruinas', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => startMission('alamhalfa'));
  await page.waitForFunction(() => state === 'brief', null, { timeout: 90_000 });
  await page.click('#briefGo');
  await page.waitForFunction(() => state === 'deploy');
  await page.evaluate(() => { if (!selKey || !available(playerCrew, selKey)) selKey = playerCrew.lineup.find(k => available(playerCrew, k)); doDeploy(); });
  await page.waitForFunction(() => state === 'play' && player && !player.dead, null, { timeout: 30_000 });
  const r = await page.evaluate(() => {
    frame = () => {};                                          // se corre a mano, sin dibujar
    const t = player, g = t.crewM.find(m => m.seat === 'gunner'); g.alive = false; g.hp = 0;
    for (let i = 0; i < 140; i++) { now += .05; updateModules(t, .05); }
    const cambio = manned(t, 'gunner') && t.crewM.filter(m => m.seat === 'gunner').length;
    callCrew(t); const viene = !!t.boarding;
    for (let i = 0; i < 3000 && t.crewM.some(m => !m.alive) && !t.dead; i++) { now += .05; updateInfantry(.05); }
    const x = t.pos.x + 30, z = t.pos.z, y = heightAt(x, z), P = { B: { setMatrixAt() {}, instanceMatrix: {} } };
    ruStub({ a: .4, wall: 0x888888 }, P, 0, x, z, .2, 3, y, 6);
    const o = new THREE.Vector3(x - 8, y + 2, z), d = new THREE.Vector3(1, 0, 0), w = wallRay(o, d, 20); if (w) w.box.dead = true;
    return { cambio, viene, completa: t.crewM.every(m => m.alive), pared: !!w && Math.abs(w.d - 8) < 1, caida: wallRay(o, d, 20) };
  });
  // las chispas y el humo no arman programas nuevos en plena batalla (precompilar.js, ENSAYO)
  const nuevos = await page.evaluate(() => {
    const n = renderer.info.programs.length, p = camera.position.clone().add(new THREE.Vector3(0, 0, -5).applyQuaternion(camera.quaternion));
    sparks(p, {}); puff(p, 0x888888, 3, 2, 1, 1); updateFx(.016); renderer.render(scene, camera); return renderer.info.programs.length - n;
  });
  expect(nuevos).toBe(0);
  expect(r).toEqual({ cambio: 1, viene: true, completa: true, pared: true, caida: null });
  sinErrores(errores);
});

// Un comentario `//` en medio de una línea larga tapa lo que sigue: pasó nueve veces (techos del barrio, rayos X, humo). Los comentarios van al final.
test('ningún comentario tapa código', async () => {
  const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..', 'js'), malos = [];
  const anda = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'lib') anda(f); } else if (f.endsWith('.js') && e.name !== 'idioma-en.js') mira(f); } };
  const mira = f => fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { const m = /[\s;{}),]\/\/(.*)$/.exec(l); if (m && l.slice(0, m.index).trim() && /([\w\])]\s*[-+*/]?=[^=].*|\))\s*;\s*$/.test(m[1])) malos.push(path.basename(f) + ':' + (i + 1)); });
  anda(raiz); expect(malos).toEqual([]);
});

// Lo que esos comentarios habían apagado sin que nadie lo notara.
test('barrio, rayos X y agujeros de bala se dibujan', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { battleBR = null; startBattle(false, 'posadas', null, true); });
  await page.waitForFunction(() => window._precompMs && traffic.length, null, { timeout: 90_000 });
  const r = await page.evaluate(() => {
    frame = () => {};
    const casas = buildings.filter(b => b.hs), techos = casas.filter(b => b.hs.parts.length && b.hs.parts.every(p => p[0].parent)).length;
    const t = tanks[0] || spawnCrew(playerCrew, playerCrew.lineup[0], { label: '', x: 0, z: 0 });
    hitcamShow(t, { point: t.root.position.clone(), face: null, object: t.root.children[0], distance: 5 }, new THREE.Vector3(1, 0, 0), 'Penetración');
    let fantasma = 0; HC.g.traverse(o => { if (o.material === hcGhost) fantasma++; });
    // un tiro de costado al primer auto que tenga carrocería: el agujero tiene que quedar con tamaño
    let agujero = false; for (const C of traffic) { if (!C.g || C.state > 1) continue; const D = autosDanio.prep(C); if (!D.body) continue; const d = new THREE.Vector3(-Math.cos(C.h), 0, Math.sin(C.h));
      const p = new THREE.Vector3(C.x, C.g.position.y + .62, C.z).addScaledVector(d, -D.W / 2 + .05); if (!autosDanio.hole(C, p, d, false) || !D.nh) continue;
      const m = new THREE.Matrix4(); D.holes.getMatrixAt(0, m); agujero = Math.abs(m.determinant()) > 1e-6 && m.elements[13] > 0; break; }
    return { agujero, casas: casas.length > 50, techos: techos > 50, fantasma: fantasma > 5 };
  });
  expect(r).toEqual({ agujero: true, casas: true, techos: true, fantasma: true });
  sinErrores(errores);
});

// Arranque (30/12/2026): el que ya jugó entra al hangar con el último tanque y nación, y lo pesado se preparó antes de mostrarlo.
test('jugador viejo: entra al hangar con su último tanque', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { PROG.train = 0; PROG.stats.battles = 9; giveReserves(); const k = garageOf('jp')[0]; PROG.ult = { n: 'jp', k }; saveProg(); localStorage.removeItem('tw2_enCamino'); });
  await page.reload();
  await page.waitForFunction(() => typeof state !== 'undefined' && state === 'intro', null, { timeout: 90_000 });
  await page.evaluate(() => introEnd());
  const r = await page.evaluate(() => ({ n: chosenNation, k: hgSel, u: PROG.ult, h: menuScreen }));
  expect(r).toEqual({ n: 'jp', k: r.u.k, u: r.u, h: 'hangar' });
  await page.waitForFunction(() => LISTO.fin && !LISTO.telon, null, { timeout: 60_000 });   // el telón se abre
  sinErrores(errores);
});

// Tutorial por partes: cada parte arranca y se completa salteando pasos con Enter.
test('tutorial del tanque: las tres partes y la nuke llegan al final', async ({ page }) => {
  test.setTimeout(480_000);   // arma cuatro mapas seguidos: en GitHub (sin placa de video) no entraba en 3 minutos
  const errores = await abrir(page);
  await page.evaluate(() => { LISTO.on = false; PROG.train = 0; PROG.stats.battles = 9; giveReserves(); PROG.owned.tam = PROG.unlocked.tam = 1; });
  for (const p of [1, 2, 3, 'nuke']) {
    await page.evaluate(p => tutorialTanque('tam', p), p);
    for (let i = 0; i < 40 && await page.evaluate(() => state !== 'summary'); i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(250); }
    expect(await page.evaluate(() => state), 'la parte ' + p + ' no terminó').toBe('summary');
  }
  sinErrores(errores);
});

// Estadísticas (js/conexiones.js): lo que se manda no lleva mail y entra en lo que aceptan las reglas; el panel de ejemplo abre.
test('estadísticas: ficha y visita sin datos privados, y el panel abre', async ({ page }) => {
  const errores = await abrir(page);
  const L = await page.evaluate(() => { window.firebase = { firestore: { FieldValue: { serverTimestamp: () => 0 } } }; const o = []; CONEX.prueba = (c, i, d) => o.push([c, i, d]); conexEmpieza(); return o; });
  expect(L.map(x => x[0])).toEqual(['conex', 'fichas']);
  const reglas = require('fs').readFileSync(require('path').join(__dirname, '..', 'firestore.rules'), 'utf8');
  for (const [c, id, d] of L) {
    expect(id).toMatch(/^[0-9a-f]{24}$/); expect(JSON.stringify(d)).not.toContain('@');
    const ok = reglas.split(`match /${c}/`)[1].match(/hasOnly\(\[([^\]]+)/)[1].replace(/[' ]/g, '').split(',');
    expect(Object.keys(d).sort()).toEqual(ok.sort());
  }
  await page.goto('./panel/?demo=1'); await expect(page.locator('#tb table')).toBeVisible();
  sinErrores(errores);
});

// Entrenamiento y naciones (30/12/2026): no suma nada salvo el premio final, y se arranca con una sola nación y sus dos tanques de reserva.
test('entrenamiento: sin experiencia, premio de 2.000 y una sola nación', async ({ page }) => {
  const errores = await abrir(page);
  await page.locator('#tkPick .pu').nth(1).click(); await page.locator('#tkPick .c').nth(2).click();   // Panzer IV: Alemania
  await page.waitForFunction(() => state === 'play' && player && !player.dead, null, { timeout: 90_000 });
  const r = await page.evaluate(async () => {
    const o = [], nac = () => [...new Set(Object.keys(PROG.owned).filter(k => VEH[k]).map(k => VEH[k].nation))].sort();
    for (let i = 0; i < 3; i++) { state = 'play'; summary._done = false; playerCrew.score = 900; playerCrew.kills = 4; playerCrew.uses = { pz4h: 1 }; finish(0); state = 'summary'; summary(0);
      o.push({ b: PROG.stats.battles, yp: PROG.yp, pxp: PROG.pxp || 0, med: PROG.medals || 0, pi: Object.values(PROG.rp).reduce((a, x) => a + x, 0), txp: Object.keys(PROG.txp || {}).length, adornos: JSON.stringify(PROG).includes('"kills":4') }); }
    const fin = { nac: nac(), tq: Object.keys(PROG.owned).length, dos: ['de'].map(n => [vehTreeE(n, 3)[0], reserve2(n)])[0].every(owned), uk: natReqLocked('uk') };
    PROG.stats.wins = PROG.winBase + 2; saveProg(); loadProg(); checkNations(); fin.dos2 = nac(); document.getElementById('natOk').click();
    PROG.stats.wins = PROG.winBase + 7; checkNations(); fin.elige = document.querySelectorAll('#natPick [data-n]').length; document.querySelector('#natPick [data-n="uk"]').click(); fin.siete = nac(); fin.tq3 = Object.keys(PROG.owned).length;   // 6 de reserva y el AJRM, que llega con la Argentina
   
    return { o, fin }; });
  for (const [i, x] of r.o.entries()) expect(x).toEqual({ b: i + 1, yp: i === 2 ? 2000 : 0, pxp: 0, med: 0, pi: 0, txp: 0, adornos: false });
  expect(r.fin).toMatchObject({ nac: ['de'], tq: 2, dos: true, uk: true, dos2: ['ar', 'de'], siete: ['ar', 'de', 'uk'], tq3: 7 });
  sinErrores(errores);
});

// Cartel «¿Te está gustando?» (opinion.js): sale en el hangar después de una batalla y la opinión se manda a Firestore (acá, uno de mentira).
test('cartel de opinión: sale en el hangar y manda la sugerencia', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => {
    window._op = []; nube.on = true;
    const fs = () => ({ collection: c => ({ add: d => { window._op.push([c, d]); return Promise.resolve(); }, doc: () => ({ get: () => Promise.reject(new Error('prueba')), set: () => Promise.resolve() }) }) });
    fs.FieldValue = { serverTimestamp: () => 0 }; window.firebase = { firestore: fs };
    PROG.train = 0; PROG.guia = 1; giveReserves(); PROG.stats = { battles: 9 };
    menuScreen = 'hangar'; mainMenu(); gustaVer();
  });
  await expect(page.locator('#gusta')).toBeVisible();
  await page.locator('#gusta .s button').nth(3).click();
  await expect(page.locator('#gusta')).toHaveCount(0);
  await expect(page.locator('#opBox .stars b.on')).toHaveCount(4);
  await page.fill('#opT', 'más mapas');
  await page.click('#opS');
  await expect(page.locator('#opX2')).toBeVisible();
  const r = await page.evaluate(() => ({ op: window._op.filter(x => x[0] === 'opiniones').map(x => x[1]), g: JSON.parse(localStorage.tw2_gusta), q: localStorage.tw2_opin || '[]' }));
  expect(r.op.length).toBe(1);
  expect(r.op[0]).toMatchObject({ r: 4, x: 'más mapas', de: 'cartel', c: 'otro' });
  expect(r.g.ok).toBe(1);
  expect(r.q).toBe('[]');
  sinErrores(errores);
});

// Salas online: mientras quede un bot (o el lugar de alguien que se fue) nadie rebota; llena = 10 personas.
test('sala con bots: el que entra saca a un bot y nadie rebota', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { PROG.train = 0; giveReserves(); chosenMap = 'rand';
    Object.assign(net, { on: true, host: true, guest: false, conns: [], code: 'ABCDE', name: 'Ana', quick: true, mode: 'vs', o: 0, peer: { id: 'yo', destroy() {}, off() {}, on() {} } }); startBattle(false); });
  await page.waitForFunction(() => battleOn(), null, { timeout: 90_000 });
  const r = await page.evaluate(() => {
    const entra = (i, hola = true) => { const h = {}, c = { peer: 'p' + i, open: true, env: [], on: (e, f) => { h[e] = f; }, send(d) { this.env.push(d.t); }, close() {} }; hostAccept(c); if (hola) h.data({ t: 'hi', name: 'J' + i, nation: 'us', garage: [] }); return c; };
    const cuenta = () => { const V = crews.filter(c => !c.out && !c.lineup.every(k => VEH[k].static)), g = f => V.filter(f).length; return { tot: V.length, hum: g(c => c.isPlayer || c.peer), a: g(c => c.team === 0), b: g(c => c.team === 1) }; };
    for (let i = 0; i < 12; i++) entra('z' + i, false);   // conexiones a medias: no ocupan lugar
    const o = { ini: cuenta() }, C = []; for (let i = 0; i < 9; i++) C.push(entra(i));
    o.lleno = cuenta(); o.start = C.every(c => c.env.includes('start') && !c.env.includes('full')); o.once = entra('x').env;
    hostDrop(C[3]); const n = entra('nuevo'); o.nuevo = n.env.includes('start'); o.fin = cuenta(); return o; });
  expect(r).toEqual({ ini: { tot: 10, hum: 1, a: 5, b: 5 }, lleno: { tot: 10, hum: 10, a: 5, b: 5 }, start: true, once: ['full'], nuevo: true, fin: { tot: 10, hum: 10, a: 5, b: 5 } });
  sinErrores(errores);
});

// Tripulación: solo la traen los de reserva, también al juntar el progreso de dos aparatos y en los tanques regalados.
test('tanque nuevo sin tripulación: también al juntar dos aparatos y en los regalados', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => { PROG.train = 0; giveReserves(); const de = o => ({ unlocked: {}, owned: {}, rp: {}, ...o });
    const viejo = de({ owned: { pz3j: 1 } }), sin = de({ owned: { pz3j: 1, tiger1: 1 }, sinT: { tiger1: 1 } }), con = de({ owned: { tiger1: 1 }, sinT: {} }), T = (a, b) => !!progMerge(a, b).sinT.tiger1;
    delete PROG.owned.ajrm; const K = Object.keys(VEH).find(k => /AJRM/.test(VEH[k].label)); delete PROG.owned[K]; delete PROG.regaloAle; delete PROG.lockN; regaloAlejandro();
    return { nube: T(viejo, sin), aca: T(sin, viejo), entrenada: T(sin, con) || T(con, sin), reserva: !!progMerge(viejo, sin).sinT.pz3j, ajrm: owned(K) && trained(K), reservaOk: trained('pz3j') }; });
  expect(r).toEqual({ nube: true, aca: true, entrenada: false, reserva: false, ajrm: false, reservaOk: true });
  // el hangar lo dice y el botón grande entrena en vez de salir
  await page.evaluate(() => { PROG.unlocked.tiger1 = 1; PROG.yp = 9e6; PROG.guia = 1; buyTank('tiger1'); PROG.llegaPend = {}; chosenNation = 'de'; hgSel = 'tiger1'; playMode = 'battle'; menuScreen = 'hangar'; mainMenu(); });
  await expect(page.locator('.crwB.falta')).toHaveCount(1);
  await expect(page.locator('#hgPlay')).toHaveText('Entrenar tripulación');
  await page.evaluate(() => { document.getElementById('hgPlay').click(); document.getElementById('trOk').click(); });
  expect(await page.evaluate(() => [trained('tiger1'), state, document.querySelectorAll('.crwB.falta').length])).toEqual([true, 'menu', 0]);
  sinErrores(errores);
});

// Dos puertas (30/12/2026): el que empieza por los primeros tanques entrena en su época y recibe los dos de reserva de esa época; las demás naciones se abren igual.
test('puerta de los primeros tanques: entrenamiento, reservas y naciones', async ({ page }) => {
  const errores = await abrir(page);
  await page.locator('#tkPick .pu').first().click(); await page.keyboard.press('Escape'); await expect(page.locator('#tkPick .pu')).toHaveCount(2); await page.locator('#tkPick .pu').first().click();
  await page.locator('#tkPick .c').nth(1).click();   // Mark IV: Reino Unido
  await page.waitForFunction(() => state === 'play' && player && !player.dead, null, { timeout: 90_000 });
  const r = await page.evaluate(() => { const o = { k: player.key, era: curEra, mapa: WORLDS[builtKey].era };
    for (let i = 0; i < 3; i++) { state = 'play'; summary._done = false; playerCrew.uses = { mk4m: 1 }; finish(0); state = 'summary'; summary(0); }
    const mios = () => Object.keys(PROG.owned).sort(); loadProg();
    o.fin = mios(); o.gar = garageOf('uk'); o.res = [isReserve('mk4m'), trained('mk4m'), repairCost('mk4m')]; o.sigue = VEH[nextResearch('uk')].era; o.ww2 = canResearch(vehTreeE('uk', 3)[0]);
    PROG.stats.wins = PROG.winBase + 7; checkNations(); document.getElementById('natOk').click(); document.querySelector('#natPick [data-n="fr"]').click(); o.nac = mios().filter(k => k !== 'abr_ale'); return o; });
  expect(r).toMatchObject({ k: 'mk4m', era: 1, mapa: 1, fin: ['mk1', 'mk4m'], res: [true, true, 0], sigue: 1, ww2: true });
  expect(r.gar.slice().sort()).toEqual(['mk1', 'mk4m']);
  expect(r.nac).toEqual(expect.arrayContaining(['mk1', 'mk4m', 'ft17', 'schneider'])); expect(r.nac.length).toBe(6);
  sinErrores(errores);
});

// Rama «Apoyos» (30/12/2026): sin comprar nada el punto queda con un fusilero; con el nido y el cañón comprados, se arman. Al que ya jugaba no se le saca nada.
test('apoyos: se investigan, se compran y se arman en el punto', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => { LISTO.on = false; PROG.train = 0; PROG.stats.battles = 9; giveReserves(); PROG.txp = { pz3j: 500 }; delete PROG.apV; PROG.yp = 20000; const o = {};
    o.mig = [apBits('de'), apBits('uk')]; PROG.ap.fr = { x: 0, d: { mg: 1, cn: 1 }, o: { mg: 1, cn: 1 } }; PROG.apV = 1; o.mig2 = [apBits('fr'), apBits('uk'), PROG.apV];
    addRP('uk', 2600); o.inv = [apListo('uk').id, apDe('uk').x, apCompra('uk', 'cn'), apCompra('uk', 'mg'), apBits('uk'), PROG.yp]; const b = JSON.parse(JSON.stringify(PROG)); b.ap.uk = { x: 50, d: { mg: 1, cn: 1 }, o: { mg: 1 } };
    const m = progMerge(PROG, b); o.junta = [m.ap.uk.x, !!m.ap.uk.d.cn, !!m.ap.de.o.aa, m.apV]; PROG.ap.uk = { x: 0, d: {}, o: {} };
    chosenNation = 'uk'; curEra = 3; net.quick = false; startBattle(false, 'normandia'); return o; });
  expect(r).toEqual({ mig: [7, 0], mig2: [7, 0, 2], inv: ['mg', 100, false, true, 1, 16000], junta: [50, true, true, 2] });
  const f = await page.evaluate(() => { curSpecial = null; const q = (Z, t) => { fortifyZone(Z, t); const F = Z.fort; const o = [!!F.mount, !!F.mg, !!F.gun, !!F.aa, !!F.rf]; Z.fort = null; return o; }, o = {}, A = apDe('uk');
    for (let i = 0; i < 30; i++) updRefuerzos(1 / 30);
    if (!crews.some(c => c.isPlayer)) { const c = newCrew('Vos', 0, 'uk', true); crews.push(c); }
    o.nada = q(zones[0], 0); A.o.mg = 1; o.nido = q(zones[0], 0); o.bots = q(zones[1], 1); A.o.cn = 1; o.todo = q(zones[0], 0); o.bots2 = q(zones[1], 1); A.o.aa = 1; o.aa = q(zones[0], 0); fortifyZone(zones[0], 0); A.o = {}; fortifyZone(zones[1], 0); for (let i = 0; i < 60; i++) updRefuerzos(1 / 30);
    return o; });
  expect(f).toEqual({ nada: [false, false, false, false, true], nido: [true, true, false, false, true], bots: [true, true, false, false, true], todo: [true, true, true, false, true], bots2: [true, true, true, false, true], aa: [true, true, true, true, true] });
  const t = await page.evaluate(() => { state = 'play'; summary._done = false; PROG.ap.uk = { x: 0, d: {}, o: {} }; const c = crews.find(c => c.isPlayer); c.uses = { [garageOf('uk')[0]]: 1 }; finish(0); state = 'summary'; summary(0); return [document.querySelectorAll('.apR').length, apDe('uk').x + (apDe('uk').d.mg ? 2500 : 0) > 0]; });
  expect(t).toEqual([1, true]);
  sinErrores(errores);
});

// Mapas modernos (30/12/2026): los puntos también se fortifican, con piezas de la época, fuera de la calle, y tiran
test('apoyos en los mapas modernos: se arman fuera de la calle y tiran', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { LISTO.on = false; PROG.train = 0; PROG.stats.battles = 9; giveReserves(); chosenNation = 'ar'; PROG.apV = 2; PROG.ap = { ar: { x: 0, d: { mg: 1, cn: 1, aa: 1 }, o: { mg: 1, cn: 1, aa: 1 } } };
    net.quick = false; battleBR = null; startBattle(false, 'rotonda'); curSpecial = null; if (!crews.some(c => c.isPlayer)) crews.push(newCrew('Vos', 0, 'ar', true)); });
  const r = await page.evaluate(() => { const Z = zones[0]; fortifyZone(Z, 0); const F = Z.fort, o = {}, P = [F.gun, F.aa];
    o.que = [!!F.mount, F.gun.key, F.aa.key]; o.calle = P.some(t => W._roadAt(t.pos.x, t.pos.z) > 200); o.junto = F.gun.pos.distanceTo(F.aa.pos) > 4;
    const n = shells.length; F.gun.reloadT = 0; o.tiro = fireGun(F.gun) && shells.length > n;
    const d = new THREE.Vector3(1, 0, 0), g = new THREE.Group(), a = { g, dir: d, v: 60, hp: 1e9, by: { team: 1 } }; g.position.copy(F.aa.pos).add(new THREE.Vector3(-150, 110, 60)); planes.push(a);
    const x0 = F.aa.muzzle.position.x; let cambio = false; for (let i = 0; i < 240; i++) { now += 1 / 30; g.position.x += 2; updateAA(F.aa, 1 / 30); if (F.aa.muzzle.position.x !== x0) cambio = true; } planes.splice(planes.indexOf(a), 1); o.anti = [F.aa.aaBusy, cambio];
    fortifyZone(Z, 1); o.cambia = [Z.fort.team, !F.mount.g.parent]; return o; });
  expect(r).toEqual({ que: [true, 'csr105', 'rh202'], calle: false, junto: true, tiro: true, anti: [true, true], cambia: [1, true] });
  await page.waitForTimeout(3000);
  sinErrores(errores);
});

// Rescate reforzado (30/12/2026): comprado, taller en 12 s, la grúa aguanta el doble y tira humo; sin comprarlo, el de siempre
test('apoyos: rescate reforzado y el de siempre', async ({ page }) => {
  test.setTimeout(300_000);
  const errores = await abrir(page);
  await page.evaluate(() => { LISTO.on = false; PROG.train = 0; PROG.stats.battles = 9; giveReserves(); PROG.txp = { pz3j: 500 }; delete PROG.apV; chosenNation = 'uk'; curEra = 3; net.quick = false; startBattle(false, 'normandia'); });
  const r = await page.evaluate(() => { const o = { mig: [apBits('de'), apSigue('de').id] }; curSpecial = null; const c = newCrew('Vos', 0, 'uk', true); crews.push(c); state = 'play';
    const una = bits => { PROG.ap.uk = { x: 0, d: {}, o: bits ? { rg: 1 } : {} }; for (const t of tanks.slice()) if (t.T.support || t.crew === c) { t.crew.out = t.crew !== c; removeTank(t); } smokes.length = 0;
      const k = garageOf('uk')[0], s = W.sp[0][0], p = findSpawnPos({ x: s.x, z: s.z }), t = makeTank(c, k, p.x, p.z, 0); c.tank = t; t.immuneT = 0; t.grave = true; t.mod.engine = 0; const ok = rescate.rescue(t), rv = tanks.find(q => q.rescue && q.rescue.tgt === t);
      if (!ok || !rv) return ['sin rescate', ok]; const vit = rv.vitK || 1, mot = rv.mod.engine; rv.pos.set(t.pos.x + 6, t.pos.y, t.pos.z); let max = 0, humo = 0;
      for (let i = 0; i < 2400 && !max; i++) { now += 1 / 20; updateAI(rv, 1 / 20); humo = Math.max(humo, smokes.length); if (rv.rescue.phase === 'tow') { rv.pos.x = rv.rescue.shop.x; rv.pos.z = rv.rescue.shop.z; } if (t.shop) max = t.shop.max; }
      return [vit, mot, humo, max]; };
    o.comun = una(0); o.reforzado = una(1); return o; });
  expect(r.mig).toEqual([7, 'rg']); expect(r.comun).toEqual([1, 100, 0, 25]); expect(r.reforzado).toEqual([.5, 200, 2, 12]);
  await page.waitForTimeout(2000);
  sinErrores(errores);
});

// Apoyos solo a cubierto (30/12/2026): a la vista no deja pedir; con una pared de humo o lejos, sí; la infantería no lo exige
test('apoyos: solo se piden a cubierto', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { LISTO.on = false; PROG.train = 0; PROG.stats.battles = 9; giveReserves(); chosenNation = 'uk'; curEra = 3; net.quick = false; startBattle(false, 'normandia'); });
  const r = await page.evaluate(() => { const o = {}; curSpecial = null; const c = newCrew('Vos', 0, 'uk', true); crews.push(c); playerCrew = c; state = 'play';
    for (const t of tanks.slice()) removeTank(t); const k = Object.keys(VEH).find(k => supOf(k).includes('art') && !VEH[k].static), s = W.sp[0][0], p = findSpawnPos({ x: s.x, z: s.z }), t = makeTank(c, k, p.x, p.z, 0); c.tank = t; player = t; t.mods = 511; t.isPlayer = true; c.sp = 1000; c.artyCD = 0; WX = Object.assign({}, WX, { see: 1 });
    const e = newCrew('Rojo', 1, 'de', false); crews.push(e); let b = null; for (let a = 0; a < 6.28 && !b; a += .2) { const x = p.x + Math.sin(a) * 40, z = p.z + Math.cos(a) * 40, q = makeTank(e, 'pz3j', x, z, 0); if (los(eyeOf(q), eyeOf(t))) b = q; else removeTank(q); } if (!b) return 'sin lugar';
    const pide = () => { artyPick = false; supKey('arty'); const k = artyPick; if (artyPick) artyMap(false); return k; };
    o.niebla = (() => { const w = WX; WX = WXS.niebla; const v = aCubierto(t); WX = w; return v; })(); o.vista = [aCubierto(t), pide()]; for (let i = 0; i < 20; i++) { now += .1; updateAmmoBar(t); } o.ojo = $('ammoSlots')._els.arty.el.className;
    const m = t.pos.clone().lerp(b.pos, .5); addSmoke(m.x, m.y - 2, m.z); o.humo = [aCubierto(t), pide()]; for (let i = 0; i < 20; i++) { now += .1; updateAmmoBar(t); } o.sinOjo = $('ammoSlots')._els.arty.el.className;
    smokes.length = 0; artyMap('arty'); const cd = c.artyCD; artyFire(b.pos.clone()); o.justo = [artyPick, c.artyCD === cd, c.sp]; b.dead = true; o.solo = aCubierto(t); return o; });
  expect(r).toEqual({ niebla: false, vista: [false, false], ojo: 'as exp', humo: [true, 'arty'], sinOjo: 'as', justo: [false, true, 1000], solo: true });
  sinErrores(errores);
});
