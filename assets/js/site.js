// Calculatorul de pierderi: ore oprite x costul orei de mașină
{
  const el = id => document.getElementById(id);
  const campuri = ['masini', 'minute', 'ture', 'zile', 'cost'];
  const nr = (v, z = 0) => v.toLocaleString('ro-RO', { maximumFractionDigits: z });
  const calculeaza = () => {
    const [masini, minute, ture, zile, cost] = campuri.map(id => {
      const c = el(id), v = Number(c.value) || 0;
      return Math.min(Math.max(v, 0), Number(c.max));
    });
    const ore = masini * minute * ture * zile / 60;
    el('suma').textContent = nr(ore * cost) + ' lei';
    el('ore').textContent = nr(ore, 1);
    el('minut').textContent = nr(masini * ture * zile / 60 * cost) + ' lei';
  };
  if (el('suma')) {
    campuri.forEach(id => el(id).addEventListener('input', calculeaza));
    calculeaza();
  }
}

// butonul din calculator: duce cifrele în formular, unde clientul le vede și le poate schimba înainte să trimită
{
  const b = document.getElementById('cere-oferta'), f = document.getElementById('formular');
  let pus = '';
  if (b && f) b.addEventListener('click', () => {
    const v = id => document.getElementById(id).value, sigur = document.getElementById('suma');
    const suma = sigur.getAttribute('aria-label') || sigur.textContent;
    const text = 'Vreau o ofertă pentru monitorizarea utilajelor.\n' +
      'Utilaje: ' + v('masini') + '\nMinute de oprire pe tură, la un utilaj: ' + v('minute') + '\nTure pe zi: ' + v('ture') +
      '\nZile lucrate pe lună: ' + v('zile') + '\nCostul unei ore de oprire: ' + v('cost') + ' lei\nPierdere estimată: ' + suma + ' pe lună\n';
    if (!f.mesaj.value.trim() || f.mesaj.value === pus) f.mesaj.value = pus = text;
    const bifa = f.querySelector('[name=interes]');
    if (!bifa.checked) { bifa.checked = true; f.dispatchEvent(new Event('change')); }
    setTimeout(() => f.nume.focus({ preventScroll: true }), 700);
  });
}

// Formularul de contact: trimite mesajul la programul nostru din Cloudflare (folderul „formular”).
{
  const ADRESA = 'https://formular.grizzlybyte.ro/';
  const f = document.getElementById('formular'), stare = document.getElementById('stare');
  // cine alege un buget trebuie să bifeze și la ce aplicație s-a gândit
  if (f) {
    const bife = f.querySelectorAll('[name=interes]'), nota = document.getElementById('interes-nota');
    const verifica = () => {
      const cere = f.buget.value !== '';
      nota.textContent = cere ? '(alege cel puțin una)' : '(opțional, poți bifa mai multe)';
      bife[0].setCustomValidity(cere && ![...bife].some(b => b.checked) ? 'Ai ales un buget. Bifează și la ce aplicație te-ai gândit.' : '');
    };
    f.addEventListener('change', verifica);
    f.addEventListener('reset', () => setTimeout(verifica));
    verifica(); // browserul poate păstra bugetul ales după reîncărcare
  }
  if (f) f.addEventListener('submit', async e => {
    e.preventDefault();
    const buton = f.querySelector('button[type=submit]');
    if (buton.disabled) return;
    const date = Object.fromEntries(new FormData(f));
    // soluțiile bifate și bugetul pleacă în mesaj, ca primele rânduri; programul din Cloudflare rămâne neschimbat
    const interes = new FormData(f).getAll('interes'), sus = [];
    if (interes.length) sus.push('Interesat de: ' + interes.join('; '));
    if (date.buget) sus.push('Buget orientativ: ' + date.buget);
    if (sus.length) date.mesaj = sus.join('\n') + '\n\n' + date.mesaj;
    delete date.interes;
    delete date.buget;
    date.durata = Math.round(performance.now());
    date.pagina = location.pathname;
    buton.disabled = true;
    stare.textContent = 'Se trimite...';
    const oprire = new AbortController(), ceas = setTimeout(() => oprire.abort(), 15000);
    try {
      const r = await fetch(ADRESA, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(date), signal: oprire.signal });
      const d = await r.json();
      if (d.ok) {
        f.reset();
        stare.textContent = 'Mulțumim! Mesajul a ajuns la noi și îți răspundem pe email.';
      } else if (r.status >= 500 || r.status === 403) {
        throw new Error();
      } else {
        stare.textContent = d.mesaj;
      }
    } catch {
      stare.textContent = 'Mesajul nu a putut fi trimis. Scrie-ne direct la contact@grizzlybyte.ro.';
    }
    clearTimeout(ceas);
    buton.disabled = false;
  });
}

