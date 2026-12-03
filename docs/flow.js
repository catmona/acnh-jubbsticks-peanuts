/* The page's 3 steps: get the port -> pick it, and any other mods -> make and install.
   The engine (globalThis.JUB) is already loaded. The size table comes from ACNH RSTB Fixer, the docs/rstb submodule
   (rstb/lib/page.js next to the page): one table, made as its own small mod over every mod the player picks, installed first. */
(function () {
'use strict';
const FIXER = 'https://catmona.github.io/acnh-rstb-fixer/', ZIP = 'jubbsticks-additions-peanuts.zip';

const css = document.createElement('style');
css.textContent = `
  .dl { margin: 10px 0 0; padding: 10px 14px; border-radius: 16px; background: #fff; border: 2px solid var(--line); }
  .dl p { margin: 0; }
  .rows { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 6px; }
  .row { padding: 8px 12px; border-radius: 14px; background: #fff; border: 2px solid var(--line); font-weight: 800; overflow-wrap: anywhere; }
  .row small { display: block; font-weight: 500; color: var(--bark-soft); }
  .row.ok { border-color: var(--leaf); color: var(--ok); }
  .row.bad { border-color: var(--err); color: var(--err); }
  .others { margin-top: 12px; padding: 8px 14px 12px; border-radius: 16px; border: 2px dashed var(--line); }
  .others .want { font: 600 1rem Fredoka, Nunito, sans-serif; margin: 0; }
  .others p { margin: 8px 0 0; font-size: .95rem; }
  .others .picks { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; align-items: center; }
  .others .picks .pick { margin: 0; }
  .linkish { background: none; border: 0; padding: 0; margin: 0; width: auto; color: var(--bark-soft); text-decoration: underline; font: inherit; cursor: pointer; }
  .out { list-style: none; counter-reset: o; margin: 10px 0 0; padding: 0; display: grid; gap: 10px; }
  .out > li { counter-increment: o; display: grid; grid-template-columns: auto 1fr auto; gap: 10px; align-items: center; }
  .out > li::before { content: counter(o); width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center;
                    background: var(--leaf); color: #fff; font: 600 1rem Fredoka, sans-serif; }
  .out > li.more::before { background: var(--bark-soft); }
  .out small { display: block; color: var(--bark-soft); font-weight: 500; }
  .out b { overflow-wrap: anywhere; }
  .dlb { width: auto; margin: 0; padding: 8px 16px; font-size: 1rem; }
  #results { margin-top: 18px; }
  #results h2 { margin-top: 0; }
`;
document.head.append(css);

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tick = () => new Promise(r => setTimeout(r, 30));
const save = (blob, name) => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
};
const mb = n => n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
// A folder picker only where the browser has one and it's a computer: phones open a file picker without folders.
const canDir = 'webkitdirectory' in document.createElement('input') && !/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent);

$('flow').innerHTML = `
  <ol class="steps">
    <li class="card step" id="step-1">
      <span class="num" aria-hidden="true">1</span>
      <div>
        <h2>Get the port</h2>
        <div class="dl"><p>On the port's <a href="https://github.com/dragonloverlord/Unnofficial-Jubbsticks-Additions-Port/releases" target="_blank" rel="noopener">Releases page</a>
          get the latest Atmosphere <code>.7z</code>. Read the rules in its README first, and don't extract the file.</p></div>
      </div>
    </li>
    <li class="card step" id="step-2">
      <span class="num" aria-hidden="true">2</span>
      <div>
        <h2>Pick it</h2>
        <label class="pick"><input class="sr" type="file" id="file" accept=".zip,.7z">
          <span class="pill" id="file-pill">Pick the port's .7z</span></label>
        <ul class="rows" id="rows" aria-live="polite"></ul>
        <div class="others" id="others-box">
          <p class="want">Using other mods, like QoL Enhancements or ACNH Combined?</p>
          <p>Add their downloads here too. The game uses only one size table, so this page makes one that covers every mod you add.
            A mod it doesn't cover can crash the game. Make it again after you change your mods.</p>
          <div class="picks">
            <label class="pick"><input class="sr" type="file" id="others" accept=".7z,.zip" multiple>
              <span class="pill">Add mod files (.zip, .7z)</span></label>
            ${canDir ? `<label class="pick"><input class="sr" type="file" id="others-dir" webkitdirectory>
              <span class="pill">Add a mods folder</span></label>` : ''}
          </div>
          <p><span id="others-name">None added.</span> <button class="linkish" id="others-clear" hidden>Clear</button></p>
        </div>
      </div>
    </li>
    <li class="card step" id="step-3">
      <span class="num" aria-hidden="true">3</span>
      <div>
        <h2>Make and install</h2>
        <button id="go" disabled>Make my Peanuts zips</button>
      </div>
    </li>
  </ol>
  <div class="card dialog" role="status" aria-live="polite">
    <span class="tag">Status</span>
    <p id="status">Pick the port's download to begin.</p>
  </div>
  <section class="card" id="results" hidden>
    <h2>Install these in Peanuts, in this order</h2>
    <p>They should have downloaded by themselves. If one didn't, use its button.</p>
    <ol class="out" id="out"></ol>
    <p style="margin-top:14px">Back up your save first, because this mod adds items. Then in Peanuts, long-press ACNH, choose
      <b>Mods &amp; Cheats &gt; Add &gt; A file</b> and add each zip in that order. Peanuts then rebuilds the game, which takes about 5 minutes.</p>
    <p>Other mods already installed? Tap <b>Change order</b> under the last one and move these above them.</p>
    <p id="table-note" hidden></p>
  </section>`;

