// --- Synthetic dataset (500 records) ---------------------------------------
let __seed = 42;
function rnd() { __seed = (1664525 * __seed + 1013904223) % 4294967296; return __seed / 4294967296; }
function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
function pickN(arr, n) {
  const a = [...arr];
  const out = [];
  for (let i = 0; i < n && a.length; i++) { out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); }
  return out;
}
function randomDate(isoStart, isoEnd) {
  const start = new Date(isoStart).getTime();
  const end = new Date(isoEnd).getTime();
  const t = start + Math.floor(rnd() * (end - start));
  const d = new Date(t);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

const PEOPLE = ['K. Rojek','M. Liu','H. Singh','T. Alvarez','A. Brown','S. Green','E. Khan','D. Costa','J. Park','Z. Ahmed','J. Patel','S. Jones','R. Wong','C. Hart','L. Zhao','R. Wells','A. Mendes','N. Gupta','R. Wells','P. Turner','G. Clark','F. Diaz','I. Novak','B. O’Neil','Y. Tan'];
const TOPICS = ['onboarding friction','pricing sensitivity','workflow mapping','prototype test','usability review','concept desirability','pain points round-up','customization gaps','speed benchmarking','JTBD synthesis','market discovery','taxonomy alignment','receipt capture accuracy','retention signals','compliance updates','automation opportunities','mobile experience','partner feedback','reporting needs','invoice nudges'];
const TAGS_ALL = ['onboarding','retention','automation','AI','compliance','pricing','user needs','JTBD','prototype testing','pain points','usability','mobile','reliability','process','ops','discovery','market','customization','speed','taxonomy','reporting','workflow','benchmarks'];

function makeTitle(product, topic, region) {
  const tail = Math.floor(rnd()*100) < 40 ? ` – ${region}` : '';
  return `${product} ${topic}${tail}`;
}

function generateData(count) {
  const items = [];
  for (let i = 1; i <= count; i++) {
    const product = pick(ENUMS.product);
    const region = pick(ENUMS.region);
    const topic = pick(TOPICS);
    const title = makeTitle(product, topic, region);
    const owner = pick(PEOPLE);
    const productOwner = pick(PEOPLE);
    const tags = pickN(TAGS_ALL, 1 + Math.floor(rnd()*3));
    const record = {
      id: i,
      date: randomDate('2023-01-01','2025-02-01'),
      status: pick(ENUMS.status),
      audience: pick(ENUMS.audience),
      region,
      title,
      owner,
      role: pick(ENUMS.role),
      product,
      requestedBy: pick(ENUMS.requestedBy),
      productOwner,
      portfolio: pick(ENUMS.portfolio),
      tags,
      method: pick(ENUMS.method),
      goal: pick(ENUMS.goal),
      summary: `https://example.com/summaries/${i}`
    };
    items.push(record);
  }
  return items;
}

const DATA = generateData(500);

// --- Filter option sources --------------------------------------------------
const ENUMS = {
  status: ['Planned', 'In progress', 'Completed', 'Archived', 'Cancelled'],
  audience: ['Accountant/Bookkeeper', 'Small Business', 'Both', 'Internal/Staff', 'Other'],
  region: ['UK', 'AU', 'NZ', 'US', 'Global', 'Other'],
  role: ['Researcher', 'Designer', 'PM', 'Marketer', 'Analyst', 'Other'],
  product: ['Payroll', 'NOVA', 'Accounting', 'Bank Feeds', 'Reporting', 'Expenses', 'Invoicing', 'Projects', 'Practice Tools', 'Other'],
  requestedBy: ['Product', 'Design', 'Marketing', 'Research', 'Leadership', 'Partner Team', 'Other'],
  portfolio: ['Small Business', 'Partners (ABs)', 'Platform & Ecosystem', 'AI/Data', 'Other'],
  method: ['Interviews', 'Survey', 'Workshop', 'Usability Test', 'Diary Study', 'Field Study', 'Secondary Research', 'Data Analysis', 'Other'],
  goal: ['Understand user needs', 'Test concept', 'Explore opportunity', 'Measure satisfaction', 'Validate assumptions', 'Other']
};

// --- DOM helpers ------------------------------------------------------------
const $ = (sel) => document.querySelector(sel);

const state = {
  search: '',
  date: 'Any',
  status: 'Any',
  audience: 'Any',
  region: 'Any',
  title: 'Any',
  owner: 'Any',
  role: 'Any',
  product: 'Any',
  requestedBy: 'Any',
  productOwner: 'Any',
  portfolio: 'Any',
  tags: [],
  method: 'Any',
  goal: 'Any'
};

function unique(list) { return Array.from(new Set(list)).sort(); }

// Populate dropdown with options (string values). Adds "Any" on top for singles.
function fillSelect(id, options, { multiple=false } = {}) {
  const el = $('#' + id);
  el.innerHTML = '';
  if (!multiple) {
    const any = document.createElement('option');
    any.value = 'Any'; any.textContent = 'Any';
    el.appendChild(any);
  }
  options.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v; opt.textContent = v;
    el.appendChild(opt);
  });
}

