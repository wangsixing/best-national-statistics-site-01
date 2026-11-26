// NationLens views — hash router and one renderer per page.
// Routes: #/ (overview), #/population, #/economy, #/people, #/regions,
// #/data (explorer), #/about (sources & methods). Every view is reachable
// from the top nav, and every control on a view works.

const Views = {};

function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function srcLine(source) {
  return '<p class="src">Source: ' + esc(source) + '</p>';
}
function kpi(label, value, unit, source) {
  return '<div class="card kpi-card"><div class="kpi-label">' + esc(label) + '</div>' +
    '<div class="kpi-value">' + esc(value) + '</div>' +
    '<div class="kpi-unit">' + esc(unit) + '</div>' +
    '<div class="kpi-src">' + esc(source) + '</div></div>';
}
function seriesPoints(key) {
  const s = NL.series[key];
  return s.years.map((y, i) => ({ x: y, y: s.values[i] }));
}
// The caption stamped under a chart: the series' last year, its source and
// the site-wide last-checked date, all straight from data.js.
function chartCaption(key) {
  const s = NL.series[key];
  return 'Data to ' + s.years[s.years.length - 1] + ' · ' + s.source + ' · Last updated ' + NL.meta.updated;
}
function updatedNote(text) {
  return text + ' · Last updated ' + NL.meta.updated;
}
function drawAfterRender() {
  // Charts are drawn once the new DOM is in place; also redraw on resize.
  if (Views._redraw) Views._redraw();
}

Views.overview = function (root) {
  root.innerHTML =
    '<section class="hero"><h1>Bangladesh in Numbers</h1>' +
    '<p>Population, economy, health, education and regions — the official figures for Bangladesh, explained in plain language and updated from the sources that publish them.</p>' +
    '<div class="statline">173.6 million people &middot; $437bn economy &middot; 8 divisions &middot; 64 districts</div></section>' +
    '<div class="grid kpi">' +
    kpi('Population', '173.6m', 'people, 2024', 'World Bank WDI') +
    kpi('GDP', '$437bn', 'current US$, 2023', 'World Bank WDI') +
    kpi('Life expectancy', '72.4', 'years at birth, 2023', 'World Bank WDI') +
    kpi('Remittance', '$23.9bn', 'in FY2023–24', 'Bangladesh Bank') +
    '</div>' +
    '<div class="grid two">' +
    '<div class="card"><div class="chart-title">Economy — GDP, 2015–2023</div>' +
    '<p class="small muted">Current US$ billions. The economy roughly doubled in eight years, with a dip in 2023.</p>' +
    '<canvas id="ov-gdp" height="260"></canvas>' + srcLine(NL.series.gdp.source) + '</div>' +
    '<div class="card"><div class="chart-title">People — population, 2015–2024</div>' +
    '<p class="small muted">Millions. Growth has slowed as the fertility rate fell to about 2 births per woman.</p>' +
    '<canvas id="ov-pop" height="260"></canvas>' + srcLine(NL.series.population.source) + '</div>' +
    '</div>' +
    '<div class="grid two">' +
    '<div class="card"><h2>Key facts</h2><ul class="facts">' +
    NL.keyFacts.map(f => '<li><b>' + esc(f.k) + ':</b> ' + esc(f.v) + '</li>').join('') +
    '</ul></div>' +
    '<div class="card"><h2>Latest releases</h2><ul class="facts">' +
    NL.releases.map(r => '<li><b>' + esc(r.title) + '</b><br><span class="muted small">' + esc(r.date) + ' &middot; ' + esc(r.note) + '</span></li>').join('') +
    '</ul><p style="margin-top:14px"><a href="#/data">Explore the data yourself &rarr;</a></p></div>' +
    '</div>';
  Views._redraw = function () {
    Charts.line(document.getElementById('ov-gdp'), seriesPoints('gdp'), { caption: chartCaption('gdp') });
    Charts.bars(document.getElementById('ov-pop'), seriesPoints('population'), { caption: chartCaption('population') });
  };
  drawAfterRender();
};

