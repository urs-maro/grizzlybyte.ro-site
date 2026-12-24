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

// Formularul de contact: trimite mesajul la programul nostru din Cloudflare (folderul „formular”).
{
  const ADRESA = 'https://formular.grizzlybyte.ro/';
  const f = document.getElementById('formular'), stare = document.getElementById('stare');
  if (f) f.addEventListener('submit', async e => {
    e.preventDefault();
    const buton = f.querySelector('button[type=submit]');
    if (buton.disabled) return;
    const date = Object.fromEntries(new FormData(f));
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

// prima pagină: televizorul trece lin între starea mașinilor și graficul turei (se oprește după un minut)
(function () {
  var s = document.querySelector('.strat-doi');
  if (!s || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var n = 0, t = setInterval(function () {
    s.classList.toggle('vizibil');
    if (++n >= 12) clearInterval(t);
  }, 5000);
})();
