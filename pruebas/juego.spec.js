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
    window._vivos = vivos; return vivos.length;
  });
  expect(r, 'no había tanques para destruir').toBe(4);   // las escotillas se abren una por cuadro: se espera que estén todas
  await expect.poll(() => page.evaluate(() => _vivos.filter(t => (t._hatches || []).length > 0).length), { message: 'tanques destruidos sin escotilla abierta', timeout: 20_000 }).toBe(r);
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
  expect(await page.evaluate(() => KILLCAM.on), 'la cámara de muerte no arrancó').toBe(true);   // después se espera el cartel: en GitHub un cuadro puede tardar más de un segundo
  await expect.poll(() => page.evaluate(() => document.getElementById('kcTag').textContent), { message: 'no salió el cartel del que te destruyó', timeout: 20_000, intervals: [100] }).toContain('Te destruyó');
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
    PROG.train = 0; giveReserves(); PROG.unlocked.tiger1 = 1; delete PROG.owned.tiger1; PROG.crews = {}; PROG.crewK = {}; PROG.ex = {};
    PROG.yp = ypCost('tiger1') - 1; const sinPlata = buyTank('tiger1');
    PROG.yp = ypCost('tiger1') + trainCost('tiger1'); const compra = buyTank('tiger1');
    const sinTrip = !trained('tiger1') && !listosDe('de').includes('tiger1'), entrena = trainTank('tiger1') && listosDe('de').includes('tiger1'), queda = PROG.yp;
    PROG.slots = 5; PROG.garage = { ar: ['a', 'b', 'c', 'd', 'e'], de: ['tiger1'] }; const lugares = [garMax('ar'), garMax('de')]; PROG.yp = 1e6; buySlot('de'); lugares.push(garMax('de'), garMax('us')); PROG.garage = {};
    crewOf('tiger1').x = 500; crewUp('tiger1', 'car'); crewUp('tiger1', 'car'); const tercero = crewUp('tiger1', 'car');
    const cuenta = (uses, gan) => gastosBatalla({ uses, score: 1000 }, Object.keys(uses), gan, true, 'de').total;
    return { sinPlata, compra, sinTrip, entrena, lugares, queda, tercero, xp: crewOf('tiger1').x, niveles: crewLvs('tiger1'), reserva: isReserve('pz3j') && repairCost('pz3j'), una: cuenta({ tiger1: 1 }, 3000) === repairCost('tiger1'), tope: cuenta({ tiger1: 20 }, 1000), sinPremio: cuenta({ tiger1: 2 }, 0) };
  });
  expect(r).toEqual({ sinPlata: false, compra: true, sinTrip: true, entrena: true, lugares: [5, 3, 4, 3], queda: 0, tercero: false, xp: 0, niveles: [0, 0, 2, 0, 0], reserva: 0, una: true, tope: 700, sinPremio: 0 });
  sinErrores(errores);
});

// Mejora automática de la tripulación: reparte según el tipo de tanque, no gasta de más y saltea al cargador si es automático.
test('tripulación: mejora automática según el tanque', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => { PROG.train = 0; PROG.guia = 1; giveReserves(); const de = (k, x) => { PROG.crews = {}; PROG.crewK = {}; crewOf(k).x = x; crewAuto(k); return { l: CREW_SK.map(S => crewOf(k).s[S.id] | 0), x: crewOf(k).x }; };
    const au = Object.keys(VEH).find(k => VEH[k].autoL && NATIONS[VEH[k].nation]), todo = de('tiger1', 1e6), P = de('tiger1', 1114), A = de(au, 1e6);
    PROG.owned.tiger1 = 1; PROG.sinT = {}; PROG.llegaPend = {}; PROG.crews = {}; PROG.crewK = { tiger1: { x: 1114, s: {} } }; chosenNation = 'de'; hgSel = 'tiger1'; menuScreen = 'hangar'; mainMenu(); crewModal('tiger1');
    const antes = document.getElementById('crAuto').textContent; document.getElementById('crAuto').click();
    return { todo: todo.l, gasto: 1e6 - todo.x, P, A: A.l, antes, dps: CREW_SK.map(S => crewOf('tiger1').s[S.id] | 0), no: document.getElementById('crAuto').disabled }; });
  expect(r.todo).toEqual([5, 5, 5, 5, 5]); expect(r.gasto).toBe(3800 * 5);
  expect(r.P.x).toBeGreaterThanOrEqual(0); expect(r.P.x).toBeLessThan(150); expect(r.P.l[4], 'el pesado mejora primero la resistencia').toBeGreaterThan(r.P.l[0]);
  expect(r.A, 'el cargador automático no gasta en cargador').toEqual([5, 5, 0, 5, 5]);
  expect(r.antes).toContain('XP'); expect(r.dps).toEqual(r.P.l); expect(r.no).toBe(true);
  sinErrores(errores);
});

// Agua honda: avisa antes, deja 2,5 s para salir y después ahoga el motor.
test('agua honda: aviso y tiempo para salir', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { PROG.train = 0; giveReserves(); startBattle(false, 'costanera', null, true); });
  await page.waitForFunction(() => state === 'deploy' || state === 'play', null, { timeout: 60000 });
  const r = await page.evaluate(() => { if (state !== 'play') doDeploy(); window.requestAnimationFrame = () => 0; let g = null;
    for (let x = -W.bx + 40; x < W.bx - 40 && !g; x += 6) for (let z = -W.bz + 40; z < W.bz - 40 && !g; z += 6) if (W.water - heightAt(x, z) > 1.4) for (let a = 0; a < 6.28; a += .3) { const X = x + Math.sin(a) * 6, Z = z + Math.cos(a) * 6; if (W.water - heightAt(X, Z) < 1.1) { g = [x, z, X, Z, a + Math.PI]; break; } }
    const t = player, pon = (x, z) => { t.pos.set(x, heightAt(x, z), z); t.heading = g[4]; t.speed = 0; }; pon(g[2], g[3]); const seco = aguaAviso(t); pon(g[0], g[1]); t.sinkT = 1; const dentro = aguaAviso(t), sale = canMove(t); t.sinkT = 3; return { d: seco && seco.d > 0, q: dentro.q, sale, tarde: canMove(t) }; });
  expect(r).toEqual({ d: true, q: 4, sale: true, tarde: false });
  sinErrores(errores);
});

// La experiencia es de cada tanque; lo que ya se tenía por nación pasa a los tanques propios y no se pierde, tampoco al juntar dos aparatos.
test('tripulación: experiencia de cada tanque y pase de lo viejo', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => { PROG.train = 0; giveReserves(); PROG.owned = { tiger1: 1, pz4h: 1 }; delete PROG.crewK; PROG.ex = {}; PROG.crews = { de: { x: 500, s: { art: 3, vit: 1 } } };
    const viejo = JSON.parse(JSON.stringify(PROG)), a = [crewLvs('tiger1'), crewLvs('pz4h'), crewLvs('panther')], res = crewX('tiger1'); crewOf('tiger1').x = 100; crewUp('tiger1', 'con'); const queda = [crewOf('tiger1').x, crewRes('pz4h')];
    uso = { tiger1: { t: 300, p: 900 }, pz4h: { t: 100, p: 100 } }; const rep = crewReparto(['tiger1', 'pz4h'], { tiger1: 1, pz4h: 1 }, 500, 80), M = progMerge(PROG, viejo), M2 = progMerge(viejo, PROG);
    return { a, res, queda, rep, m: [M.crewK.tiger1.s.con, M.crews.de.x, M2.crewK.tiger1.s.con, M2.crewK.pz4h.s.art] }; });
  expect(r).toEqual({ a: [[0, 3, 0, 0, 1], [0, 3, 0, 0, 1], [0, 0, 0, 0, 0]], res: 500, queda: [0, 450], rep: [['tiger1', 510], ['pz4h', 70]], m: [1, 450, 1, 3] });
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