Views.population = function (root) {
  root.innerHTML =
    '<h1>Population</h1>' +
    '<p class="muted">Who lives in Bangladesh, how old they are, and where — from the 2022 Census and World Bank estimates.</p>' +
    '<div class="grid kpi">' +
    kpi('Population', '173.6m', 'people, 2024', 'World Bank WDI') +
    kpi('Density', '1,176', 'people per km²', 'World Bank / BBS') +
    kpi('Urban share', '40.5%', 'of the population, 2023', 'World Bank WDI') +
    kpi('Median age', '28', 'years, 2024', 'UN World Population Prospects') +
    '</div>' +
    '<div class="grid two">' +
    '<div class="card"><div class="chart-title">Age structure, 2024</div>' +
    '<p class="small muted">Share of the population in each age band. About two in three Bangladeshis are of working age (15–64).</p>' +
    '<canvas id="pop-age" height="250"></canvas>' +
    '<p class="src">Source: UN World Population Prospects 2024 (estimates, rounded).</p></div>' +
    '<div class="card"><div class="chart-title">Where people live</div>' +
    '<p class="small muted">The country is still mostly rural, but the urban share has risen every year for a decade.</p>' +
    '<canvas id="pop-urban" height="220"></canvas>' +
    '<div class="legend"><span><i class="dot" style="background:#0f5f5b"></i>Urban — 40%</span><span><i class="dot" style="background:#e8a33d"></i>Rural — 60%</span></div>' +
    '<p class="src">Source: World Bank WDI, 2023.</p></div>' +
    '</div>' +
    '<div class="card"><div class="chart-title">Population growth, 2015–2024</div>' +
    '<canvas id="pop-trend" height="260"></canvas>' + srcLine(NL.series.population.source) + '</div>';
  Views._redraw = function () {
    Charts.hbars(document.getElementById('pop-age'), NL.ageGroups, { caption: updatedNote('Age structure, 2024 estimate · UN World Population Prospects') });
    Charts.donut(document.getElementById('pop-urban'), NL.urbanRural, { center: '40%', centerSub: 'urban', caption: updatedNote('Urban 40%, rural 60% · World Bank WDI, 2023') });
    Charts.line(document.getElementById('pop-trend'), seriesPoints('population'), { caption: chartCaption('population') });
  };
  drawAfterRender();
};

Views.economy = function (root) {
  root.innerHTML =
    '<h1>Economy</h1>' +
    '<p class="muted">Output, growth, what the economy makes, and what it sells to the world.</p>' +
    '<div class="grid kpi">' +
    kpi('GDP', '$437bn', 'current US$, 2023', 'World Bank WDI') +
    kpi('GDP per capita', '$2,529', 'current US$, 2023', 'World Bank WDI') +
    kpi('Growth (FY24)', '4.2%', 'real GDP growth', 'BBS national accounts') +
    kpi('Exports (FY24)', '$44.5bn', 'merchandise exports', 'Export Promotion Bureau') +
    '</div>' +
    '<div class="grid two">' +
    '<div class="card"><div class="chart-title">GDP, 2015–2023</div>' +
    '<canvas id="ec-gdp" height="260"></canvas>' + srcLine(NL.series.gdp.source) + '</div>' +
    '<div class="card"><div class="chart-title">What the economy is made of, 2023</div>' +
    '<p class="small muted">Share of GDP by sector. Services now make up just over half; agriculture about one tenth.</p>' +
    '<canvas id="ec-sectors" height="220"></canvas>' +
    '<div class="legend">' + NL.sectors.map(s => '<span><i class="dot" style="background:' + s.color + '"></i>' + esc(s.label) + ' — ' + s.value + '%</span>').join('') + '</div>' +
    '<p class="src">Source: Bangladesh Bureau of Statistics, 2023.</p></div>' +
    '</div>' +
    '<div class="grid two">' +
    '<div class="card"><div class="chart-title">Real GDP growth by fiscal year</div>' +
    '<canvas id="ec-growth" height="260"></canvas>' +
    '<p class="src">Source: BBS national accounts. Fiscal year ends 30 June.</p></div>' +
    '<div class="card"><div class="chart-title">Trade &amp; money from abroad</div>' +
    '<table class="data"><thead><tr><th>Flow</th><th class="num">Latest</th><th>Year</th></tr></thead><tbody>' +
    '<tr><td>Merchandise exports</td><td class="num">$44.5bn</td><td>FY2023–24</td></tr>' +
    '<tr><td>Ready-made garments share</td><td class="num">~82%</td><td>FY2023–24</td></tr>' +
    '<tr><td>Remittance inflows</td><td class="num">$23.9bn</td><td>FY2023–24</td></tr>' +
    '<tr><td>Foreign direct investment</td><td class="num">~$3.0bn</td><td>2023</td></tr>' +
    '<tr><td>Inflation (average)</td><td class="num">9.7%</td><td>FY2023–24</td></tr>' +
    '</tbody></table>' +
    '<p class="src">Sources: Export Promotion Bureau; Bangladesh Bank; BBS. “~” marks a rounded estimate.</p></div>' +
    '</div>';
  Views._redraw = function () {
    Charts.line(document.getElementById('ec-gdp'), seriesPoints('gdp'), { caption: chartCaption('gdp') });
    Charts.donut(document.getElementById('ec-sectors'), NL.sectors, { center: '52%', centerSub: 'services', caption: updatedNote('Sector shares, 2023 · Bangladesh Bureau of Statistics') });
    Charts.bars(document.getElementById('ec-growth'), NL.gdpGrowth.years.map((y, i) => ({ x: 'FY' + String(y).slice(2), y: NL.gdpGrowth.values[i] })), { color: '#2e8b85', caption: updatedNote('Real GDP growth, FY2019–FY2024 · BBS national accounts') });
  };
  drawAfterRender();
};