// ---- the size table code (ACNH RSTB Fixer, this page's rstb/ folder)
let rstbReady = null;
const rstb = () => rstbReady || (rstbReady = (async () => {
  if (!(self.ACNH_RSTB && self.ACNH_RSTB.load)) await new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = new URL('rstb/lib/page.js', location.href).href; s.onload = res;
    s.onerror = () => { s.remove(); rej(new Error("I couldn't load the size table part of this page. Check your connection.")); };
    document.head.append(s);
  });
  return self.ACNH_RSTB.load();
})().catch(e => { rstbReady = null; throw e; }));

// ---- the pickers
let port = null, row = null;   // the checked port file, and the line shown for the last pick
const others = [];   // { name, file } archives and { name, dir: [File] } folders, in the order added
const render = () => {
  $('rows').innerHTML = row ? `<li class="row ${row.cls}">${row.cls === 'ok' ? '&#10003; ' : row.cls === 'bad' ? '&#10007; ' : ''}${esc(row.text)}<small>${esc(row.sub)}</small></li>` : '';
  $('step-2').classList.toggle('done', !!port);
  $('go').disabled = !port || !!$('go').dataset.busy;
  $('file-pill').textContent = port ? 'Pick another' : "Pick the port's .7z";
  $('others-name').textContent = others.length ? others.map(o => o.dir ? o.name + ' (folder)' : o.name).join(', ') : 'None added.';
  $('others-clear').hidden = !others.length;
};
const status = (t, cls) => { $('status').textContent = t; $('status').className = cls || ''; };

$('file').onchange = async () => {
  const f = $('file').files[0]; $('file').value = ''; if (!f) return;
  port = null; const mine = row = { cls: 'wait', text: 'Looking at it…', sub: f.name }; render();
  try {
    const text = await JUB.check(new Uint8Array(await f.arrayBuffer()));
    if (row !== mine) return;   // another file was picked meanwhile
    mine.text = text; mine.cls = 'ok'; port = f;
  } catch (e) { mine.cls = 'bad'; mine.text = e.message; }
  if (row !== mine) return;
  render();
  status(port ? 'Ready. Press "Make my Peanuts zips".' : "Pick the port's download to begin.");
};
const addOther = o => { const i = others.findIndex(x => x.name === o.name); if (i >= 0) others.splice(i, 1); others.push(o); render(); };
$('others').onchange = () => { for (const f of $('others').files) addOther({ name: f.name, file: f }); $('others').value = ''; };
if (canDir) $('others-dir').onchange = () => {
  const fs = [...$('others-dir').files]; $('others-dir').value = ''; if (!fs.length) return;
  addOther({ name: fs[0].webkitRelativePath.split('/')[0], dir: fs });
};
$('others-clear').onclick = () => { others.length = 0; render(); };

// ---- make everything
$('go').onclick = async () => {
  $('go').dataset.busy = '1'; render(); $('results').hidden = true;
  const outs = [];
  let tableNote = '';
  try {
    status(`Making ${ZIP}…`); await tick();
    const made = await JUB.make(new Uint8Array(await port.arrayBuffer()));
    // One size table over everything the player uses, as its own mod that goes first. It starts from the mods' own tables.
    status('Making the size table…'); await tick();
    const R = await rstb(), mods = [], notes = [];
    const read = (name, bytes) => R.readMod(name, bytes).catch(e => { throw new Error(e.message.startsWith(name) ? e.message : `${name}: ${e.message}`); });
    mods.push(await read(ZIP, new Uint8Array(await made.zip.arrayBuffer())));
    for (const o of others) {
      if (o.file) { mods.push(await read(o.name, new Uint8Array(await o.file.arrayBuffer()))); continue; }
      const r = await R.folderMods(o.name, o.dir.map(f => [f.webkitRelativePath.split('/').slice(1).join('/'), () => f.arrayBuffer().then(b => new Uint8Array(b))]));
      mods.push(...r.mods); notes.push(...r.notes);
    }
    try {
      const t = await R.buildTableMod('peanuts', mods, null, d => R.fzstd.decompress(d));
      outs.push({ name: t.mod.name, blob: R.writeZip(t.mod.entries), note: 'Size table. ' + t.summary });
      if (notes.length) tableNote = notes.join(' ');
    } catch (e) {
      tableNote = `No size table was made: ${e.message} Install the zips without one, or make it on `;
    }
    outs.push({ name: ZIP, blob: made.zip, note: made.note });
    outs.push({ name: JUB.MEMFIX.name, blob: JUB.memFixZip(), note: 'Memory fix. The game crashes while loading without it.' });
    $('out').innerHTML = outs.map((o, i) => `<li><span><b>${esc(o.name)}</b><small>${mb(o.blob.size)}. ${esc(o.note)}</small></span>
        <button class="dlb" data-i="${i}">Download</button></li>`).join('') + '<li class="more"><span><b>Then any other mods you use</b></span></li>';
    for (const b of $('out').querySelectorAll('.dlb')) b.onclick = () => save(outs[b.dataset.i].blob, outs[b.dataset.i].name);
    $('table-note').innerHTML = esc(tableNote) + (outs.length < 3 ? `<a href="${FIXER}" target="_blank" rel="noopener">ACNH RSTB Fixer</a>.` : '');
    $('table-note').hidden = !tableNote; $('results').hidden = false;
    outs.forEach((o, i) => setTimeout(() => save(o.blob, o.name), i * 400));
    status(`Done. ${outs.length} zips made. Install them in the order below.`, 'ok');
    $('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) { status(e.message, 'err'); }
  delete $('go').dataset.busy; render();
};

rstb().catch(() => {});   // start loading the size table code now; a failure shows when the zips are made
render();
})();