// Mientras la nube no contesta se ve el progreso de la cuenta, no el de antes de tenerla (un jugador: «se me reinició la cuenta»).
test('cuenta: al abrir se ve su progreso aunque la nube tarde', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { PROG.train = 0; PROG.stats.battles = 3; giveReserves(); saveProg();   // lo viejo, de antes de la cuenta invisible
    const P = JSON.parse(JSON.stringify(PROG)); P.stats.battles = 35; P.t = Date.now() - 1000; localStorage.setItem('tw2_progress@uno', JSON.stringify(P)); localStorage.setItem('tw2_cta', '1'); });
  await page.reload();
  await page.waitForFunction(() => typeof state !== 'undefined' && state === 'intro', null, { timeout: 90_000 });
  await page.evaluate(() => introEnd());
  expect(await page.evaluate(() => [PROG_KEY, PROG.stats.battles])).toEqual(['tw2_progress@uno', 35]);
  const r = await page.evaluate(async () => { const o = {}, K = Object.keys(VEH).filter(k => !PROG.owned[k] && !VEH[k].support && !VEH[k].static), vieja = JSON.parse(localStorage.getItem('tw2_progress')).stats.battles;
    let remoto = null; window.firebase = { firestore: () => ({ collection: () => ({ doc: () => ({ get: async () => ({ exists: !!remoto, data: () => ({ prog: remoto }) }) }) }), runTransaction: () => Promise.reject(0) }) };
    const entra = async (uid, f) => { const P = JSON.parse(localStorage.getItem('tw2_progress@uno')); f(P); remoto = JSON.stringify(P); await nubeSesion({ uid, isAnonymous: true, providerData: [] }); };
    const t = nube.previa.t;
    PROG.owned[K[0]] = 1; saveProg();                                                                   // se compra uno acá antes de que conteste la nube
    await entra('uno', P => { delete P.owned[K[0]]; P.owned[K[1]] = 1; P.t = t + 500; });               // y otro aparato había comprado otro
    o.junta = [PROG.stats.battles, !!PROG.owned[K[0]], !!PROG.owned[K[1]]];
    await entra('uno', P => { P.stats.battles = 50; P.t = t; }); o.mas = PROG.stats.battles;            // gana siempre el de más batallas
    localStorage.setItem('tw2_sinAnon', '1'); await nubeSesion(null); o.sin = [PROG_KEY, PROG.stats.battles === vieja]; return o; });
  expect(r).toEqual({ junta: [35, true, true], mas: 50, sin: ['tw2_progress', true] });
  // cerró la sesión: no se abre el progreso de la cuenta
  await page.reload();
  await page.waitForFunction(() => typeof state !== 'undefined' && state === 'intro', null, { timeout: 90_000 });
  expect(await page.evaluate(() => PROG_KEY)).toBe('tw2_progress');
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
  // opiniones: quién la mandó, el detalle con la respuesta y el archivo para exportar (sin nombres ni contactos)
  await page.locator('nav button[data-k=opi]').click(); await expect(page.locator('#tb tr[data-f]')).toHaveCount(3);
  await page.locator('#tb button.l').first().click(); await expect(page.locator('#fi .op')).not.toHaveCount(0);
  await page.fill('#fiX', '¡Gracias! Lo miro.'); await page.click('#fiS'); await expect(page.locator('#fiR .op')).toHaveCount(1);
  await page.keyboard.press('Escape'); await expect(page.locator('#fi')).toBeHidden();
  const [baja] = await Promise.all([page.waitForEvent('download'), page.click('#ex')]); const md = require('fs').readFileSync(await baja.path(), 'utf8');
  expect(baja.suggestedFilename()).toMatch(/^opiniones-tarawar-.*\.md$/); expect(md).toContain('> Se me cerró a los 10 minutos'); expect(md).toContain('Jugador 1'); expect(md).not.toContain('@');
  sinErrores(errores);
});

// Panel: las opiniones en otro idioma salen en español con el original debajo (traductor de Chrome, acá uno de mentira).
test('estadísticas: opiniones traducidas al español', async ({ page }) => {
  const errores = []; page.on('pageerror', x => errores.push(x.message));
  await page.addInitScript(() => { window._baj = false;
    window.LanguageDetector = { availability: async () => 'available', create: async () => ({ detect: async t => [{ detectedLanguage: /\bthe\b/.test(t) ? 'en' : 'es', confidence: .9 }] }) };
    window.Translator = { availability: async () => window._baj ? 'available' : 'downloadable', create: async () => { window._baj = true; return { translate: async () => 'Agrandá <el> mapa', destroy() {} }; } }; });
  await page.goto('./panel/?demo=1'); await expect(page.locator('#tb table')).toBeVisible();
  const antes = await page.evaluate(() => { D.opin[0].x = 'Make the <map> bigger'; D.opin[0].lang = 'en'; D.opin[1].lang = 'en'; return D.opin[1].x; });
  await page.locator('nav button[data-k=opi]').click(); await expect(page.locator('#tr')).toBeVisible();
  await page.click('#tr'); await expect(page.locator('#tb .m').first()).toHaveText('Agrandá <el> mapaOriginal en inglés: Make the <map> bigger');
  await expect(page.locator('#tr')).toBeHidden(); await expect(page.locator('#tb .m').nth(1)).toHaveText(antes);   // escrita en español aunque juegue en inglés
  await page.locator('#tb button.l').first().click(); await expect(page.locator('#fi .m').first()).toContainText('Agrandá');
  expect(errores).toEqual([]);
});

// Compu compartida: cada cuenta tiene su ficha, y en el aparato de Sebastián no se marcan como suyas las visitas de otra cuenta.
test('estadísticas: dos cuentas en el mismo aparato', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => { window.firebase = { firestore: { FieldValue: { serverTimestamp: () => 0 } } }; const F = []; CONEX.prueba = (c, i, d) => { if (c === 'fichas') F.push(d); };
    const entra = (uid, mio) => { nube.user = { uid, isAnonymous: false }; superUser.mio = mio; superUser.de = uid; CONEX.cambia(); };
    localStorage.setItem('tw2_super', '1'); superUser.on = true; nube.on = false; nube.busca = false; nube.user = { uid: 'sebasebaseba', isAnonymous: false }; superUser.mio = true; superUser.de = 'sebasebaseba'; conexEmpieza();
    entra('andreaandrea', false); entra('sebasebaseba', true); entra('andreaandrea', false); nube.user = null; superUser.on = false; return F.map(f => [f.d, f.yo, f.nv]); });
  expect(r.map(x => x[1])).toEqual([true, false, true, false]); expect(r.map(x => x[2])).toEqual([1, 1, 2, 2]);
  expect(r[0][0]).toBe(r[2][0]); expect(r[1][0]).toBe(r[3][0]); expect(r[0][0]).not.toBe(r[1][0]);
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
    PROG.stats.wins = PROG.winBase + 7; checkNations(); fin.elige = document.querySelectorAll('#natPick [data-n]').length; document.querySelector('#natPick [data-n="uk"]').click(); fin.siete = nac(); fin.tq3 = Object.keys(PROG.owned).length;   // los 6 de reserva
   
    return { o, fin }; });
  for (const [i, x] of r.o.entries()) expect(x).toEqual({ b: i + 1, yp: i === 2 ? 2000 : 0, pxp: 0, med: 0, pi: 0, txp: 0, adornos: false });
  expect(r.fin).toMatchObject({ nac: ['de'], tq: 2, dos: true, uk: true, dos2: ['ar', 'de'], siete: ['ar', 'de', 'uk'], tq3: 6 });
  sinErrores(errores);
});

// Fin del entrenamiento: dos cajas con un tanque cada una, guardadas hasta que se abren, y los dos en camino en el camión (primeras.js, camion.js).
test('fin del entrenamiento: dos cajas que esperan y dos tanques en el camión', async ({ page }) => {
  const errores = await abrir(page);
  // la marca de las cajas y del camión sobrevive al final de la 3ª batalla (entrada.js deja todo lo demás como estaba)
  await page.evaluate(() => { PROG.train = 1; PROG.stats.battles = 3; PROG.loan = { k: 'pz4h', n: 'de' }; PROG.unlocked.pz4h = PROG.owned.pz4h = 1; chosenNation = 'de'; startBattle(false, 'alamein'); });
  await page.waitForFunction(() => { if (state === 'brief' && $('briefGo')) $('briefGo').click(); if (state === 'deploy') doDeploy(); return ['play', 'lesson'].includes(state); });
  const r = await page.evaluate(() => { state = 'play'; summary(0); return { c: PROG.cajaPend, t: PROG.train, tx: $('trNoCuenta').textContent, pz4h: !!PROG.owned.pz4h }; });
  expect(r.t).toBe(0); expect(r.c.n).toBe('de'); expect(r.c.k.length).toBe(2); expect(r.pz4h).toBe(false); expect(r.tx).toContain('abrí tus cajas');
  // «Continuar» con las cajas sin abrir muestra las cajas, no otra batalla
  await page.evaluate(() => $('again').click()); await page.waitForTimeout(200);
  expect(await page.evaluate(() => [state, $('pGift').style.display])).toEqual(['summary', 'flex']);
  // recargar no las pierde, y vuelven a salir en el menú
  await page.reload(); await page.waitForFunction(() => typeof state !== 'undefined' && (state === 'intro' || state === 'menu')); await page.evaluate(() => { if (state === 'intro') introEnd(); });
  await page.waitForFunction(() => $('pGift').style.display === 'flex');
  await page.evaluate(() => { $('pGift').style.display = 'none'; menuScreen = 'home'; mainMenu(); });
  await page.waitForFunction(() => $('pGift').style.display === 'flex');
  const k = await page.evaluate(() => { const C = [...document.querySelectorAll('#pGift .caja')]; C[0].click(); const una = $('pGift').classList.contains('open'); C[1].click(); const n = [...document.querySelectorAll('#pGift .nm')].map(e => e.textContent), abierta = $('pGift').classList.contains('open');
    const L = [], tr = camionTrae; camionTrae = k => { L.push(k); tr(k); }; $('pGiftOk').click(); return { una, abierta, n, L, caja: PROG.cajaPend, ms: menuScreen, nat: chosenNation }; });
  expect(k).toMatchObject({ una: false, abierta: true, ms: 'hangar', nat: 'de' }); expect(k.caja).toBeUndefined(); expect(k.n.length).toBe(2); expect(k.L).toEqual(r.c.k);
  sinErrores(errores);
});