// prima pagină: panoul de hală. Mașina 7 stă, vizitatorul alege motivul, apoi o repornește.
(function () {
  var p = document.getElementById('post7');
  if (!p) return;
  var ceas = document.getElementById('post7-ceas'), stare = document.getElementById('post7-stare'), butoane = document.getElementById('post7-butoane');
  var alegeri = butoane.innerHTML, sec = 20 * 60 + 14, cicluri = 868, mod = 'oprit';
  var doua = function (n) { return (n < 10 ? '0' : '') + n; };
  function scrie() { ceas.textContent = mod === 'pornit' ? cicluri : doua(Math.floor(sec / 60)) + ':' + doua(sec % 60); }
  function pune(nou, text, html) {
    p.classList.remove(mod);
    mod = nou;
    p.classList.add(mod);
    stare.textContent = text;
    butoane.innerHTML = html;
    scrie();
  }
  butoane.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.motiv) pune('stiut', 'Stă: ' + b.dataset.motiv.toLowerCase() + '. Acum se vede pe toate ecranele, iar motivul intră în raportul turei.', '<button type="button" data-pas="porneste">Repornește mașina</button>');
    else if (b.dataset.pas === 'porneste') pune('pornit', 'Produce din nou. Oprirea rămâne în raport, cu durată și motiv.', '<button type="button" data-pas="iar">Ia-o de la capăt</button>');
    else { sec = 20 * 60 + 14; pune('oprit', 'Stă. Fără motiv.', alegeri); }
    butoane.querySelector('button').focus({ preventScroll: true });
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var vecini = document.querySelectorAll('.panou .post.ok .post-cicluri'), n = 0;
  setInterval(function () {
    if (document.hidden) return;
    n++;
    if (mod === 'pornit') { if (n % 4 === 0) cicluri++; } else sec++;
    scrie();
    if (n % 3 === 0) { var v = vecini[(n * 7) % vecini.length]; v.textContent = (Number(v.textContent.replace('.', '')) + 1).toLocaleString('ro-RO', { useGrouping: 'always' }); }
  }, 1000);
})();

