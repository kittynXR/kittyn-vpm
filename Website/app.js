// The page works without this file: it adds copying, search, the details box and the bubbles.
const byId = id => document.getElementById(id);
const cards = [...document.querySelectorAll('[data-package]')];

// What VCC reads, so the details are always the listing's own.
const listing = fetch('index.json').then(r => r.json()).then(l => l.packages).catch(() => null);

const numbers = v => v.split(/[.+-]/).map(n => (/^\d+$/.test(n) ? Number(n) : -1));
const newestFirst = versions => Object.values(versions).sort((a, b) => {
  const [x, y] = [numbers(a.version), numbers(b.version)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (y[i] ?? 0) - (x[i] ?? 0);
  return 0;
});
const unityOf = p => (p.unity ? `Unity ${p.unity}${p.unityRelease ? '.' + p.unityRelease : ''} or newer` : '');

const add = (parent, tag, text, href) => {
  const element = document.createElement(tag);
  element.textContent = text;
  if (href) element.href = href;
  parent.append(element);
  return element;
};

listing.then(packages => {
  if (!packages) return;
  for (const card of cards) {
    const tag = card.querySelector('[data-unity]');
    const found = packages[card.dataset.package];
    const unity = found && unityOf(newestFirst(found.versions)[0]);
    if (tag && unity) {
      tag.textContent = unity;
      tag.hidden = false;
    }
  }
});

for (const button of document.querySelectorAll('[data-details]'))
  button.addEventListener('click', async () => {
    const id = button.closest('[data-package]').dataset.package;
    const found = (await listing)?.[id];
    if (!found) return;
    const versions = newestFirst(found.versions);
    const p = versions[0];
    byId('detailsName').textContent = (p.displayName ?? id).replace('💋', '🌓'); // KISS up to 0.3.0 has the old icon in its name
    byId('detailsId').textContent = id;
    byId('detailsAbout').textContent = p.description ?? '';
    const facts = byId('detailsFacts');
    facts.replaceChildren();
    const fact = (name, value, href) => {
      if (!value) return;
      add(facts, 'dt', name);
      const place = add(facts, 'dd', href ? '' : value);
      if (href) add(place, 'a', value, href);
    };
    fact('Needs', [unityOf(p), ...Object.entries(p.vpmDependencies ?? {}).map(([n, v]) => `${n} ${v}`)].filter(Boolean).join('\n'));
    fact('Licence', p.license, p.licensesUrl);
    fact('Guide', p.documentationUrl && 'Read it', p.documentationUrl);
    fact('Changes', p.changelogUrl && "What's new", p.changelogUrl);
    const list = byId('detailsVersions');
    list.replaceChildren();
    for (const v of versions) add(add(list, 'li', ''), 'a', `v${v.version}`, v.url);
    byId('details').showModal();
  });

byId('details').addEventListener('click', e => {
  if (e.target === e.currentTarget) e.currentTarget.close(); // a click beside the box
});

byId('copyUrl').addEventListener('click', async () => {
  const field = byId('listingUrl');
  field.select();
  try { await navigator.clipboard.writeText(field.value); } catch { document.execCommand('copy'); }
  byId('copyUrl').textContent = 'Copied';
  setTimeout(() => { byId('copyUrl').textContent = 'Copy'; }, 1500);
});

byId('search').addEventListener('input', e => {
  const words = e.target.value.trim().toLowerCase();
  let shown = 0;
  for (const card of cards.filter(c => c.parentElement.id === 'packages')) {
    card.hidden = !(card.textContent + card.dataset.package).toLowerCase().includes(words);
    if (!card.hidden) shown++;
  }
  byId('none').hidden = shown > 0;
});

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const bubble = () => {
    if (document.hidden) return;
    const b = document.createElement('i');
    const size = Math.random() * 60 + 20;
    b.className = Math.random() < 0.5 ? 'pink' : '';
    b.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}%;--drift:${(Math.random() - 0.5) * 200}px;animation-duration:${Math.random() * 6 + 10}s`;
    b.addEventListener('animationend', () => b.remove());
    byId('bubbles').append(b);
  };
  for (let i = 0; i < 8; i++) setTimeout(bubble, i * 250);
  setInterval(bubble, 900);
}

// The guides' pages are kept for hours on the way here. With the hour behind the address, people get the newest patch notes.
for (const a of document.querySelectorAll('a[href]')) {
  if (/^(kat|kiss|knead|kds)\.kittyn\.cat$/.test(a.hostname) && !a.search) a.search = '?' + Math.floor(Date.now() / 36e5);
}