// Tecla O (ayuda.js): en el entrenamiento, los pasos y lo ya explicado; en batalla, objetivo principal y secundarios sin frenar nada.
test('ayuda: qué tengo que hacer, en el entrenamiento y en batalla', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { PROG.train = 1; PROG.stats.battles = 1; PROG.unlocked.pz4h = PROG.owned.pz4h = 1; chosenNation = 'de'; startBattle(false, 'alamein'); });
  const sale = () => page.waitForFunction(() => { if (state === 'brief' && $('briefGo')) $('briefGo').click(); if (state === 'deploy') doDeploy(); return ['play', 'lesson'].includes(state); });
  await sale(); await page.waitForFunction(() => state === 'lesson'); await page.evaluate(() => pLesOk.click());
  await expect(page.locator('#pasos')).toBeVisible();
  const a = await page.evaluate(() => { const p0 = ayudaPasos().map(p => !!p.ok); selectAmmo(player, 0); playerCrew.caps = 1; return [p0, ayudaPasos().map(p => !!p.ok)]; });
  expect(a).toEqual([[false, false, false, false], [true, true, false, false]]);
  await page.waitForFunction(() => state === 'play'); await page.keyboard.press('o');
  expect(await page.evaluate(() => state)).toBe('lesson');
  await expect(page.locator('#pLesson .ayL summary').first()).toContainText('munición');
  await page.keyboard.press('o'); expect(await page.evaluate(() => state)).toBe('play');
  // batalla común
  await page.evaluate(() => { clearBattle(); PROG.train = 0; PROG.guia = 1; giveReserves(); PROG.stats.battles = 20; startBattle(false, 'alamein'); });
  await sale(); await page.waitForFunction(() => ASALTO.obj[1].length); await page.keyboard.press('o');
  await expect(page.locator('#ayudaB')).toBeVisible(); await expect(page.locator('#ayudaB')).toContainText('La base enemiga'); expect(await page.evaluate(() => state)).toBe('play');
  await page.keyboard.press('o'); await expect(page.locator('#ayudaB')).toBeHidden();
  await page.evaluate(() => { pauseOpen(); }); await expect(page.locator('#pAyuda')).toBeVisible();
  sinErrores(errores);
});

// Cartel «Novedades y eventos» del hangar (fabrica.js): lista de lo que llega, etapas y fabricación en 3D sin dejar cambiado el modelo ni el renderer de las miniaturas.
test('cartel de fábrica: novedades por llegar y cómo se fabrican', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { PROG.train = 0; PROG.guia = 1; giveReserves(); PROG.stats = { battles: 9 }; saveProg(); PROG.llegaPend = {}; menuScreen = 'hangar'; mainMenu(); });
  await expect(page.locator('#fabC')).toContainText('todos contra todos');
  // flechas y botoncitos del cartel
  await page.evaluate(() => document.querySelector('#fabC [data-d="1"]').click()); await expect(page.locator('#fabC')).toContainText('Reyes Magos');
  await page.evaluate(() => document.querySelector('#fabC [data-d="-1"]').click()); await expect(page.locator('#fabC')).toContainText('todos contra todos');
  await page.evaluate(() => { const b = document.querySelectorAll('#fabC [data-i]'); b[b.length - 1].click(); }); await expect(page.locator('#fabC')).toContainText('Panzer IV');
  const pinta = () => page.evaluate(() => { const c = document.querySelector('.fabM canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 404) s.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return s.size; });
  await page.evaluate(() => fabricaVer('p4g', 4)); await expect.poll(pinta).toBeGreaterThan(12);
  await page.evaluate(() => document.querySelectorAll('.fabM [data-e]')[3].click()); await page.waitForTimeout(1500); expect(await pinta()).toBeGreaterThan(8);
  for (const id of ['ffa', 'reyes', 'il', 'ua']) { await page.evaluate(i => fabricaVer(i), id); await page.waitForTimeout(500); await expect.poll(pinta).toBeGreaterThan(8); }
  await page.evaluate(() => $('fabX').click()); await expect(page.locator('.fabM')).toHaveCount(0);
  expect(await page.evaluate(() => [mini.r.autoClear, mini.r.localClippingEnabled, mini.r.domElement.width])).toEqual([true, false, 560]);
  sinErrores(errores);
});

// Reyes Magos (eras/reyes.js): llegan al pesebre, dejan los tres regalos y el hangar vuelve como estaba.
test('Reyes Magos: la animación se ve, se salta y lleva al cartel de fábrica', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { PROG.train = 0; PROG.guia = 1; giveReserves(); PROG.stats = { battles: 9 }; saveProg(); PROG.llegaPend = {}; menuScreen = 'hangar'; mainMenu(); });
  await page.waitForFunction(() => LISTO.fin, null, { timeout: 90_000 });
  expect(await page.evaluate(() => reyesVer())).toBe(true); await page.waitForFunction(() => REYES.S.t > 0);
  expect(await page.evaluate(() => [REYES.S.gente.length, REYES.S.gente.every(g => g.userData.sk && g.userData.sk.isSkinnedMesh)])).toEqual([6, true]);   // los tres Reyes, María, José y el Niño, con el cuerpo de las personas del juego
  for (const [t, txt] of [[12, 'Panzer IV'], [18, 'todos contra todos'], [23, 'nación']]) { await page.evaluate(t => { REYES.S.t = t; }, t); await expect(page.locator('#ryT')).toContainText(txt); }
  await page.evaluate(() => { REYES.S.t = 28; }); await page.locator('#ryF').click(); await expect(page.locator('.fabM')).toHaveCount(1);
  expect(await page.evaluate(() => [REYES.S.on, document.body.classList.contains('reyes'), PROG.reyes])).toEqual([false, false, new Date().getFullYear() + '-' + new Date().getDate()]);
  sinErrores(errores);
});

// Menos geometría en Baja y Media: copas livianas de lejos, terreno de afuera en sectores y aves simples; en Alta todo queda como estaba.
test('rendimiento: Baja dibuja versiones livianas de lejos y Alta no', async ({ page }) => {
  const errores = await abrir(page);
  const mide = q => page.evaluate(q => { gfx = q; buildWorld('normandia'); const l = cullList.filter(c => c.lod && c.lod.m.userData.copa);
    return { copas: l.length, menos: l.every(c => c.lod.m.geometry.attributes.position.count < c.o.geometry.attributes.position.count * .75 && c.lod.m.count === c.o.count), afuera: worldGroup.children.filter(o => o.userData.afuera).length, ave: AVES.geo('cuervo')[1].index.count / 3 }; }, q);
  const b = await mide('baja'); expect(b.copas).toBeGreaterThan(50); expect(b.menos).toBe(true); expect(b.afuera).toBeGreaterThan(15); expect(b.ave).toBeLessThan(1600);
  const a = await mide('alta'); expect(a.copas).toBe(0); expect(a.ave).toBeGreaterThan(2500);
  sinErrores(errores);
});

// Israel (israel.js): no existe hasta su fecha; con ?israel=1 están los ocho tanques, cerrados hasta investigar el Easy Eight, y se puede pelear con ellos.
test('Israel: escondida hasta su fecha, requisito y batalla con el Merkava', async ({ page }) => {
  const errores = await abrir(page, '&israel=1');
  expect(await page.evaluate(() => Object.keys(VEH).filter(k => VEH[k].nation === 'il').length)).toBe(8);
  await page.evaluate(() => { PROG.train = 0; PROG.guia = 1; giveReserves(); saveProg(); });
  expect(await page.evaluate(() => !!natReqLocked('il'))).toBe(true);
  // al abrirse no regala ningún tanque: se compran todos
  expect(await page.evaluate(() => { PROG.unlocked.m4a3e8 = PROG.owned.m4a3e8 = 1; checkReqNations(); return [!!natReqLocked('il'), Object.keys(VEH).filter(k => VEH[k].nation === 'il' && owned(k)).length].join(); })).toBe('false,0');
  await page.evaluate(() => { for (const k in VEH) if (VEH[k].nation === 'il') PROG.owned[k] = 1; chosenNation = 'il'; garRef('il').splice(0, 9, 'merk_il'); hgSel = 'merk_il'; startBattle(false, eraMaps(5)[0]); });
  await page.waitForFunction(() => state === 'brief', null, { timeout: 90_000 }); await page.click('#briefGo'); await page.waitForFunction(() => state === 'deploy');
  await page.evaluate(() => { selKey = 'merk_il'; doDeploy(); }); await page.waitForFunction(() => state === 'play' && player && !player.dead, null, { timeout: 30_000 });
  expect(await page.evaluate(() => player.key)).toBe('merk_il'); await jugar(page, 15);
  sinErrores(errores);
});

