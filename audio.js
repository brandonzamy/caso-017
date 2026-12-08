/* Música y voces generadas por el propio navegador: sin archivos ni derechos de autor. */
const Sound = (() => {
  const MUSIC = .045;         // volumen de la música (0 a 1). Súbelo o bájalo aquí
  const DUCKED = .018;        // volumen mientras alguien habla
  const SPEED = 1.1;          // velocidad de todas las voces (1 = sin cambio)

  let ctx, master, loop, current, musicOn = true, voiceOn = true;

  /* ---------- música: acordes lentos en tono de misterio ---------- */
  const CHORDS = [[110, 164.81, 261.63], [87.31, 174.61, 261.63], [73.42, 146.83, 220], [82.41, 164.81, 246.94]];
  const BELLS = [440, 523.25, 493.88, 392];

  function note(freq, at, length, peak, type) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(peak, at + Math.min(length / 3, 1.5));
    gain.gain.linearRampToValueAtTime(0, at + length);
    osc.connect(gain).connect(master);
    osc.start(at); osc.stop(at + length);
  }

  let step = 0;
  function bar() {
    if (ctx.state !== 'running') return;
    const t = ctx.currentTime + .05, i = step++ % CHORDS.length;
    CHORDS[i].forEach(f => note(f, t, 6, .3, 'triangle'));
    note(BELLS[i], t + 2, 2.5, .15, 'sine');
  }

  const level = v => master?.gain.setTargetAtTime(musicOn ? v : 0, ctx.currentTime, .3);

  /* el navegador solo deja sonar después de un clic o una tecla */
  function unlock() {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
    }
    ctx.resume().then(() => {
      if (loop) return;
      level(MUSIC); bar();
      loop = setInterval(bar, 5000);
    });
  }

  /* ---------- voces ---------- */
  const FEMALE = /salome|dalia|elena|sabina|helena|paulina|m[oó]nica|ximena|laura|elvira|paola|catalina|female|mujer/i;
  const MALE = /gonzalo|jorge|ra[uú]l|pablo|alvaro|álvaro|alonso|tom[aá]s|juan|diego|carlos|male|hombre/i;
  /* [femenina, tono, velocidad]: así se distinguen aunque haya pocas voces */
  const STYLE = {
    laura:[true, 1, 1.05], julian:[false, 1.1, 1.1], rivera:[false, .8, 1], diego:[false, 1.3, 1.08],
    rector:[false, .65, .95], andres:[false, .5, .9], narrador:[false, 1, 1]
  };

  /* primero las voces latinas y las "naturales", que suenan mejor */
  const score = v => (/natural|online/i.test(v.name) ? 4 : 0) + (/es[-_](CO|MX|US|419)/i.test(v.lang) ? 2 : 0);
  const voices = () => speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)).sort((a, b) => score(b) - score(a));

  function stop() {
    current = null;
    window.speechSynthesis?.cancel();
    if (ctx) level(MUSIC);
  }

  function speak(who, text, done) {
    stop();
    if (!voiceOn || !window.speechSynthesis) return;
    const [female, pitch, rate] = STYLE[who] || STYLE.narrador;
    const all = voices();
    const u = new SpeechSynthesisUtterance(text.replace(/[()«»]/g, ''));
    u.voice = all.find(v => (female ? FEMALE : MALE).test(v.name)) || all[0] || null;
    u.lang = u.voice?.lang || 'es-MX';
    u.pitch = pitch; u.rate = rate * SPEED;
    u.onstart = () => ctx && level(DUCKED);
    u.onend = u.onerror = () => {
      if (current !== u) return;
      current = null;
      if (ctx) level(MUSIC);
      done?.();
    };
    current = u;
    speechSynthesis.speak(u);
  }

  return {
    unlock, speak, stop,
    speaking: () => !!current,
    toggleMusic() { musicOn = !musicOn; if (ctx) level(MUSIC); },
    toggleVoice() { voiceOn = !voiceOn; if (!voiceOn) stop(); }
  };
})();

addEventListener('pointerdown', Sound.unlock, true);
addEventListener('keydown', Sound.unlock, true);
