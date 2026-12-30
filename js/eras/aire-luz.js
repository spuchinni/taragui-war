/* ---------- Aire y luz (30/12/2026, paso 5 del plan de gráficos) ----------
   · Bruma: la niebla de three.js solo tapaba lo muy lejano. Ahora lo que está a media distancia se aclara y se azula un poco, y mirando hacia el sol el aire
     brilla con su color (igual que el horizonte del cielo, cielo.js, para que el terreno lejano se funda sin corte). Se cambian los pedazos de shader de la
     niebla (ShaderChunk.fog_*), así vale para todos los materiales y calidades, sin dibujos nuevos. La distancia de visión NO cambia.
     `fogDepth` sigue existiendo (es vFogP.z) porque agua.js, nubes.js y particulas.js usan esos pedazos.
   · Luz: sol más fuerte y cálido, sombra más azul (la luz de relleno viene del cielo); por clima, en `LUZ`.
   · Rayos de sol entre árboles y casas: en color-cine.js (Alta y Ultra). Va antes de cualquier material que se compile. */
(()=>{
  const K=THREE.ShaderChunk;
  K.lights_pars_begin='#define CON_LUZ\n'+K.lights_pars_begin;
  K.fog_pars_vertex='#ifdef USE_FOG\n varying vec3 vFogP;\n#define fogDepth vFogP.z\n#endif';
  K.fog_vertex='#ifdef USE_FOG\n vFogP=vec3(mvPosition.xy,-mvPosition.z);\n#endif';
  K.fog_pars_fragment=K.fog_pars_fragment.replace('varying float fogDepth;','varying vec3 vFogP;\n#define fogDepth vFogP.z');
  K.fog_fragment=`#ifdef USE_FOG
 #ifdef FOG_EXP2
  float fogFactor=1.0-exp(-fogDensity*fogDensity*fogDepth*fogDepth);
  vec3 aireC=fogColor;
 #else
  float fogFactor=smoothstep(fogNear,fogFar,fogDepth), aireD=length(vFogP)/fogFar, aireH=.5*(1.-exp(-1.6*aireD*sqrt(aireD)));
  aireH*=smoothstep(.13,.45,fogColor.g);   // de noche y con la térmica, sin bruma: no le saca visibilidad a nadie
  vec3 aireC=mix(fogColor*vec3(.92,.98,1.07),fogColor,fogFactor);
  #if defined(CON_LUZ) && (NUM_DIR_LIGHTS > 0)
   float aireS=pow(max(0.,dot(normalize(vec3(vFogP.xy,-vFogP.z)),directionalLights[0].direction)),10.);
   aireC+=directionalLights[0].color*aireS*.22; aireH*=1.+.5*aireS;
  #endif
  fogFactor=1.-(1.-fogFactor)*(1.-aireH);
 #endif
 gl_FragColor.rgb=mix(gl_FragColor.rgb,aireC,fogFactor);
#endif`;
  // cielo = luz de relleno desde arriba, suelo = la que rebota
  const LUZ={dia:{hemi:.68,sun:1.02,cielo:0xcfdff5,suelo:0x6b5a3e},tarde:{hemi:.7,sun:1.1,cielo:0xb9bfe2,suelo:0x6a4a34},noche:{cielo:0xc4d4f4,suelo:0x3e4048},
    niebla:{cielo:0xe6ecf0,suelo:0x6a6658},lluvia:{cielo:0xd6e0e8,suelo:0x55503f},nieve:{cielo:0xdce8f8,suelo:0x8a929c},tormenta:{cielo:0xc4d4f4,suelo:0x3e4048}};
  for(const k in LUZ) if(WXS[k]){ if(LUZ[k].hemi) WXS[k].hemi=LUZ[k].hemi; if(LUZ[k].sun) WXS[k].sun=LUZ[k].sun; }
  let ult=null; const _su=skyUpdate; skyUpdate=function(){ const k=state==='menu'||state==='lobby'?'dia':wxKey; if(k!==ult){ ult=k; const L=LUZ[k]||LUZ.dia; hemi.color.set(L.cielo); hemi.groundColor.set(L.suelo); } return _su.apply(this,arguments); };
  window.AIRE={LUZ};
})();