// Todos contra todos (ffa.js): cada tripulación con su bando, cajas del avión, final con premio y que no deje nada roto para la batalla común.
test('todos contra todos: bots, cajas, final y vuelta a la batalla normal', async ({ page }) => {
  const errores = await abrir(page, '&ffa=1');
  await page.evaluate(() => { PROG.train = 0; PROG.guia = 1; giveReserves(); PROG.sinT = {}; PROG.stats = { battles: 9 }; saveProg(); menuScreen = 'hangar'; mainMenu(); });
  await expect(page.locator('#ffaB')).toHaveCount(1);
  await page.evaluate(() => $('ffaB').click()); await expect(page.locator('#ffaGo')).toBeVisible({ timeout: 60_000 });
  await page.evaluate(() => $('ffaGo').click()); await page.waitForFunction(() => state === 'play' && player && !player.dead, null, { timeout: 30_000 });
  expect(await page.evaluate(() => [crews.length, new Set(crews.map(c => c.team)).size, zones.length, infantry.length].join())).toBe('12,12,0,0');
  expect(await page.evaluate(() => player.ammoCount[0] <= Math.ceil(player.ammoMax[0] / 2))).toBe(true);
  // el avión tira tres cajas; frenado al lado, la de munición se carga en unos 3 segundos
  const r = await page.evaluate(() => { player.immuneT = 1e6; FFA.avionYa(); let t = 0; while ((FFA.cajas.length < 3 || FFA.cajas.some(k => k.cae)) && t < 60) { updateZones(.05); t += .05; }
    const n = FFA.cajas.length, K = FFA.cajas.find(k => k.tipo === 'mun'); player.pos.x = K.x + 5; player.pos.z = K.z; player.speed = 0; for (let i = 0; i < 80; i++) updateZones(.05);
    return { n, llena: player.ammoCount.join() === player.ammoMax.join(), pts: playerCrew.score }; });
  expect(r.n).toBe(3); expect(r.llena).toBe(true); expect(r.pts).toBeGreaterThan(0);
  await jugar(page, 12);
  await page.evaluate(() => { FFA.t = FFA.C.dura; }); await expect(page.locator('#ffaM')).toBeVisible({ timeout: 60_000 });
  expect(await page.evaluate(() => PROG.ffa.n)).toBe(1); await page.evaluate(() => $('ffaM').click());
  expect(await page.evaluate(() => [FFA.on, curSpecial, document.body.classList.contains('ffa')].join())).toBe('false,,false');
  await page.evaluate(() => startBattle(false, eraMaps(3)[0])); await page.waitForFunction(() => state === 'brief', null, { timeout: 90_000 }); await page.click('#briefGo'); await page.waitForFunction(() => state === 'deploy');
  expect(await page.evaluate(() => zones.length > 0 && crews.every(c => c.team < 2))).toBe(true);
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
  // va con el aparato y el nombre; si las reglas publicadas son las viejas, se manda igual sin eso
  await page.click('#opX2');
  const v = await page.evaluate(async () => { localStorage.tw2_cxD = 'a'.repeat(24); netName = 'Tincho'; const o = [], ref = { get: () => Promise.resolve({ exists: true, data: () => ({ m: [{ x: '<b>¡Ya está!</b>', q: 'más mapas', t: 5 }] }) }), set: () => Promise.resolve() };
    const fs = () => ({ collection: c => ({ doc: () => c === 'respuestas' ? ref : { get: () => Promise.reject(new Error('prueba')), set: () => Promise.resolve() }, add: d => { o.push({ ...d }); return 'd' in d && o.length < 2 ? Promise.reject({ code: 'permission-denied' }) : Promise.resolve(); } }) }); fs.FieldValue = { serverTimestamp: () => 0 }; window.firebase = { firestore: fs };
    await mandarInforme('x'); const viejo = o.length; darOpinion('menu'); document.getElementById('opT').value = 'otra'; const n0 = Date.now; Date.now = () => n0() + 60000; document.getElementById('opS').click(); await new Promise(r => setTimeout(r, 200)); Date.now = n0; document.getElementById('opX2').click();
    return { viejo, o, n: await opinionRespuestas(true) }; });
  expect(v.viejo).toBe(2); expect(v.o[1].d).toBeUndefined(); expect(v.o.at(-1)).toMatchObject({ x: 'otra', d: 'a'.repeat(24), u: 'Tincho' }); expect(v.n).toBe(1);
  // la respuesta de Sebastián se muestra en el hangar una sola vez, como texto
  await expect(page.locator('#opRes .x')).toHaveText('<b>¡Ya está!</b>', { timeout: 20_000 });
  if (process.env.FOTO) await page.screenshot({ path: process.env.FOTO });
  await page.keyboard.press('Escape'); await expect(page.locator('#opRes')).toHaveCount(0);
  expect(await page.evaluate(() => opinionRespuestas(true))).toBe(0);
  sinErrores(errores);
});

// Nombre único (js/nombre.js): se pide al que no tiene, avisa si está ocupado, sin distinguir tildes ni mayúsculas, y al cambiarlo suelta el viejo.
test('nombre de jugador: único y pedido en el hangar', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(async () => { const o = {}, B = { yagua: { u: 'Yaguá', o: 'otro' } }, espera = ms => new Promise(r => setTimeout(r, ms));
    const doc = k => ({ k, get: async () => ({ exists: !!B[k], data: () => B[k] }), delete: async () => { delete B[k]; } }); NOMBRE.base = () => ({ doc }); NOMBRE.tx = f => f({ get: d => d.get(), set: (d, v) => { B[d.k] = v; }, delete: d => { delete B[d.k]; } });
    if (typeof firebase === 'undefined') window.firebase = {}; firebase.firestore = Object.assign(() => ({}), { FieldValue: { serverTimestamp: () => 0 } }); nubeSubir = () => {}; netName = ''; delete PROG.nom; PROG.train = 0; PROG.guia = 1; giveReserves(); PROG.stats = { battles: 3 }; nube.on = nube.ok = true; nube.user = { uid: 'yo', isAnonymous: false, emailVerified: true };
    await NOMBRE.repasa(); o.falta = NOMBRE.estado; NOMBRE.pedir(); const q = s => document.querySelector('#nomB ' + s), manda = async v => { q('input').value = v; q('form').requestSubmit(); await espera(60); };
    await manda('YAGUA'); o.ocupado = !!q('.g button') && netName === ''; await manda('a!'); o.corto = !!q('.e').textContent; await manda('Ñandú 7'); o.cerro = !q('.c'); o.nom = [netName, PROG.nom, B.nandu7.o, localStorage['tw-name']];
    NOMBRE.pedir(); await manda('Tincho'); o.suelta = [Object.keys(B).sort().join(), netName]; o.junta = progMerge({ v: 1, owned: {}, unlocked: {} }, PROG).nom; PROG.nom = netName = 'Yaguá'; nube.user = { uid: 'yo2', isAnonymous: true }; await NOMBRE.repasa(); o.repetido = NOMBRE.estado; nube.on = nube.ok = false; nube.user = null; return o; });
  expect(r).toEqual({ falta: 'falta', ocupado: true, corto: true, cerro: true, nom: ['Ñandú 7', 'Ñandú 7', 'yo', 'Ñandú 7'], suelta: ['tincho,yagua', 'Tincho'], junta: 'Tincho', repetido: 'ocupado' });
  sinErrores(errores);
});

