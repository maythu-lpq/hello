/**
 * stepper-voice.js — spoken lesson for the Reaction Stepper (free, uses the phone's / browser's own voices).
 * lines(step, atoms, bonds, arrows, 'en'|'zh') → [{ text, arrow }]: one sentence per curved arrow, built from the arrow data,
 * then the explanation. say(lines, lang, onLine, onDone) reads them; onLine(i) lets the arrow appear while it is described.
 */
window.STEPPER_VOICE = (function () {
  const EL = { H: ['hydrogen', '氫'], C: ['carbon', '碳'], O: ['oxygen', '氧'], N: ['nitrogen', '氮'], B: ['boron', '硼'], I: ['iodine', '碘'], Br: ['bromine', '溴'], Hg: ['mercury', '汞'], Os: ['osmium', '鋨'], Na: ['sodium', '鈉'], Zn: ['zinc', '鋅'], Mg: ['magnesium', '鎂'], M: ['metal', '金屬'], R: ['R', 'R 基'], Bu: ['butyl', '丁基'] };
  const name = (p, z) => { const l = p.lab; if (!l) return EL.C[z]; const els = l.match(/[A-Z][a-z]?/g) || ['C'];
    const e = p.left ? els[els.length - 1] : els[0]; return (EL[e] || EL[e[0]] || [l, l])[z]; };
  const KIND = { '-': ['single bond', '單鍵'], '^': ['single bond', '單鍵'], '_': ['single bond', '單鍵'], '=': ['double bond', '雙鍵'], '#': ['triple bond', '三鍵'], '~': ['bond', '鍵'] };
  function arrowLine(w, A, B, z) {
    const find = r => { const [a, b] = r.split('.'); return B.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)); };
    const pair = r => r.split('.').map(i => name(A[i], z));
    const sb = w.s.includes('.'), eb = w.e.includes('.');
    let from, to;
    const n = w.half;                                                   // half arrow = one electron
    if (sb) { const [a, b] = pair(w.s), k = (KIND[(find(w.s) || {}).k] || KIND['~'])[z];
      if (!eb && w.s.split('.').includes(w.e)) { const t = name(A[w.e], z), pi = /=|#/.test((find(w.s) || {}).k || '');
        if (z) return pi ? `${a}${b}${k}打開，${n ? '一個電子' : '一對電子'}移到${t}。` : `${a}${b}鍵斷開，${n ? '一個電子' : '兩個電子都'}移到${t}。`;
        return pi ? `The ${a} ${b} ${k} opens. ${n ? 'One electron goes' : 'Its pi electrons go'} to ${t}.` : `The bond between ${a} and ${b} breaks. ${n ? 'One electron goes' : 'Both electrons go'} to ${t}.`; }
      from = z ? `${a}${b}${k}的${n ? '一個電子' : '電子'}` : `${n ? 'One electron' : 'The electrons'} from the ${a} ${b} ${k}`; }
    else { const p = A[w.s], a = name(p, z), rad = p.fl.includes('*');
      from = z ? (rad ? `${a}上的單電子` : `${a}上的孤對電子`) : (rad ? `The single electron on ${a}` : `The lone pair on ${a}`); }
    const many = sb && !n;
    if (eb) { const [a, b] = pair(w.e), old = find(w.e);
      return z ? `${from}移過去，${old ? '在' + a + b + '之間多形成一個鍵' : '形成新的' + a + b + '鍵'}。` : `${from} ${many ? 'move' : 'moves'} in to make ${old ? 'a double bond' : 'a new bond'} between ${a} and ${b}.`; }
    to = name(A[w.e], z);
    const sigma = sb && /[-^_]/.test((find(w.s) || {}).k || '');   // a σ bond that shifts (hydride, B–H, C–Mg)
    if (sigma) return z ? `${from}移到${to}。` : `${from} move to ${to}.`;
    return z ? `${from}攻擊${to}。` : `${from} ${many ? 'attack' : 'attacks'} ${to}.`;
  }
  // formulas → words, so the voice does not read symbols
  const COMMON = [['⁺HgOAc', 'mercury acetate cation', '乙酸汞陽離子'], ['(CH₃)₂S', 'dimethyl sulfide', '二甲硫醚'], ['ICH₂ZnI', 'the zinc carbenoid', '鋅類碳烯'], [':CBr₂', 'dibromocarbene', '二溴碳烯'], ['R–CH₂–CHO', 'an aldehyde', '醛'], ['R–CH₂CH₂–OH', 'a primary alcohol', '一級醇'], ['NaNH₂', 'sodium amide', '胺基鈉'], ['LiAlH₄', 'lithium aluminium hydride', '氫化鋁鋰'], ['NaBH₄', 'sodium borohydride', '硼氫化鈉'], ['KMnO₄', 'potassium permanganate', '過錳酸鉀'], ['CH₃O⁻', 'methoxide', '甲氧離子'], ['HOO⁻', 'hydroperoxide', '過氧化氫離子'], ['NH₂⁻', 'the amide ion', '胺基離子'], ['H₃O⁺', 'hydronium', '水合氫離子'], ['H₂O₂', 'hydrogen peroxide', '過氧化氫'], ['Hg²⁺', 'mercury two plus', '汞離子'], ['OsO₄', 'osmium tetroxide', '四氧化鋨'], ['ZnI₂', 'zinc iodide', '碘化鋅'], ['NaOH', 'sodium hydroxide', '氫氧化鈉'], ['H₂O', 'water', '水'], ['NH₃', 'ammonia', '氨'], ['CO₂', 'carbon dioxide', '二氧化碳'], ['OH⁻', 'hydroxide', '氫氧根'], ['Br⁻', 'bromide', '溴離子'], ['Bu⁻', 'butyl anion', '丁基陰離子'], ['R⁻', 'R minus', 'R 負離子'], ['Br₂', 'bromine', '溴分子'], ['H₂', 'hydrogen gas', '氫氣'], ['H⁺', 'a proton', '質子'], ['C⁺', 'the carbocation', '碳陽離子'], ['Br•', 'bromine radical', '溴自由基'], ['RO•', 'alkoxy radical', '烷氧自由基'], ['HBr', 'hydrogen bromide', '溴化氫'], ['Br', 'bromine', '溴'], ['CH₃', 'methyl', '甲基'], ['CH₂', 'CH2', 'CH2'],
    ['≡C–H', 'CH', '碳氫端'], ['C≡C', 'triple bond', '碳碳三鍵'], ['C=C', 'carbon carbon double bond', '碳碳雙鍵'], ['C=O', 'carbonyl', '羰基'], ['M=C', 'metal carbon double bond', '金屬碳雙鍵'], ['=O', 'an oxygen', '氧'], ['1°', 'primary', '一級'], ['2°', 'secondary', '二級'], ['3°', 'tertiary', '三級'], ['π', 'pi', '派'], ['[2+2]', 'two plus two', '二加二'], ['Hg', 'mercury', '汞'], ['Pd', 'palladium', '鈀'], ['Zn', 'zinc', '鋅'], ['Na', 'sodium', '鈉']];
  COMMON.push(['H–Br', 'hydrogen bromine', '氫溴'], ['OH', 'hydroxyl', '羥基'], ['CN', 'cyano', '氰基'], ['O–H', 'OH', '氧氫'], ['N–H', 'NH', '氮氫'], ['C–I', 'carbon iodine', '碳碘'], ['Os–O', 'osmium oxygen', '鋨氧'], ['C–Mg', 'carbon magnesium', '碳鎂'], ['ROOR', 'the peroxide', '過氧化物'], ['Two H', 'Two hydrogens', '兩個氫'], ['[2+2]', 'two plus two', '二加二'], ['HX', 'HX', 'HX'], ['=CR₂', 'a carbon with two R groups', '帶兩個 R 基的碳'], ['HCHO', 'formaldehyde', '甲醛'], ['sp', 'S P', 'S P']);
  const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const WORDS = new RegExp(COMMON.map(c => c[0]).sort((a, b) => b.length - a.length).map(t => (/^[A-Za-z]/.test(t) ? '(?<![A-Za-z])' : '') + esc(t) + (/[A-Za-z]$/.test(t) ? '(?![A-Za-z₀-₉⁺⁻])' : '')).join('|'), 'g');
  function speakable(s, z) {
    s = s.replace(WORDS, m => { const c = COMMON.find(x => x[0] === m); return z ? c[2] : ' ' + c[1] + ' '; });
    s = s.replace(/[₀-₉]/g, c => ' ' + (c.charCodeAt(0) - 8320)).replace(/⁺/g, z ? '正' : ' plus ').replace(/⁻/g, z ? '負' : ' minus ').replace(/→/g, z ? '變成' : ' gives ').replace(/ \+ /g, z ? '和' : ' and ').replace(/•/g, z ? '自由基' : ' radical ').replace(/≡/g, ' ');
    s = s.replace(/([A-Za-z\u4e00-\u9fff])[–-](?=[A-Za-z\u4e00-\u9fff])/g, '$1 ');
    s = s.replace(/(?<![A-Za-z0-9])(H|O|C|B|I)(?![A-Za-z0-9])/g, (m, e, at) => (e === 'I' && !z) ? m : EL[e][z ? 1 : 0]);
    s = s.replace(/\bSN2\b/g, 'S N 2').replace(/\s+/g, ' ').replace(/ ([.,:])/g, '$1').replace(/(\u4e00-\u9fff) (?=[\u4e00-\u9fff])/g, '$1').trim();
    if (z) s = s.replace(/([\u4e00-\u9fff]) (?=[\u4e00-\u9fff，。：])/g, '$1');
    return s;
  }
  function lines(title, text, A, B, W, lang, hidden) {
    const z = lang === 'zh' ? 1 : 0, out = [{ text: title + (z ? '。' : '.') }];
    if (hidden) return [{ text: z ? '電子要往哪裡移動？先在紙上畫箭頭。' : 'Where do the electrons go? Draw the arrows on paper first.' }];
    W.forEach((w, i) => out.push({ text: arrowLine(w, A, B, z), arrow: i }));
    (text.match(z ? /[^。]+。?）?/g : /.+?[.?!](?=\s|$)|.+$/g) || []).forEach(t => t.trim() && out.push({ text: t.trim() }));
    return out.map(l => ({ ...l, lang }));
  }
  const synth = window.speechSynthesis;
  let token = 0, keep = [];
  function voiceFor(lang) {
    const v = synth ? synth.getVoices() : [], n = x => x.lang.replace('_', '-').toLowerCase();
    const pref = lang === 'zh' ? ['zh-tw', 'cmn-hant-tw', 'zh-hant', 'zh-cn', 'cmn-hans-cn', 'zh-hans', 'cmn'] : ['en-us', 'en-gb', 'en'];
    for (const p of pref) { const hit = v.find(x => n(x).startsWith(p)); if (hit) return hit; }
    return null;
  }
  function stop() { token++; keep = []; if (synth) synth.cancel(); }
  function say(list, onLine, onDone) {
    stop(); const me = token; let i = 0;
    const next = () => {
      if (me !== token) return;
      if (i >= list.length) { onDone(); return; }
      const l = list[i++], u = new SpeechSynthesisUtterance(speakable(l.text, l.lang === 'zh')), v = voiceFor(l.lang);
      u.lang = l.lang === 'zh' ? 'zh-TW' : 'en-US'; if (v) u.voice = v; u.rate = l.lang === 'zh' ? 0.95 : 0.9;
      let begun = false, over = false;
      const begin = () => { if (!begun && me === token) { begun = true; onLine(l); } };
      const end = () => { if (over) return; over = true; clearTimeout(guard); if (me === token) { begin(); setTimeout(next, 180); } };
      const guard = setTimeout(end, 4000 + u.text.length * (l.lang === 'zh' ? 420 : 130));   // some phones drop the end event
      u.onstart = begin; u.onend = end; u.onerror = end; setTimeout(begin, 900);
      keep.push(u); synth.speak(u);
    };
    setTimeout(next, 60);                                               // Chrome needs a moment after cancel()
  }
  if (synth) synth.getVoices();
  return { ok: !!synth && 'SpeechSynthesisUtterance' in window, lines, say, stop, voiceFor, speakable };
})();