// monitorizarea utilajelor: televizorul trece lin între starea mașinilor și graficul turei (se oprește după un minut)
(function () {
  var s = document.querySelector('.strat-doi');
  if (!s || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var n = 0, t = setInterval(function () {
    s.classList.toggle('vizibil');
    if (++n >= 12) clearInterval(t);
  }, 5000);
})();

// ecranul de sărbători: stă 3 secunde după ce s-a încărcat poza; clic, scroll sau o tastă îl închide
(function () {
  var m = document.getElementById('mos');
  if (!m || getComputedStyle(m).display === 'none') return;
  var gata = false, pornit = false, poza = new Image();
  function inchide() {
    if (gata) return;
    gata = true;
    m.classList.add('pleaca');
    document.dispatchEvent(new Event('mos-gata'));
    setTimeout(function () { m.remove(); }, 550);
  }
  function porneste() {
    if (pornit) return;
    pornit = true;
    setTimeout(inchide, 3000);
  }
  document.mosActiv = true;
  poza.onload = porneste;
  poza.src = getComputedStyle(m.querySelector('.foto-mos')).backgroundImage.replace(/^url\(["']?|["']?\)$/g, '');
  setTimeout(porneste, 1500);
  ['click', 'keydown', 'wheel', 'touchmove'].forEach(function (e) { addEventListener(e, inchide, { passive: true }); });
})();

// Animațiile la încărcare și la scroll: fiecare element apare o singură dată.
(function () {
  var R = document.documentElement;
  if (!R.classList.contains('anim')) return;
  var tot = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // titlurile apar cuvânt cu cuvânt, apoi revin la textul simplu
  var titluri = tot('main h1, main h2').filter(function (t) { return !t.children.length && !t.closest('.text-lung'); });
  titluri.forEach(function (t) {
    var text = t.textContent, pas = t.tagName === 'H1' ? 65 : 48;
    t.setAttribute('aria-label', text);
    t.textContent = '';
    text.trim().split(/\s+/).forEach(function (c, i) {
      if (i) t.appendChild(document.createTextNode(' '));
      var s = document.createElement('span');
      s.className = 'cuvant';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = c;
      s.style.transitionDelay = i * pas + 'ms';
      t.appendChild(s);
    });
    t.simplu = function () { t.textContent = text; t.removeAttribute('aria-label'); t.classList.remove('vazut'); };
  });

  // restul: texte, liste, carduri, imagini
  var grupuri = [
    [tot('.erou .intro > *, .erou-produs .col-lg-5 > :not(h1)'), 310],
    [tot('.erou .panou, .erou-produs .rama:not(.telefon), .erou .nota, .erou-produs .nota').filter(function (e) { return !e.parentElement.closest('.scena') || e.classList.contains('scena'); }), 240],
    [tot('.erou-produs .scena'), 240],
    [tot('main section:not(.contact) :is(p,h3,.rama,.mozaic,.legatura,.btn,.versiune,.rand,.strat,.flux > li,.pasi > li,.produs li,.accordion-item,.calc .col-6,.calc .col-12,.pierdere)'), 0]
  ];
  var elemente = [];
  grupuri.forEach(function (g) {
    g[0].forEach(function (e) {
      if (e.closest('.text-lung') || elemente.indexOf(e) >= 0) return;
      if (e.parentElement.closest('.strat,.accordion-item,.mozaic,.scena,.pierdere,.flux > li,.pasi > li')) return;
      e.intarziere = g[1];
      elemente.push(e);
    });
  });
  elemente = elemente.filter(function (e) { return !elemente.some(function (p) { return p !== e && p.contains(e); }); });
  elemente.forEach(function (e) {
    // elementele alăturate pornesc pe rând
    var frati = elemente.filter(function (x) { return x.parentElement === e.parentElement; });
    var loc = frati.indexOf(e);
    var col = e.parentElement.matches('[class*="col-"]') && !e.closest('.erou,.erou-produs') ? Array.prototype.indexOf.call(e.parentElement.parentElement.children, e.parentElement) % 4 : 0;
    e.style.transitionDelay = e.intarziere + Math.min(loc, 5) * 85 + col * 105 + 'ms';
    e.classList.add('ascuns');
  });

  // suma din calculator urcă până la valoarea ei
  var suma = document.getElementById('suma'), oprit = false;
  if (suma) tot('.calc input').forEach(function (i) { i.addEventListener('input', function () { oprit = true; }); });
  function numara() {
    var final = suma.textContent, v = Number(final.replace(/[^0-9]/g, '')), t0 = performance.now();
    if (!v) return;
    suma.setAttribute('aria-label', final);
    (function pas(t) {
      if (oprit) { suma.removeAttribute('aria-label'); return; }
      var p = Math.min(Math.max((t - t0) / 1300, 0), 1), q = 1 - Math.pow(1 - p, 3);
      suma.textContent = p < 1 ? Math.round(v * q).toLocaleString('ro-RO') + ' lei' : final;
      if (p < 1) requestAnimationFrame(pas); else suma.removeAttribute('aria-label');
    })(t0);
  }

  function arata(e, deodata) {
    if (deodata) { curata(e); return; }
    e.classList.add('vazut');
    if (suma && e.contains(suma)) numara();
    var d = e.simplu ? 1900 : 1100 + parseFloat(e.style.transitionDelay || 0);
    setTimeout(function () { curata(e); }, d);
  }
  function curata(e) {
    if (e.simplu) { e.simplu(); return; }
    e.classList.remove('ascuns', 'vazut');
    e.style.transitionDelay = '';
  }
  var toate = titluri.concat(elemente);
  var vede = new IntersectionObserver(function (l) {
    l.forEach(function (x) {
      var sus = x.boundingClientRect.bottom < 0;
      if (!x.isIntersecting && !sus) return;
      vede.unobserve(x.target);
      arata(x.target, sus);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  R.classList.add('gata');
  function incepe() { requestAnimationFrame(function () { requestAnimationFrame(function () { toate.forEach(function (e) { vede.observe(e); }); }); }); }
  if (document.mosActiv) document.addEventListener('mos-gata', incepe); else incepe();
  addEventListener('beforeprint', function () { toate.forEach(function (e) { vede.unobserve(e); curata(e); }); });
})();