// Ajustes (js/ajustes.js): desplegables en columnas, silencio y el aviso de lentitud que hace la prueba y la manda.
test('ajustes: desplegables, silencio y aviso de lentitud', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(async () => {
    PROG.train = 0; PROG.guia = 1; giveReserves(); PROG.stats = { battles: 9 }; menuScreen = 'settings'; mainMenu();
    const G = () => [...document.querySelectorAll('#panel .ajG')], de = id => G().find(d => d.dataset.id === id), o = {};
    o.cols = document.querySelectorAll('.ajC>div').length; o.abiertos = G().filter(d => d.open).map(d => d.dataset.id).sort(); o.sueltos = document.querySelectorAll('.settings>h2').length; o.pasto = !!de('gfxR').querySelector('#pastoR');
    { const n = [...document.querySelectorAll('.ajC')[0].children].map(c => c.children.length); o.parejo = Math.max(...n) === Math.min(...n); superUser.on = true; renderSettings(); o.panel = document.getElementById('ajMas').textContent.includes('Panel y opiniones'); superUser.on = false; renderSettings(); }
    o.pie = [...document.querySelectorAll('.ajF>button')].map(b => b.id).includes('back');
    de('teclas').querySelector('summary').click(); await new Promise(r => setTimeout(r, 50)); document.querySelector('.kb').click(); o.sigue = de('teclas').open && !!document.querySelector('.kb.cap');   // al redibujar queda abierto
    initAudio(); const v = volMaster; document.getElementById('muB').click(); o.mudo = [MUDO, MUTE.gain.value, localStorage.tw2_mudo, volMaster === v]; document.getElementById('muB').click(); o.suena = [MUDO, MUTE.gain.value];
    PRUEBA.correr = x => { o.correr = x; return Promise.resolve({}); }; lentoVer({ f: 21 }); o.txt = document.getElementById('lento').textContent.includes('21'); document.querySelector('#lento [data-s]').click(); await new Promise(r => setTimeout(r, 50));
    o.cerro = !document.getElementById('lento'); o.env = JSON.parse(localStorage.tw2_lento).env > 0; return o; });
  expect(r).toMatchObject({ cols: 4, parejo: true, panel: true, abiertos: ['gfxR', 'volR'], sueltos: 0, pasto: true, pie: true, sigue: true, mudo: [true, 0, '1', true], suena: [false, 1], correr: { mandar: 1 }, txt: true, cerro: true, env: true });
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

// Latido: el que arma el mapa o está trabado no se fue (16-online.js); el que pierde el enlace sale a los 10 s y, si vuelve, recupera su lugar.
test('latido: espera al que carga, no cuenta la traba propia y el que vuelve recupera su lugar', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { PROG.train = 0; giveReserves(); chosenMap = 'rand';
    Object.assign(net, { on: true, host: true, guest: false, conns: [], code: 'ABCDE', name: 'Ana', quick: true, mode: 'vs', o: 0, peer: { id: 'yo', destroy() {}, off() {}, on() {} } }); startBattle(false); });
  await page.waitForFunction(() => battleOn(), null, { timeout: 90_000 });
  const r = await page.evaluate(() => {
    const entra = (i, ice) => { const c = { peer: 'p' + i, open: true, env: [], h: {}, peerConnection: { iceConnectionState: ice }, on(e, f) { this.h[e] = f; }, send(d) { this.env.push(d.t); }, close() {} }; hostAccept(c); c.h.data({ t: 'hi', name: 'J' + i, nation: 'us', garage: [] }); return c; };
    const sigue = (c, calla, traba = 0) => { const T = performance.now(); c.lastT = T - calla; latT = T - 2000 - traba; latido(); return net.conns.includes(c); };
    const a = entra('a', 'connected'), b = entra('b', 'disconnected'), o = {};
    o.trabado = sigue(a, 20000); a.h.data({ t: 'carga' }); o.carga = sigue(a, 40000); a.h.data({ t: 'listo' });
    o.propia = sigue(b, 15000, 13000); o.muerto9 = sigue(b, 9000); const lugar = b.crew; o.muerto11 = sigue(b, 11000); o.ia = /\(IA\)/.test(lugar.name);
    const b2 = entra('b', 'connected'); o.vuelve = b2.crew === lugar && lugar.name === 'Jb';
    const b3 = entra('b', 'connected'); o.doble = b3.crew === lugar && lugar.name === 'Jb' && !net.conns.includes(b2);   // la conexión vieja todavía figuraba
    o.colgado = sigue(a, 31000); b3.h.data({ t: 'bye' }); o.chau = net.conns.includes(b3); return o; });
  expect(r).toEqual({ trabado: true, carga: true, propia: true, muerto9: true, muerto11: false, ia: true, vuelve: true, doble: true, colgado: false, chau: false });
  sinErrores(errores);
});

// Abrams y Leopard 2A4: tanques comunes. Se investigan después del principal anterior y la primera salida es gratis.
test('Abrams y Leopard 2A4: mismas reglas que los demás', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => { const o = {}; o.req = [reqOf('abrams'), VEH[reqOf('leo2a4')].cls];
    for (const k of vehLine('us')) if (k !== 'abrams' && k !== 'm60a3') PROG.unlocked[k] = 1; delete PROG.unlocked.abrams; delete PROG.unlocked.m60a3; delete PROG.rp.abrams;
    o.sin = canResearch('abrams'); PROG.rp.abrams = 50; o.empezado = canResearch('abrams'); delete PROG.rp.abrams; PROG.unlocked.m60a3 = 1; o.con = canResearch('abrams');
    const c = { isPlayer: true, lineup: ['abrams', 'leo2a4', 'abr_ale'], uses: {}, sp: 0, spawns: 0 }; o.gratis = c.lineup.map(k => costOf(c, k)); o.sale = c.lineup.every(k => available(c, k));
    c.spawns = 1; c.uses.abrams = 1; c.sp = 1000; o.vuelve = [costOf(c, 'abrams'), available(c, 'abrams'), costOf(c, 'm60a3'), usesLim(c, 'abrams') === usesLim(c, 'm60a3')]; return o; });
  expect(r).toEqual({ req: ['m60a3', 'principal'], sin: false, empezado: true, con: true, gratis: [0, 0, 0], sale: true, vuelve: [315, true, 210, true] });
  sinErrores(errores);
});

// Abrams «AJRM»: no se regala; sale en la ruleta, una sola vez, y al que lo tenía regalado se le saca.
test('AJRM: solo en la ruleta', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => { const o = {}, K = 'abr_ale', P = RULETA.POOL.find(p => p.make(1).ajrm); PROG.train = 0; delete PROG.lockN; giveReserves(); saveProg(); loadProg(); o.nuevo = owned(K);
    PROG.owned[K] = PROG.unlocked[K] = 1; PROG.garage.ar = [K]; PROG.mods = { ...PROG.mods, [K]: { x: 1 } }; saveProg(); loadProg(); o.viejo = [owned(K), garRef('ar').includes(K), garRef('ar').length > 0, !!PROG.mods[K]];
    o.puede = P.ok(); PROG.lockN = 2; PROG.openN = ['de']; o.cerrada = P.ok(); delete PROG.lockN; RULETA.give(P.make(1), 0); saveProg(); loadProg(); o.gano = [owned(K), trained(K), P.ok()];
    const otro = { unlocked: {}, owned: {}, rp: {} }; o.nube = [progMerge(otro, PROG).ajrmR, progMerge(PROG, otro).ajrmR]; return o; });
  expect(r).toEqual({ nuevo: false, viejo: [false, false, true, true], puede: true, cerrada: false, gano: [true, false, false], nube: [1, 1] });
  sinErrores(errores);
});

// Fluidez automática: primero el detalle de lejos y las sombras; la resolución tiene piso, se recupera y avisa una sola vez.
test('fluidez automática: no deja la pantalla borrosa', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => { const o = {}, baja = q => { gfx = q; applyGfx(); let f = 20, n = 1e6, L = []; for (let i = 0; i < 12; i++) { f *= 1.06; if (f > 40) f = 20; L.push(fluidezPrueba(f, .2, n += 2000)); } return L; };
    const m = baja('media'); o.primero = m.slice(0, 2).map(x => [x[0], x[1]]); o.media = Math.min(...m.map(x => x[2])); o.baja = Math.min(...baja('baja').map(x => x[2]));
    baja('media'); let n = 2e6; for (let i = 0; i < 40; i++) fluidezPrueba(55, .2, n += 2000); o.vuelve = fluidezPrueba(55, .2, n += 2000); return o; });
  expect(r).toEqual({ primero: [[0, 1], [0, 2]], media: .76, baja: .66, vuelve: [0, 0, 1] });
  sinErrores(errores);
});

// Aviones de la 2ª Guerra y Pucará: tiros grabados, no el zumbido de gatling; mientras se sigue tirando es una sola ráfaga.
test('sonido de las armas de los aviones: cada uno con las suyas', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => initAudio()); await page.waitForFunction(() => SFX.m2quad && SFX.m2quad.length && SFX.gau8.length && SFX.m2tail.length, null, { timeout: 30_000 });
  const r = await page.evaluate(() => { const p = camera.position.clone(), L = [], _a = avionTira, e0 = W.era, k = {}; avionTira = window.avionTira = (...a) => { const v = _a(...a); L.push([a[2], v.src.length]); return v; };
    const o = {}; W.era = 3; for (const n of ['us', 'uk', 'ru', 'de', 'it', 'ar']) gau8Sound(p, .2, n); gau8Sound(p, .2);
    W.era = 5; gau8Sound(p, .2, 'us'); gau8Sound(p, .2); gau8Sound(p, .2, 'ar'); W.era = e0; o.L = L; const a = _a(p, .5, 'us', k), b = _a(p, .5, 'us', k); o.una = a === b; a.stop(); return o; });
  expect(r).toEqual({ L: [['us', 2], ['uk', 2], ['ru', 1], ['de', 1], ['it', 1], ['ar', 1], ['us', 2], ['pucara', 2]], una: true });
  sinErrores(errores);
});