Views.people = function (root) {
  root.innerHTML =
    '<h1>People — health &amp; education</h1>' +
    '<p class="muted">How long people live, how healthy children are, and how far schooling reaches.</p>' +
    '<div class="grid three">' +
    NL.peopleIndicators.map(i =>
      '<div class="card kpi-card"><div class="kpi-label">' + esc(i.label) + '</div>' +
      '<div class="kpi-value">' + esc(i.value) + '</div>' +
      '<div class="kpi-unit">' + esc(i.unit) + '</div>' +
      '<div class="kpi-src">' + esc(i.source) + ', ' + i.year + '</div></div>').join('') +
    '</div>' +
    '<div class="grid two">' +
    '<div class="card"><div class="chart-title">Life expectancy at birth, 2015–2023</div>' +
    '<p class="small muted">Years. Life expectancy rose by about a year over the decade, despite the pandemic years.</p>' +
    '<canvas id="pe-life" height="260"></canvas>' + srcLine(NL.series.lifeExpectancy.source) + '</div>' +
    '<div class="card"><div class="chart-title">Adult literacy, 2015–2023</div>' +
    '<p class="small muted">Share of people aged 15+ who can read and write. Published only in survey years — gaps are shown as gaps.</p>' +
    '<canvas id="pe-lit" height="260"></canvas>' + srcLine(NL.series.literacy.source) + '</div>' +
    '</div>' +
    '<div class="card"><h2>Reading the numbers</h2>' +
    '<p>Infant mortality — 21 deaths per 1,000 live births in 2023 — has fallen by more than half since 2000. Primary school enrolment is near-universal at 98%, and the fertility rate has fallen to about 2.0 births per woman, around replacement level. Electricity now reaches about 99% of the population, and there are about 190 million mobile subscriptions for 174 million people.</p>' +
    '<p class="src">Sources: World Bank WDI; UNESCO Institute for Statistics; BBS; BTRC.</p></div>';
  Views._redraw = function () {
    Charts.line(document.getElementById('pe-life'), seriesPoints('lifeExpectancy'), { caption: chartCaption('lifeExpectancy') });
    Charts.bars(document.getElementById('pe-lit'), seriesPoints('literacy'), { color: '#2e8b85', caption: chartCaption('literacy') });
  };
  drawAfterRender();
};