// Build all filter options from ENUMS and data-driven fields
function initFilters() {
  // Date options from data years/months
  const dates = unique(DATA.map(d => d.date)).reverse();
  fillSelect('date', dates);
  fillSelect('status', ENUMS.status);
  fillSelect('audience', ENUMS.audience);
  fillSelect('region', ENUMS.region);

  fillSelect('title', unique(DATA.map(d => d.title)));
  fillSelect('owner', unique(DATA.map(d => d.owner)));
  fillSelect('role', ENUMS.role);
  fillSelect('product', ENUMS.product);
  fillSelect('requestedBy', ENUMS.requestedBy);
  fillSelect('productOwner', unique(DATA.map(d => d.productOwner)));
  fillSelect('portfolio', ENUMS.portfolio);

  const allTags = unique(DATA.flatMap(d => d.tags));
  fillSelect('tags', allTags, { multiple: true });

  fillSelect('method', ENUMS.method);
  fillSelect('goal', ENUMS.goal);
}

function attachEvents() {
  $('#globalSearch').addEventListener('input', (e) => {
    state.search = e.target.value.trim(); render();
  });

  const singleSelects = ['date','status','audience','region','title','owner','role','product','requestedBy','productOwner','portfolio','method','goal'];
  singleSelects.forEach(id => {
    $('#' + id).addEventListener('change', (e) => { state[id] = e.target.value; render(); });
  });

  $('#tags').addEventListener('change', (e) => {
    const values = Array.from(e.target.selectedOptions).map(o => o.value);
    state.tags = values; render();
  });

  $('#clearFiltersBtn').addEventListener('click', () => {
    Object.assign(state, {
      search: '', date: 'Any', status: 'Any', audience: 'Any', region: 'Any', title: 'Any', owner: 'Any', role: 'Any', product: 'Any', requestedBy: 'Any', productOwner: 'Any', portfolio: 'Any', tags: [], method: 'Any', goal: 'Any'
    });
    document.querySelectorAll('.filters select').forEach(sel => { if (sel.multiple) sel.selectedIndex = -1; else sel.value = 'Any'; });
    $('#globalSearch').value = '';
    render();
  });

  $('#copyPromptBtn').addEventListener('click', async () => {
    const text = $('#promptText').value;
    try { await navigator.clipboard.writeText(text); toast('Prompt copied'); } catch (_) { fallbackCopy(text); }
  });
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text; document.body.appendChild(ta); ta.select();
  document.execCommand('copy'); document.body.removeChild(ta);
  toast('Prompt copied');
}

function toast(msg) {
  const n = document.createElement('div');
  n.textContent = msg;
  n.style.cssText = 'position:fixed;right:16px;bottom:16px;background:#122333;color:#fff;padding:10px 12px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.15);z-index:1000;';
  document.body.appendChild(n);
  setTimeout(()=> n.remove(), 1400);
}