// Tripulación: solo la traen los de reserva, también al juntar el progreso de dos aparatos y en los tanques regalados.
test('tanque nuevo sin tripulación: también al juntar dos aparatos y en los regalados', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => { PROG.train = 0; giveReserves(); const de = o => ({ unlocked: {}, owned: {}, rp: {}, ...o });
    const viejo = de({ owned: { pz3j: 1 } }), sin = de({ owned: { pz3j: 1, tiger1: 1 }, sinT: { tiger1: 1 } }), con = de({ owned: { tiger1: 1 }, sinT: {} }), T = (a, b) => !!progMerge(a, b).sinT.tiger1;
    delete PROG.owned.ajrm; const K = Object.keys(VEH).find(k => /AJRM/.test(VEH[k].label)); delete PROG.lockN; ajrmGana();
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
    PROG.stats.wins = PROG.winBase + 7; checkNations(); document.getElementById('natOk').click(); document.querySelector('#natPick [data-n="fr"]').click(); o.nac = mios(); return o; });
  expect(r).toMatchObject({ k: 'mk4m', era: 1, mapa: 1, fin: ['mk1', 'mk4m'], res: [true, true, 0], sigue: 1, ww2: true });
  expect(r.gar.slice().sort()).toEqual(['mk1', 'mk4m']);
  expect(r.nac).toEqual(expect.arrayContaining(['mk1', 'mk4m', 'ft17', 'schneider'])); expect(r.nac.length).toBe(6);
  sinErrores(errores);
});

// Rama «Apoyos» por niveles (30/12/2026): se elige qué investigar, se compra en orden y cambia lo que se arma. Al que ya jugaba no se le saca nada.
test('apoyos: niveles, se investigan, se compran y se arman en el punto', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => { LISTO.on = false; PROG.train = 0; PROG.stats.battles = 9; giveReserves(); PROG.txp = { pz3j: 500 }; delete PROG.apV; delete PROG.ap; delete PROG.apn; PROG.yp = 20000; const o = {}, pt = n => apDe(n).r.pt || [1, 1, 0];
    o.nuevo = [apNiv('de', 'pt'), apNiv('de', 'rs'), apNiv('uk', 'pt')];
    const viejo = (v, d, c, x) => { delete PROG.apn; PROG.apV = v; PROG.ap = { fr: { x, d, o: c } }; return apDe('fr') && pt('fr').slice(); };
    o.v2 = viejo(2, { mg: 1, cn: 1, aa: 1 }, { mg: 1, cn: 1 }, 40); o.v1 = viejo(1, { mg: 1, cn: 1 }, { mg: 1, cn: 1 }, 0); o.v2x = viejo(2, { mg: 1 }, {}, 6900);
    delete PROG.ap; delete PROG.apn; addRP('uk', 2600); o.inv = [apListo('uk').id, apListo('uk').nv, apDe('uk').r.pt[2], apCompra('uk', 'rs'), apCompra('uk', 'pt'), apCompra('uk', 'pt'), apNiv('uk', 'pt'), PROG.yp];
    o.elige = apElige('uk', 'ar'); addRP('uk', 7600); o.ar = [apInv('uk', 'ar'), apDe('uk').r.ar[2], apDe('uk').r.pt[2]];
    const b = JSON.parse(JSON.stringify(PROG)); b.apn.uk.r.rs = [3, 2, 10]; b.apn.uk.r.ar = [2, 2, 5]; const m = progMerge(PROG, b); o.junta = [m.apn.uk.r.rs, m.apn.uk.r.ar, m.apV];
    const B = apBits('uk'); o.red = [apLee(B, 'pt'), apLee(B, 'ar'), apLee(7, 'pt'), apLee(3, 'pt'), apLee(7, 'rs'), apLee(null, 'pt')];
    delete PROG.apn; chosenNation = 'uk'; curEra = 3; net.quick = false; startBattle(false, 'normandia'); return o; });
  expect(r).toEqual({ nuevo: [4, 1, 1], v2: [4, 3, 40], v1: [4, 4, 0], v2x: [2, 1, 4999], inv: ['pt', 2, 100, false, true, false, 2, 16000], elige: true, ar: [3, 100, 100], junta: [[3, 2, 10], [3, 2, 100], 3], red: [2, 1, 4, 3, 1, 4] });
  const f = await page.evaluate(() => { curSpecial = null; const q = (Z, t) => { fortifyZone(Z, t); const F = Z.fort; const o = [F.mount, F.gun, F.aa, F.gun2, F.rf].map(v => v ? 1 : 0).join(''); Z.fort = null; return o; }, o = {}, pt = v => { apDe('uk').r.pt = [v, v, 0]; };
    for (let i = 0; i < 30; i++) updRefuerzos(1 / 30);
    if (!crews.some(c => c.isPlayer)) { const c = newCrew('Vos', 0, 'uk', true); crews.push(c); }
    for (const v of [1, 2, 3, 4, 5]) { pt(v); o[v] = q(zones[0], 0); if (v % 2) o['b' + v] = q(zones[1], 1); } fortifyZone(zones[0], 0); pt(1); fortifyZone(zones[1], 0); for (let i = 0; i < 60; i++) updRefuerzos(1 / 30);
    return o; });
  expect(f).toEqual({ 1: '00001', b1: '10001', 2: '10001', 3: '11001', b3: '11001', 4: '11101', 5: '11111', b5: '11111' });
  const t = await page.evaluate(() => { state = 'play'; summary._done = false; delete PROG.apn; const c = crews.find(c => c.isPlayer); c.uses = { [garageOf('uk')[0]]: 1 }; finish(0); state = 'summary'; summary(0); const R = apDe('uk').r.pt; return [document.querySelectorAll('.apR').length, R[0] > 1 || R[2] > 0]; });
  expect(t).toEqual([1, true]);
  sinErrores(errores);
});

// Artillería y aviones por nivel: cantidad, calibre, resistencia y espera
test('apoyos: artillería y aviones según el nivel', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { LISTO.on = false; PROG.train = 0; PROG.stats.battles = 9; giveReserves(); chosenNation = 'uk'; curEra = 3; net.quick = false; startBattle(false, 'normandia'); });
  const r = await page.evaluate(() => { curSpecial = null; const c = newCrew('Vos', 0, 'uk', true), o = {}; crews.push(c); playerCrew = c; state = 'play'; for (const t of tanks.slice()) removeTank(t);
    const s = W.sp[0][0], p = findSpawnPos({ x: s.x, z: s.z }), k = garageOf('uk')[0], t = makeTank(c, k, p.x, p.z, 0), Q = zones[1], pt = new THREE.Vector3(Q.x, heightAt(Q.x, Q.z), Q.z); c.tank = t; player = t; t.isPlayer = true; t.key = null; arty.length = 0;
    for (const v of [1, 3, 4, 5]) { for (const a of ['ar', 'cz', 'bm']) { apDe('uk').r[a] = [v, v, 0]; } c.sp = 9999; c.artyCD = c.cazaCD = c.airCD = 0; arty.length = 0; supQ.length = 0; planes.length = 0;
      const ar = callArtillery(t, pt); ARTILLERO.cierra(); const n = arty.length, g = arty.filter(a => a.g).length, cd = Math.round(c.artyCD); arty.length = 0;
      const av = [0, 1].map(b => { const P = PILOTO.nuevo(t, pt, new THREE.Vector3(0, 0, 1), 0, null, !!b); const q = [P.pil.max, Math.round(P.hp)]; scene.remove(P.g); if (P.snd) P.snd.stop(); return q; }); planes.length = 0; t._ak = 'caza'; callAirstrike(t, pt); const cz = Math.round(c.cazaCD); supQ.length = 0; t._ak = null;
      o[v] = [ar, n, g, cd, ...av, cz]; } return o; });
  expect(r).toEqual({ 1: [true, 8, 0, 45, [8, 90], [6, 130], 60], 3: [true, 10, 0, 45, [10, 122], [7, 176], 60], 4: [true, 11, 0, 34, [10, 122], [7, 176], 45], 5: [true, 12, 12, 34, [12, 122], [8, 176], 45] });
  sinErrores(errores);
});