Views.regions = function (root) {
  const rows = NL.divisions.map(d => ({
    name: d.name, hq: d.hq, population: d.population, area: d.area,
    density: Math.round((d.population * 1000000) / d.area),
  }));
  root.innerHTML =
    '<h1>Regions — the 8 divisions</h1>' +
    '<p class="muted">Bangladesh is divided into 8 divisions and 64 districts. Click a column heading to sort; use the search box to filter.</p>' +
    '<div class="card"><div class="chart-title">Population by division, 2022 Census</div>' +
    '<canvas id="rg-bars" height="260"></canvas>' +
    '<p class="src">Source: BBS, Population and Housing Census 2022 (populations rounded to 0.1m).</p></div>' +
    '<div class="card"><div class="controls" style="margin-bottom:12px">' +
    '<div class="control"><label for="rg-search">Search divisions</label>' +
    '<input type="search" id="rg-search" placeholder="e.g. Dhaka"></div></div>' +
    '<div style="overflow-x:auto"><table class="data" id="rg-table"><thead><tr>' +
    '<th class="sortable" data-key="name">Division</th>' +
    '<th class="sortable" data-key="hq">Headquarters</th>' +
    '<th class="sortable num" data-key="population">Population (m)</th>' +
    '<th class="sortable num" data-key="area">Area (km²)</th>' +
    '<th class="sortable num" data-key="density">Density (/km²)</th>' +
    '</tr></thead><tbody></tbody></table></div>' +
    '<p class="src">Source: BBS, Population and Housing Census 2022. Density = population ÷ area.</p></div>';
  Views._redraw = function () {
    Charts.bars(document.getElementById('rg-bars'),
      rows.map(r => ({ x: r.name.slice(0, 4) + '.', y: r.population })),
      { caption: updatedNote('Population by division, 2022 Census · Bangladesh Bureau of Statistics') });
  };
  drawAfterRender();

  let sortKey = 'population', sortDir = -1, query = '';
  const tbody = root.querySelector('#rg-table tbody');
  function renderTable() {
    const q = query.trim().toLowerCase();
    const list = rows.filter(r => !q || r.name.toLowerCase().includes(q) || r.hq.toLowerCase().includes(q))
      .sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        const c = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
        return c * sortDir;
      });
    tbody.innerHTML = list.map(r =>
      '<tr><td><b>' + esc(r.name) + '</b></td><td>' + esc(r.hq) + '</td>' +
      '<td class="num">' + r.population.toFixed(1) + '</td>' +
      '<td class="num">' + r.area.toLocaleString('en-US') + '</td>' +
      '<td class="num">' + r.density.toLocaleString('en-US') + '</td></tr>').join('') ||
      '<tr><td colspan="5" class="muted">No division matches that search.</td></tr>';
    root.querySelectorAll('#rg-table th.sortable').forEach(th => {
      const k = th.dataset.key;
      th.textContent = th.textContent.replace(/ [▲▼]$/, '');
      if (k === sortKey) th.textContent += sortDir === 1 ? ' ▲' : ' ▼';
    });
  }
  root.querySelectorAll('#rg-table th.sortable').forEach(th => {
    th.addEventListener('click', () => {
      const k = th.dataset.key;
      if (sortKey === k) sortDir *= -1; else { sortKey = k; sortDir = k === 'name' || k === 'hq' ? 1 : -1; }
      renderTable();
    });
  });
  root.querySelector('#rg-search').addEventListener('input', e => { query = e.target.value; renderTable(); });
  renderTable();
};