// Filter predicate
function matchRow(r) {
  const s = state;
  const textHit = !s.search || [r.title, r.owner, r.product, r.method, r.goal, ...(r.tags||[])].join(' ').toLowerCase().includes(s.search.toLowerCase());
  if (!textHit) return false;
  const fieldMatch = (field) => s[field] === 'Any' || String(r[field]) === s[field];
  if (!fieldMatch('date')) return false;
  if (!fieldMatch('status')) return false;
  if (!fieldMatch('audience')) return false;
  if (!fieldMatch('region')) return false;
  if (!fieldMatch('title')) return false;
  if (!fieldMatch('owner')) return false;
  if (!fieldMatch('role')) return false;
  if (!fieldMatch('product')) return false;
  if (!fieldMatch('requestedBy')) return false;
  if (!fieldMatch('productOwner')) return false;
  if (!fieldMatch('portfolio')) return false;
  if (!fieldMatch('method')) return false;
  if (!fieldMatch('goal')) return false;
  if (state.tags.length > 0) {
    const set = new Set(r.tags);
    if (!state.tags.every(t => set.has(t))) return false;
  }
  return true;
}

function renderTable(rows) {
  const tbody = $('#tableBody');
  tbody.innerHTML = '';
  rows.forEach(r => {
    const tr = document.createElement('tr');
    const linkIcon = `<svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 1 0-7.07-7.07L10.5 5.43" stroke="#0ea3d1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07l1.43-1.43" stroke="#0ea3d1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    tr.innerHTML = `
      <td title="${r.title}">${r.title}</td>
      <td>${r.date}</td>
      <td>${r.status}</td>
      <td>${r.region}</td>
      <td>${r.audience}</td>
      <td>${r.product}</td>
      <td>${r.method}</td>
      <td>${r.goal}</td>
      <td>${r.owner}</td>
      <td>${(r.tags||[]).join(', ')}</td>
      <td><a class="summary-link" href="${r.summary}" target="_blank" rel="noopener" aria-label="Open summary for ${r.title}">${linkIcon}</a></td>
    `;
    tbody.appendChild(tr);
  });
  $('#resultCount').textContent = rows.length;
}

function buildPrompt(rows) {
  // Collect active filters and their values
  const active = [];
  const labelMap = {
    date: 'Date', status: 'Research status', audience: 'AB / SB', region: 'Region', title: 'Title', owner: 'Owner', role: 'Role', product: 'Xero Product', requestedBy: 'Who requested', productOwner: 'Product owner', portfolio: 'Portfolio', tags: 'Tags', method: 'Research method', goal: 'Research goal'
  };
  for (const key of Object.keys(labelMap)) {
    const value = key === 'tags' ? (state.tags.length ? state.tags.join(', ') : 'Any') : state[key];
    if ((key === 'tags' && state.tags.length) || (value && value !== 'Any')) {
      active.push(`${labelMap[key]}: ${value}`);
    }
  }
  const focusBlock = active.length ? active.join('; ') : 'Any (no filters selected)';

  const sourcesList = rows.slice(0, 10).map(r => `- ${r.title} (${r.date})`).join('\n');

  const text = `Serve as a conversational research assistant for Xero employees.
Respond to user questions by finding and summarising relevant existing research and insights from the Xero_Research&Insights collection, especially regarding Xero users, their needs, pain points, and any other user-related insights.

Focus on the following parameters:
${focusBlock}

Use information only from this internal collection to ensure your answers are accurate and specific to Xero’s knowledge base.
- If a question is unclear, ask for more details before answering.
- Always list as many relevant resources as you can find.
- Prioritise insights mentioned in two or more sources.
- When answering based on only one source, say so clearly.
- Always provide the sources and their dates.
- If no relevant sources exist, direct the user to #research-and-insights-at-xero on Slack.

Potentially relevant sources (top ${Math.min(rows.length, 10)}):
${sourcesList}`;
  return text;
}

function render() {
  const rows = DATA.filter(matchRow);
  renderTable(rows);
  $('#promptText').value = buildPrompt(rows);
}

// --- Init ------------------------------------------------------------------
initFilters();
attachEvents();
render();