// Mapas modernos (30/12/2026): los puntos también se fortifican, con piezas de la época, fuera de la calle, y tiran
test('apoyos en los mapas modernos: se arman fuera de la calle y tiran', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => { LISTO.on = false; PROG.train = 0; PROG.stats.battles = 9; giveReserves(); chosenNation = 'ar'; PROG.apV = 3; PROG.apn = { ar: { s: 'pt', r: { pt: [4, 4, 0] } } };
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

// Rescate por niveles (30/12/2026): taller más rápido, grúa más dura desde el 3 y humo desde el 4; el 1 es el de siempre
test('apoyos: rescate por niveles', async ({ page }) => {
  test.setTimeout(300_000);
  const errores = await abrir(page);
  await page.evaluate(() => { LISTO.on = false; PROG.train = 0; PROG.stats.battles = 9; giveReserves(); PROG.txp = { pz3j: 500 }; delete PROG.apV; chosenNation = 'uk'; curEra = 3; net.quick = false; startBattle(false, 'normandia'); });
  const r = await page.evaluate(() => { const o = {}; curSpecial = null; const c = newCrew('Vos', 0, 'uk', true); crews.push(c); state = 'play';
    const una = v => { apDe('uk').r.rs = [v, v, 0]; for (const t of tanks.slice()) if (t.T.support || t.crew === c) { t.crew.out = t.crew !== c; removeTank(t); } smokes.length = 0;
      const k = garageOf('uk')[0], s = W.sp[0][0], p = findSpawnPos({ x: s.x, z: s.z }), t = makeTank(c, k, p.x, p.z, 0); c.tank = t; t.immuneT = 0; t.grave = true; t.mod.engine = 0; const ok = rescate.rescue(t), rv = tanks.find(q => q.rescue && q.rescue.tgt === t);
      if (!ok || !rv) return ['sin rescate', ok]; const vit = rv.vitK || 1, mot = rv.mod.engine; rv.pos.set(t.pos.x + 6, t.pos.y, t.pos.z); let max = 0, humo = 0;
      for (let i = 0; i < 2400 && !max; i++) { now += 1 / 20; updateAI(rv, 1 / 20); humo = Math.max(humo, smokes.length); if (rv.rescue.phase === 'tow') { rv.pos.x = rv.rescue.shop.x; rv.pos.z = rv.rescue.shop.z; } if (t.shop) max = t.shop.max; }
      rv.dead = true; return [vit, mot, humo, max]; };
    for (const v of [1, 2, 4, 5]) o[v] = una(v); return o; });
  expect(r).toEqual({ 1: [1, 100, 0, 25], 2: [1, 100, 0, 21], 4: [1 / 1.5, 150, 2, 15], 5: [.5, 200, 2, 12] });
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

test('hangar: barra de abajo con tus tanques, la raya y lo que sigue', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => {
    PROG.train = 0; PROG.guia = 1; giveReserves(); PROG.stats = { battles: 9 };
    for (const k in VEH) if (VEH[k].nation === 'ar' && !['tam', 'patagon', 'tam2c'].includes(k)) PROG.owned[k] = PROG.unlocked[k] = 1;
    PROG.unlocked.tam = 1; PROG.target.ar = 'patagon'; PROG.slotN = { ar: 4 }; PROG.sinT = {}; saveProg(); PROG.llegaPend = {};
    const g = garRef('ar'); g.length = 0; g.push('nahuel', 'vctp', 'sk105'); chosenNation = 'ar'; hgSel = null; menuScreen = 'hangar'; mainMenu();
    const L = () => [...document.querySelectorAll('.hgRow>*')].map(e => e.dataset.k || (e.id === 'slBuy' ? 'comprar' : e.className.includes('vac') ? 'libre' : /cerr|nada/.test(e.className) ? 'nada' : '|')), o = {};
    o.a = L(); o.viejo = document.querySelectorAll('.hgSl,#hgEp').length; o.btns = ['hgCh', 'hgTree', 'hgAp'].every(i => document.querySelector('.hgRank .btns #' + i));
    document.querySelector('.hgc[data-k=tam]').click(); o.sel = [hgSel, document.querySelector('.hgc.sel').dataset.k, !!document.getElementById('hgBuy')];
    document.querySelector('[data-libre]').click(); o.arbol = arbolHangar.abierto(); arbolHangar.cerrar();
    hgSel = 'tam2c'; renderHangar(); o.b = L(); return o; });
  expect(r).toEqual({ a: ['nahuel', 'vctp', 'sk105', 'libre', 'comprar', '|', 'tam', 'patagon', 'tam2c'], viejo: 0, btns: true, sel: ['tam', 'tam', true], arbol: 'ar', b: ['nahuel', 'vctp', 'sk105', 'libre', 'comprar', '|', 'tam2c', 'tam', 'patagon'] });
  sinErrores(errores);
});

// La flechita abre el árbol; la bandera solo cambia de nación (31/12/2026, pedido de Sebastián)
test('hangar: la bandera cambia de nación y la flechita abre el árbol', async ({ page }) => {
  const errores = await abrir(page);
  const r = await page.evaluate(() => {
    PROG.train = 0; PROG.guia = 1; giveReserves(); for (const n of ['ar', 'us', 'de']) (PROG.nat = PROG.nat || {})[n] = 1; PROG.stats = { battles: 9 }; chosenNation = 'ar'; hgSel = null; menuScreen = 'hangar'; mainMenu();
    const o = [], q = s => document.querySelector(s), b = [...document.querySelectorAll('.hgN[data-n]:not(.sel)')].find(b => !b.classList.contains('lock') && !b.querySelector('svg')) || q('.hgN[data-n=us]');
    const n = b.dataset.n; b.click(); o.push(chosenNation === n, !!arbolHangar.abierto(), q('.hgRow').children.length); q('.hgN.sel .arFl').click(); o.push(arbolHangar.abierto() === n); q('.hgN.sel .arFl').click(); o.push(!!arbolHangar.abierto()); return o; });
  expect(r).toEqual([true, false, 9, true, false]);
  sinErrores(errores);
});

// La nuke se pilota (31/12/2026): se suelta solo en el medio del mapa, se puede derribar y la siguiente cuesta más
test('nuke pilotada: medio del mapa, derribo y precio', async ({ page }) => {
  test.setTimeout(300_000);
  const errores = await abrir(page);
  await page.evaluate(() => { LISTO.on = false; PROG.train = 0; PROG.stats.battles = 9; giveReserves(); startBattle(false, 'puente'); });
  await page.waitForFunction(() => state === 'brief', null, { timeout: 60000 });
  await page.evaluate(() => document.getElementById('briefGo').click());
  await page.waitForFunction(() => state !== 'brief');
  const r = await page.evaluate(async () => { const o = {}; if (state !== 'play') doDeploy(); window.requestAnimationFrame = () => 0; renderer.render = () => {}; APCINE.ok = () => false; updateAI = () => {}; updateAA = () => {}; player.immuneT = 1e6;
    const c = playerCrew, vuela = async f => { for (let k = 0; k < 2400 && nuke && !nuke.hit; k++) { frame(.04); if (f()) break; if (k % 50 === 0) await new Promise(r => setTimeout(r, 0)); } };
    c.sp = 5000; window.aCubierto = () => false; o.vista = callNuke(player); window.aCubierto = () => true; o.pide = callNuke(player); o.sp = c.sp;
    const m = [0, 1].map(t => W.sp[t].reduce((a, q) => a + q.x / W.sp[t].length, 0)); o.medio = Math.abs(nuke.p.x - (m[0] + m[1]) / 2) < 261;
    let lejos = 0; await vuela(() => { if (PILOTO.S && nuke.plane.P) { mouseDown = true; lejos++; return lejos > 40; } }); mouseDown = false; o.lejos = [!!PILOTO.S, nuke.plane.dropped];
    const P = nuke.plane.P; for (let i = 0; i < 40 && nuke; i++) { wplaneHit(P, 59, player); frame(.04); } o.cae = [!!nuke, c.nkF, nukeCost(c), tickets[1] > 0, state];
    for (let i = 0; i < 200; i++) frame(.04);
    c.sp = 5000; o.otra = callNuke(player); o.sp2 = c.sp; await vuela(() => { if (PILOTO.S && nuke.plane.P) { pauseOpen(); return true; } }); o.esc = [PILOTO.on, nuke.plane.P.pil.aut]; await vuela(() => false); for (let i = 0; i < 60; i++) frame(.05);
    o.fin = [!!(nuke && nuke.hit), tickets[1]]; return o; });
  expect(r).toEqual({ vista: false, pide: true, sp: 3000, medio: true, lejos: [true, false], cae: [false, 1, 2500, true, 'play'], otra: true, sp2: 2500, esc: [false, true], fin: [true, 0] });
  sinErrores(errores);
});

// Memoria: cada batalla dejaba unos 250 MB sin soltar y el navegador terminaba cerrando la pestaña (limpieza.js). También la caja negra de los cierres.
test('memoria: el mapa y los tanques de la batalla anterior se sueltan', async ({ page }) => {
  await page.addInitScript(() => { if (!sessionStorage.cj) { sessionStorage.cj = 1; localStorage.setItem('tw2_caja', JSON.stringify({ f: Date.now() - 60000, m: 'centro', q: 'media', min: 5, n: 8, mb: 1900, pl: 0 })); } });
  const errores = await abrir(page);
  expect(await page.evaluate(() => LIMPIEZA.cortes().join())).toContain('minuto 5 de la batalla 8');
  const vuelta = async () => {
    await page.evaluate(() => startBattle(true, 'centro'));
    await page.waitForFunction(() => state === 'brief', null, { timeout: 90_000 });
    await page.click('#briefGo');
    await page.waitForFunction(() => state === 'spectate');
    return page.evaluate(async () => { await new Promise(r => setTimeout(r, 1500)); for (let i = 0; i < 4; i++) frame(.04); const en = renderer.info.memory.geometries;
      clearBattle(); mainMenu(); for (let i = 0; i < 4; i++) frame(.04); return [en, renderer.info.memory.geometries]; });
  };
  const a = await vuelta(), b = await vuelta(), c = await vuelta();
  expect(a[0], 'no se dibujó la batalla').toBeGreaterThan(300);
  expect(c[1], `geometrías en la placa al volver al menú: ${a[1]}, ${b[1]}, ${c[1]}`).toBeLessThan(b[1] + 350);
  expect(await page.evaluate(() => LIMPIEZA.on), 'la limpieza se apagó por un error').toBe(true);
  sinErrores(errores);
});

// Munición recomendada (municion.js, despliegue.js): el botón reparte la carga entera y la ventana con la animación se abre desde el despliegue.
test('despliegue: munición recomendada y ventana con la animación', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => startMission('alamhalfa'));
  await page.waitForFunction(() => state === 'brief', null, { timeout: 90_000 });
  await page.click('#briefGo');
  await page.waitForFunction(() => state === 'deploy');
  await page.click('[data-rec]');
  const r = await page.evaluate(() => { const R = ammoRecomienda(selKey), c = PROG.load[selKey], V = VEH[selKey]; return { igual: c.join() === R.cnt.join(), suma: c.reduce((a, b) => a + b, 0), marcado: !!document.querySelector('[data-rec].on'),
    // todos los tanques: carga completa, sin negativos y nada de lo que está sin investigar
    mal: Object.keys(VEH).filter(k => VEH[k].ammo && VEH[k].ammo.length && VEH[k].armor && !VEH[k].static).filter(k => { const q = ammoRecomienda(k).cnt; return q.some((n, i) => !(n >= 0) || (n > 0 && !ammoUnlocked(k, i))) || !(q.reduce((a, b) => a + b, 0) > 0); }) }; });
  expect(r.igual && r.marcado && r.suma > 0, JSON.stringify(r)).toBe(true); expect(r.mal).toEqual([]);
  await page.click('.dpAll');
  await expect(page.locator('#amFloat #amA')).toBeVisible();
  await page.locator('#amFloat #amEs button').nth(1).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#amFloat')).toBeHidden();
  expect(await page.evaluate(() => state)).toBe('deploy');
  sinErrores(errores);
});