Views.data = function (root) {
  const keys = Object.keys(NL.series);
  const allYears = [];
  keys.forEach(k => NL.series[k].years.forEach(y => { if (!allYears.includes(y)) allYears.push(y); }));
  allYears.sort((a, b) => a - b);
  root.innerHTML =
    '<h1>Data explorer</h1>' +
    '<p class="muted">Pick an indicator and a year range. The chart and table update together, and you can download the exact rows you see as a CSV file.</p>' +
    '<div class="card"><div class="controls">' +
    '<div class="control"><label for="dx-ind">Indicator</label><select id="dx-ind">' +
    keys.map(k => '<option value="' + k + '">' + esc(NL.series[k].label) + ' (' + esc(NL.series[k].unit) + ')</option>').join('') +
    '</select></div>' +
    '<div class="control"><label for="dx-from">From year</label><select id="dx-from">' +
    allYears.map(y => '<option value="' + y + '">' + y + '</option>').join('') + '</select></div>' +
    '<div class="control"><label for="dx-to">To year</label><select id="dx-to">' +
    allYears.map(y => '<option value="' + y + '"' + (y === allYears[allYears.length - 1] ? ' selected' : '') + '>' + y + '</option>').join('') + '</select></div>' +
    '<div class="control"><label>Chart type</label><span class="toggle" id="dx-type">' +
    '<button type="button" data-type="line" class="on">Line</button>' +
    '<button type="button" data-type="bar">Bar</button></span></div>' +
    '<div class="control"><button type="button" id="dx-csv">Download CSV</button></div>' +
    '</div>' +
    '<div class="chart-title" id="dx-title"></div>' +
    '<canvas id="dx-chart" height="280"></canvas>' +
    '<p class="src" id="dx-src"></p></div>' +
    '<div class="card"><h2>Table</h2><div style="overflow-x:auto"><table class="data" id="dx-table">' +
    '<thead><tr><th>Year</th><th class="num" id="dx-colhead">Value</th></tr></thead><tbody></tbody></table></div></div>';
  let chartType = 'line';
  const indSel = root.querySelector('#dx-ind');
  const fromSel = root.querySelector('#dx-from');
  const toSel = root.querySelector('#dx-to');
  fromSel.value = String(allYears[0]);
  function currentRows() {
    const s = NL.series[indSel.value];
    const from = Number(fromSel.value), to = Number(toSel.value);
    return s.years.map((y, i) => ({ x: y, y: s.values[i] })).filter(p => p.x >= from && p.x <= to);
  }
  function render() {
    const s = NL.series[indSel.value];
    const rows = currentRows();
    root.querySelector('#dx-title').textContent = s.label + ' — ' + s.unit;
    root.querySelector('#dx-src').textContent = 'Source: ' + s.source;
    root.querySelector('#dx-colhead').textContent = s.label + ' (' + s.unit + ')';
    const tb = root.querySelector('#dx-table tbody');
    tb.innerHTML = rows.map(p =>
      '<tr><td>' + p.x + '</td><td class="num">' + (p.y === null ? 'not published' : p.y.toLocaleString('en-US')) + '</td></tr>').join('') ||
      '<tr><td colspan="2" class="muted">No data in this range — widen the years.</td></tr>';
    const canvas = document.getElementById('dx-chart');
    if (chartType === 'line') Charts.line(canvas, rows, { height: 280, caption: chartCaption(indSel.value) });
    else Charts.bars(canvas, rows, { height: 280, caption: chartCaption(indSel.value) });
  }
  function swapYearsIfNeeded() {
    if (Number(fromSel.value) > Number(toSel.value)) {
      const t = fromSel.value; fromSel.value = toSel.value; toSel.value = t;
    }
  }
  indSel.addEventListener('change', render);
  fromSel.addEventListener('change', () => { swapYearsIfNeeded(); render(); });
  toSel.addEventListener('change', () => { swapYearsIfNeeded(); render(); });
  root.querySelectorAll('#dx-type button').forEach(b => {
    b.addEventListener('click', () => {
      chartType = b.dataset.type;
      root.querySelectorAll('#dx-type button').forEach(x => x.classList.toggle('on', x === b));
      render();
    });
  });
  root.querySelector('#dx-csv').addEventListener('click', () => {
    const s = NL.series[indSel.value];
    const rows = currentRows();
    const csv = 'indicator,year,value,unit,source\n' +
      rows.map(p => '"' + s.label + '",' + p.x + ',' + (p.y === null ? '' : p.y) + ',"' + s.unit + '","' + s.source + '"').join('\n') + '\n';
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'nationlens-' + indSel.value + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  Views._redraw = render;
  render();
};

Views.about = function (root) {
  root.innerHTML =
    '<h1>About — sources &amp; methods</h1>' +
    '<p class="muted">NationLens is an independent explainer of Bangladesh’s official statistics. It is not affiliated with the Bangladesh Bureau of Statistics, the World Bank, or any government body, and it copies no official site’s design, text or images.</p>' +
    '<div class="card"><h2>How we work</h2>' +
    '<ul class="facts">' +
    '<li><b>Rounded figures:</b> values are rounded to a level the source supports — no invented precision.</li>' +
    '<li><b>Every figure sourced:</b> each number on this site names its source and year, here and where it appears.</li>' +
    '<li><b>Gaps stay gaps:</b> where a source publishes only in some years, the missing years are shown as “not published”, never filled in.</li>' +
    '<li><b>Fiscal years:</b> Bangladesh’s fiscal year ends 30 June; FY2023–24 means July 2023 to June 2024.</li>' +
    '<li><b>Estimates labelled:</b> UN population estimates are estimates, and are marked as such.</li>' +
    '</ul></div>' +
    '<div class="card"><h2>Sources</h2><ul class="facts">' +
    NL.sources.map(s => '<li><b>' + esc(s.name) + '</b><br>' + esc(s.what) + '<br><span class="muted small">' + esc(s.note) + '</span></li>').join('') +
    '</ul></div>' +
    '<div class="card"><h2>About NationLens</h2>' +
    '<p>NationLens — Bangladesh in Numbers is an original, independent statistics explainer built for the web. All text, charts and design on this site were made for it; no content is copied from any official statistics office. Figures were last checked in November 2026.</p>' +
    '<div class="badge-row"><span class="pill">Independent</span><span class="pill">Open data</span><span class="pill">No tracking</span><span class="pill">Works offline</span></div></div>';
  Views._redraw = null;
};

// Router: hash routes, nav highlight, view render, scroll to top.
Views.routes = {
  '': 'overview',
  'population': 'population',
  'economy': 'economy',
  'people': 'people',
  'regions': 'regions',
  'data': 'data',
  'about': 'about',
};

Views.route = function () {
  const hash = (location.hash || '#/').replace(/^#\/?/, '');
  const key = Views.routes[hash] ? hash : '';
  const viewName = Views.routes[key];
  const root = document.getElementById('view');
  Views[viewName](root);
  document.querySelectorAll('nav.mainnav a').forEach(a => {
    a.classList.toggle('active', a.dataset.route === viewName);
  });
  window.scrollTo(0, 0);
};