// Cámara de muerte: no se corta con la tecla repetida, el recuadro es solo del que te mató, no tiembla con una casa en el medio y al terminar no queda nada encima.
test('cámara de muerte: casos que fallaban', async ({ page }) => {
  const errores = await abrir(page);
  await page.evaluate(() => startMission('alamhalfa'));
  await page.waitForFunction(() => state === 'brief', null, { timeout: 90_000 });
  await page.click('#briefGo');
  await page.waitForFunction(() => state === 'deploy');
  await page.evaluate(() => { if (!selKey || !available(playerCrew, selKey)) selKey = playerCrew.lineup.find(k => available(playerCrew, k)); doDeploy(); });
  await page.waitForFunction(() => state === 'play' && player && !player.dead, null, { timeout: 30_000 });
  const r = await page.evaluate(() => {
    frame = () => {};                                          // se corre a mano, sin dibujar
    const o = {}, E = tanks.filter(t => t.team === 1 && !t.dead && !t.T.static), A = E[0], B = E[1], p = player;
    B.pos.set(p.pos.x + 120, 0, p.pos.z); B.pos.y = heightAt(B.pos.x, B.pos.z); B.root.position.copy(B.pos);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4, 8, 40), new THREE.MeshBasicMaterial()); wall.position.set(p.pos.x + 105, p.pos.y + 4, p.pos.z); wall.updateMatrixWorld(true); houseMeshes.push(wall);
    const col = colliders.find(c => c.userData.tank === p);
    HCK.hit = { hit: { point: p.pos.clone(), face: null, object: col }, dir: new THREE.Vector3(1, 0, 0), res: 'x', by: A, at: now };
    p.immuneT = 0; destroy(p, B, false); o.recuadroDeOtro = HC.on; o.arranca = KILLCAM.on && KILLCAM.by === B;
    const ys = []; let salto = 0, ant = null;
    for (let i = 0; i < 132; i++) { now += .05; updatePlayer(.05); if (ant && KILLCAM.t < 2) salto = Math.max(salto, camera.position.distanceTo(ant)); ant = camera.position.clone(); if (KILLCAM.t > 5.7) ys.push(camera.position.y);
      if (i === 40) { dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', repeat: true })); o.repetida = KILLCAM.on; state = 'paused'; const t0 = KILLCAM.t; updatePlayer(.05); o.pausa = KILLCAM.on && KILLCAM.t === t0; state = 'play'; } }
    let giros = 0; for (let i = 2; i < ys.length; i++) if ((ys[i] - ys[i - 1]) * (ys[i - 1] - ys[i - 2]) < -1e-6) giros++;
    o.giros = giros; o.alta = KILLCAM.lift > 30; o.seVe = !kcWall(KILLCAM.k, camera.position); o.salto = salto;
    for (let i = 0; i < 40 && state === 'play'; i++) { now += .05; updatePlayer(.05); }
    o.fin = state === 'deploy' && !KILLCAM.on && !HC.on && !document.body.classList.contains('killcam'); return o; });
  expect(r).toMatchObject({ recuadroDeOtro: false, arranca: true, repetida: true, pausa: true, seVe: true, fin: true });
  expect(r.alta, 'la cámara se va al cielo por una casa baja').toBe(false); expect(r.giros, 'la cámara tiembla').toBeLessThan(2); expect(r.salto, 'la cámara pega un salto').toBeLessThan(4);
  sinErrores(errores);
});

test('radio: no repite la frase por cada impacto', async ({ page }) => {
  test.setTimeout(150000); const errores = await abrir(page, 'evento=1');
  await page.evaluate(() => { startBattle(true, eraMaps(3)[0]); });
  const r = await page.evaluate(() => {
    let T = 100, n = 0, cola = []; const nodo = () => new Proxy(function () {}, { get: (o, k) => k === Symbol.toPrimitive ? () => 0 : nodo(), set: () => true, apply: () => nodo() });
    const viejo = AC, st = state; const falso = new Proxy({}, { get: (o, k) => k === 'currentTime' ? T : k === 'createBufferSource' ? () => { return nodo(); } : () => nodo() });
    AC = falso; state = 'play'; radioOn = true; const to = window.setTimeout; window.setTimeout = f => { cola.push(f); return 0; };
    for (const l of VO_LANGS) VO[l] = Array.from({ length: 14 }, () => ({ duration: 1 }));
    const mide = (dur, paso, f) => { let c = 0, ant = radioNow; const fin = T + dur; while (T < fin) { f(); if (radioNow !== ant) { c++; ant = radioNow; } T += paso; } T += 60; radioPend = null; cola = []; return c; };
    const o = {};
    try {
      radioK = 'normal'; o.antiaereo = mide(30, .15, () => radio('¡Nos penetraron!', 2));
      o.tiros = mide(30, 6, () => radio('¡Penetración!'));
      radio('¡Nos penetraron!', 2); const a = radioNow; radio('¡Oruga rota!', 2); o.encima = radioNow !== a; T += 3; cola.forEach(f => f()); o.despues = radioNow !== a; T += 60; cola = [];
      radioK = 'poco'; o.poco = mide(30, .15, () => radio('¡Nos penetraron!', 2)); o.fuego = mide(1, 1, () => radio('¡Fuego a bordo!', 2));
    } finally { AC = viejo; state = st; window.setTimeout = to; radioK = 'normal'; }
    return o; });
  console.log(JSON.stringify(r));
  expect(r).toEqual({ antiaereo: 2, tiros: 5, encima: false, despues: true, poco: 0, fuego: 1 });
  sinErrores(errores);
});
