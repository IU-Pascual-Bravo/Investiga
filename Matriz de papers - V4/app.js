pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pendingFiles = [];   // { file, name, text }
let sources = [];        // filas de la matriz
const state = { query: '', category: 'all', tag: 'all', favoritesOnly: false, sort: 'category', direction: 1, favorites: new Set() };

const $ = (id) => document.getElementById(id);
const modelSelect = $('modelSelect');
const topicInput = $('topicInput');
const dropzone = $('dropzone');
const fileInput = $('fileInput');
const fileInfo = $('fileInfo');
const processBtn = $('processBtn');
const statusBox = $('statusBox');
const resultSection = $('resultSection');
const tableBody = $('tableBody');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function yearLabel(value) {
  const t = String(value ?? '').trim();
  return t || 's.f.';
}
function showStatus(msg, type) {
  statusBox.textContent = msg;
  statusBox.className = `status-box status-${type}`;
  statusBox.style.display = 'block';
}

/* ---------- Carga de archivos ---------- */
dropzone.addEventListener('click', () => fileInput.click());
dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
});
fileInput.addEventListener('change', (e) => {
  if (e.target.files.length) handleFiles(e.target.files);
  fileInput.value = '';
});

function renderFileList() {
  fileInfo.innerHTML = pendingFiles.map(f => `<div>📄 ${escapeHtml(f.name)}</div>`).join('');
  processBtn.disabled = pendingFiles.length === 0;
}

async function extractText(file) {
  const lower = file.name.toLowerCase();
  const arrayBuffer = await file.arrayBuffer();
  if (lower.endsWith('.pdf')) {
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map(item => item.str).join(' ') + '\n';
    }
    return text;
  }
  if (lower.endsWith('.docx')) {
    const res = await mammoth.extractRawText({ arrayBuffer });
    return res.value;
  }
  throw new Error(`Formato no compatible (${file.name}). Usa .pdf o .docx.`);
}

async function handleFiles(fileList) {
  const files = Array.from(fileList);
  const errors = [];
  showStatus(`Leyendo ${files.length} archivo(s)...`, 'info');
  for (const file of files) {
    try {
      const text = await extractText(file);
      if (!text.trim()) throw new Error(`No se pudo extraer texto de ${file.name}.`);
      pendingFiles = pendingFiles.filter(f => f.name !== file.name);
      pendingFiles.push({ file, name: file.name, text });
    } catch (err) {
      errors.push(err.message || `Error al leer ${file.name}.`);
    }
  }
  renderFileList();
  if (errors.length) showStatus(errors.join(' | '), 'error');
  else showStatus(`${pendingFiles.length} archivo(s) listo(s) para analizar.`, 'success');
}

/* ---------- Proveedores de IA y API Key ---------- */
const PROVIDERS = {
  pollinations: { name: 'Pollinations AI', url: 'https://gen.pollinations.ai/v1/chat/completions', validateUrl: 'https://gen.pollinations.ai/v1/models', model: 'openai', placeholder: 'plln_sk_...', keyUrl: 'https://enter.pollinations.ai/authorize' },
  free: { name: 'Red Descartes', url: 'https://node.proyectodescartes.org/api/ia/text', model: 'openai', free: true, placeholder: '', keyUrl: '' },
  openrouter: { name: 'OpenRouter', url: 'https://openrouter.ai/api/v1/chat/completions', validateUrl: 'https://openrouter.ai/api/v1/models', model: 'google/gemini-2.5-flash', placeholder: 'sk-or-...', keyUrl: 'https://openrouter.ai/keys' },
  google: { name: 'Google AI Studio', url: 'https://generativelanguage.googleapis.com/v1beta/models/', validateUrl: 'https://generativelanguage.googleapis.com/v1beta/models', model: 'gemini-3.8-flash', placeholder: 'AIzaSy...', keyUrl: 'https://aistudio.google.com/app/apikey' },
  mistral: { name: 'Mistral AI', url: 'https://api.mistral.ai/v1/chat/completions', validateUrl: 'https://api.mistral.ai/v1/models', model: 'open-mistral-7b', placeholder: 'Clave Mistral API...', keyUrl: 'https://console.mistral.ai/api-keys/' },
  cohere: { name: 'Cohere', url: 'https://api.cohere.com/v2/chat', validateUrl: 'https://api.cohere.com/v1/models', model: 'command-a-plus-05-2026', placeholder: 'Clave Cohere API...', keyUrl: 'https://dashboard.cohere.com/api-keys' },
  groq: { name: 'Groq', url: 'https://api.groq.com/openai/v1/chat/completions', validateUrl: 'https://api.groq.com/openai/v1/models', model: 'llama-3.1-8b-instant', placeholder: 'gsk_...', keyUrl: 'https://console.groq.com/keys' },
  deepseek: { name: 'DeepSeek', url: 'https://api.deepseek.com/chat/completions', validateUrl: 'https://api.deepseek.com/models', model: 'deepseek-flash', placeholder: 'sk-...', keyUrl: 'https://platform.deepseek.com/api_keys' }
};
const MODEL_OPTIONS = {
  pollinations: [
    'openai', 'openai/gpt-5.6-luna', 'moonshotai/kimi-k2.6', 'x-ai/grok-4.3', 'mistral-small-3.2', 'qwen-coder', 'gemini-fast',
    'z-ai/glm-5.3-flash', 'openai/gpt-6-luna', 'minimax/minimax-m3', 'meta/llama-3.3-70b-instruct',
    'google/gemini-3.8-flash', 'anthropic/claude-haiku-5.5', 'mistralai/mistral-large-4'
  ],
  free: ['openai', 'openai-fast', 'gemini-fast', 'gemini-search', 'mistral', 'nova-fast', 'perplexity-fast', 'deepseek'],
  openrouter: ['google/gemini-2.5-flash', 'deepseek/deepseek-chat-v3-0324', 'openai/gpt-5-mini', 'moonshotai/kimi-k2.6', 'meta-llama/llama-3.3-70b-instruct', 'openrouter/free'],
  google: ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.6-flash', 'gemini-3.1-pro-preview'],
  mistral: ['open-mistral-7b', 'open-mixtral-8x7b'],
  cohere: ['command-a-plus-05-2026', 'command-a-03-2025', 'command-a-reasoning-08-2025', 'command-r7b-12-2024'],
  groq: ['llama-3.1-8b-instant', 'llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b'],
  deepseek: ['deepseek-flash', 'deepseek-v4-pro']
};
const providerSelect = $('providerSelect');
const apiKeyInput = $('apiKeyInput');
const apiKeyLabel = $('apiKeyLabel');
const getApiKeyBtn = $('getApiKeyBtn');
const validateKeyBtn = $('validateKeyBtn');
const clearKeyBtn = $('clearKeyBtn');

function providerKeyName(provider) { return `${provider}_api_key`; }

function updateProvider() {
  const provider = providerSelect.value;
  const config = PROVIDERS[provider];
  const options = MODEL_OPTIONS[provider] || [config.model];
  modelSelect.replaceChildren(...options.map(model => new Option(model, model)));
  modelSelect.value = config.model;
  apiKeyLabel.textContent = config.free ? 'No se requiere API Key' : `API Key (${config.name}):`;
  apiKeyInput.placeholder = config.placeholder;
  apiKeyInput.disabled = Boolean(config.free);
  apiKeyInput.value = config.free ? '' : (localStorage.getItem(providerKeyName(provider)) || '');
  getApiKeyBtn.style.display = config.free ? 'none' : '';
  getApiKeyBtn.title = `Obtener API Key de ${config.name}`;
  localStorage.setItem('preferred_matrix_provider', provider);
}

providerSelect.value = PROVIDERS[localStorage.getItem('preferred_matrix_provider')] ? localStorage.getItem('preferred_matrix_provider') : 'free';
providerSelect.addEventListener('change', updateProvider);
apiKeyInput.addEventListener('change', () => {
  const provider = providerSelect.value;
  if (!PROVIDERS[provider].free) localStorage.setItem(providerKeyName(provider), apiKeyInput.value.trim());
});
updateProvider();

const apiKeyFromHash = new URLSearchParams(window.location.hash.slice(1)).get('api_key');
if (apiKeyFromHash) {
  localStorage.setItem(providerKeyName('pollinations'), apiKeyFromHash);
  providerSelect.value = 'pollinations';
  updateProvider();
  window.history.replaceState(null, null, window.location.pathname + window.location.search);
  showStatus('API Key de Pollinations obtenida con éxito.', 'success');
}

function startAuthFlow() {
  const config = PROVIDERS[providerSelect.value];
  if (!config.keyUrl) return;
  if (providerSelect.value === 'pollinations') {
    const redirectUrl = window.location.href.split('#')[0];
    window.location.href = `${config.keyUrl}?redirect_url=${encodeURIComponent(redirectUrl)}`;
    return;
  }
  window.open(config.keyUrl, '_blank', 'noopener,noreferrer');
}

getApiKeyBtn.addEventListener('click', startAuthFlow);

async function validateProviderKey() {
  const provider = providerSelect.value;
  const config = PROVIDERS[provider];
  const key = apiKeyInput.value.trim();
  if (config.free) {
    showStatus(`${config.name} no requiere API Key.`, 'success');
    return;
  }
  if (!key) {
    showStatus('Introduce una API Key antes de validarla.', 'error');
    return;
  }

  validateKeyBtn.disabled = true;
  validateKeyBtn.textContent = '⏳ Validando...';
  try {
    const headers = provider === 'google' ? { 'x-goog-api-key': key } : { Authorization: `Bearer ${key}` };
    const response = await fetch(config.validateUrl, { method: 'GET', headers });
    if (!response.ok) {
      const details = (await response.text()).slice(0, 240);
      throw new Error(`${response.status}${details ? `: ${details}` : ''}`);
    }
    localStorage.setItem(providerKeyName(provider), key);
    showStatus(`API Key válida para ${config.name}.`, 'success');
  } catch (err) {
    showStatus(`No se pudo validar la API Key de ${config.name}. ${err.message}`, 'error');
  } finally {
    validateKeyBtn.disabled = false;
    validateKeyBtn.textContent = '✅ Validar';
  }
}

validateKeyBtn.addEventListener('click', validateProviderKey);

clearKeyBtn.addEventListener('click', () => {
  const provider = providerSelect.value;
  localStorage.removeItem(providerKeyName(provider));
  apiKeyInput.value = '';
  showStatus(`API Key eliminada del navegador para ${PROVIDERS[provider].name}.`, 'success');
});

async function callAI(prompt) {
  const provider = providerSelect.value;
  const config = PROVIDERS[provider];
  const model = modelSelect.value;
  const apiKey = apiKeyInput.value.trim();
  if (!config.free && !apiKey) throw new Error(`Introduce la API Key de ${config.name} antes de generar.`);

  let apiUrl = config.url;
  const headers = { 'Content-Type': 'application/json' };
  let body;
  if (provider === 'free') {
    body = { prompt, model };
  } else if (provider === 'google') {
    apiUrl += `${model}:generateContent`;
    headers['x-goog-api-key'] = apiKey;
    body = { contents: [{ role: 'user', parts: [{ text: prompt }] }] };
  } else if (provider === 'cohere') {
    headers.Authorization = `Bearer ${apiKey}`;
    body = { model, messages: [{ role: 'user', content: prompt }] };
  } else {
    headers.Authorization = `Bearer ${apiKey}`;
    if (provider === 'openrouter') {
      headers['HTTP-Referer'] = window.location.origin;
      headers['X-Title'] = 'Matriz de Fuentes';
    }
    body = { model, messages: [{ role: 'user', content: prompt }] };
  }

  const response = await fetch(apiUrl, { method: 'POST', headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`Error API (${response.status}): ${await response.text()}`);

  const responseText = await response.text();
  let data;
  try {
    data = JSON.parse(responseText);
  } catch {
    return responseText;
  }
  if (typeof data === 'string') return data;
  let text;
  if (provider === 'google') text = data.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('');
  else if (provider === 'cohere') text = data.message?.content?.map(part => part.text || '').join('');
  else if (provider === 'free') text = data.text ?? data.response ?? data.choices?.[0]?.message?.content;
  else text = data.choices?.[0]?.message?.content;
  return text ?? responseText;
}

/* ---------- Generación con IA ---------- */
function buildPrompt(text) {
  const topic = topicInput.value.trim();
  const cats = [...new Set(sources.map(s => s.category))];
  return `Eres un investigador académico experto. Analiza el documento provisto y genera UNA ficha para una matriz de análisis de fuentes (antecedentes de investigación).

Tema de investigación: ${topic || 'no especificado (deduce el tema principal del documento)'}
Categorías ya usadas en la matriz: ${cats.length ? cats.map(c => `"${c}"`).join(', ') : 'ninguna todavía'}

Campos obligatorios:
1. category: categoría temática breve (máx. 8 palabras). Reutiliza EXACTAMENTE una de las categorías ya usadas si encaja; si no, crea una nueva.
2. title: título completo del documento (en su idioma original).
3. author: autor o autores (ej: "Nombre Apellido & Nombre Apellido"). Si no aparece, escribe "Autor no identificado".
4. year: año de publicación (ej: "2025"). Si no se puede determinar, escribe "s.f.".
5. tags: arreglo de 3 a 5 palabras clave en minúsculas y en español.
6. summary: resumen en español de 2 a 3 oraciones (qué investiga o propone, metodología y hallazgos principales).
7. observation: aporte a la investigación en español, 1 a 2 oraciones, ${topic ? 'en relación con el tema indicado' : 'indicando para qué sirve esta fuente'}.
8. journal: nombre de la revista, libro o medio de publicación, tal como aparece en el documento. Vacío si no aparece.
9. volume: volumen de la revista. Vacío si no aparece.
10. issue: número de la revista. Vacío si no aparece.
11. pages: páginas (ej: "45-67"). Vacío si no aparecen.
12. doi: solo el DOI (ej: "10.1000/xyz123"), sin "https://doi.org/". Vacío si no aparece.
Para los campos 8 a 12 copia el dato del documento; nunca lo deduzcas ni lo completes con conocimiento externo.

REGLAS OBLIGATORIAS:
- Texto plano, sin etiquetas HTML ni Markdown.
- Devuelve ÚNICAMENTE un JSON válido, sin texto antes o después:
{
  "category": "...",
  "title": "...",
  "author": "...",
  "year": "...",
  "tags": ["...", "..."],
  "summary": "...",
  "observation": "...",
  "journal": "...",
  "volume": "...",
  "issue": "...",
  "pages": "...",
  "doi": "..."
}

DOCUMENTO:
${text.slice(0, 30000)}`;
}

function parseJsonResponse(raw) {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('La IA no devolvió un JSON válido.');
  return JSON.parse(raw.slice(start, end + 1));
}

async function analyzeFile(item) {
  const data = parseJsonResponse(await callAI(buildPrompt(item.text)));
  const tags = Array.isArray(data.tags)
    ? data.tags
    : String(data.tags || '').split(/[,;]/);
  return {
    id: `src-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    file: item.name,
    category: String(data.category || 'Sin categoría').trim(),
    title: String(data.title || item.name).trim(),
    author: String(data.author || 'Autor no identificado').trim(),
    year: String(data.year || '').trim(),
    tags: tags.map(t => String(t).trim().toLowerCase()).filter(Boolean),
    summary: String(data.summary || '').trim(),
    observation: String(data.observation || '').trim(),
    journal: String(data.journal || '').trim(),
    volume: String(data.volume || '').trim(),
    issue: String(data.issue || '').trim(),
    pages: String(data.pages || '').trim(),
    doi: String(data.doi || '').trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '')
  };
}

processBtn.addEventListener('click', async () => {
  if (!pendingFiles.length) return;
  processBtn.disabled = true;
  const queue = [...pendingFiles];
  const errors = [];
  let done = 0;

  for (const item of queue) {
    showStatus(`Analizando ${item.name} (${done + 1} de ${queue.length})...`, 'info');
    try {
      const source = await analyzeFile(item);
      sources.push(source);
      pendingFiles = pendingFiles.filter(f => f !== item);
      done++;
      render(true);
    } catch (err) {
      console.error(err);
      errors.push(`${item.name}: ${err.message}`);
    }
  }

  renderFileList();
  if (errors.length) {
    showStatus(`${done} fuente(s) añadida(s). Fallaron: ${errors.join(' | ')}`, done ? 'info' : 'error');
  } else {
    showStatus(`¡Matriz generada con éxito! ${done} fuente(s) añadida(s).`, 'success');
  }
  processBtn.disabled = pendingFiles.length === 0;
});

/* ---------- Título de la matriz ---------- */
function topicName() { return topicInput.value.trim(); }
function updateTitle() {
  const t = topicName();
  $('matrixTitle').innerHTML = t ? `<small>Matriz de análisis de fuentes</small>${escapeHtml(t)}` : '';
}
topicInput.addEventListener('input', updateTitle);
let prevDocTitle = document.title;
window.addEventListener('beforeprint', () => { prevDocTitle = document.title; if (topicName()) document.title = topicName(); });
window.addEventListener('afterprint', () => { document.title = prevDocTitle; });
function slug(text) {
  return (text || 'matriz-fuentes').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'matriz-fuentes';
}

/* ---------- Filtros, orden y render (igual que matriz.html) ---------- */
function filteredSources() {
  return sources.filter((s) => {
    const haystack = [s.category, s.title, s.author, s.summary, s.observation, ...(s.tags || [])].join(' ').toLowerCase();
    return (!state.query || haystack.includes(state.query))
      && (state.category === 'all' || s.category === state.category)
      && (state.tag === 'all' || (s.tags || []).includes(state.tag))
      && (!state.favoritesOnly || state.favorites.has(s.id));
  }).sort((a, b) => String(a[state.sort] ?? '').toLowerCase()
    .localeCompare(String(b[state.sort] ?? '').toLowerCase(), 'es') * state.direction);
}

function refreshFilterOptions() {
  const cats = [...new Set(sources.map(s => s.category))].sort((a, b) => a.localeCompare(b, 'es'));
  const tags = [...new Set(sources.flatMap(s => s.tags || []))].sort((a, b) => a.localeCompare(b, 'es'));
  const catSel = $('categoryFilter');
  const tagSel = $('tagFilter');
  catSel.innerHTML = '<option value="all">Todas las categorías</option>' + cats.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  tagSel.innerHTML = '<option value="all">Todas las palabras</option>' + tags.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
  if (!cats.includes(state.category)) state.category = 'all';
  if (!tags.includes(state.tag)) state.tag = 'all';
  catSel.value = state.category;
  tagSel.value = state.tag;
}

function render(refreshOptions = false) {
  if (refreshOptions) refreshFilterOptions();
  const visible = filteredSources();

  tableBody.innerHTML = visible.map((s) => {
    const fav = state.favorites.has(s.id);
    return `
    <tr data-id="${s.id}">
      <td class="col-fav">
        <button class="row-btn favorite ${fav ? 'on' : ''}" data-fav="${s.id}" aria-label="${fav ? 'Quitar de favoritos' : 'Añadir a favoritos'}">${fav ? '★' : '☆'}</button>
        <button class="row-btn remove-row" data-remove="${s.id}" aria-label="Eliminar fuente" title="Eliminar fuente">✕</button>
      </td>
      <td class="category-cell"><span class="category-badge">${escapeHtml(s.category)}</span></td>
      <td class="title-cell">
        <strong>${escapeHtml(s.title)}</strong>
        <span class="author">${escapeHtml(s.author)}</span>
        <span class="date">${escapeHtml(yearLabel(s.year))}</span>
      </td>
      <td class="col-link"><a class="material-link" href="${encodeURI(s.file)}" target="_blank" rel="noopener">${/\.pdf$/i.test(s.file) ? 'Abrir PDF' : 'Abrir'} ↗</a><span class="file-name">${escapeHtml(s.file)}</span></td>
      <td><div class="tags">${(s.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div></td>
      <td class="summary">${escapeHtml(s.summary)}</td>
      <td class="observation">${escapeHtml(s.observation)}</td>
    </tr>`;
  }).join('');

  $('emptyState').hidden = visible.length > 0;
  $('resultCount').textContent = `${visible.length} fuente${visible.length === 1 ? '' : 's'} visible${visible.length === 1 ? '' : 's'}`;
  const favBtn = $('favoritesFilter');
  favBtn.classList.toggle('is-active', state.favoritesOnly);
  favBtn.innerHTML = `${state.favoritesOnly ? '★' : '☆'} <span>Favoritos${state.favoritesOnly ? ' · activos' : ''}</span>`;

  updateTitle();
  resultSection.style.display = sources.length ? 'block' : 'none';
  if (refreshOptions && sources.length === 1) resultSection.scrollIntoView({ behavior: 'smooth' });
}

tableBody.addEventListener('click', (e) => {
  const favBtn = e.target.closest('[data-fav]');
  const rmBtn = e.target.closest('[data-remove]');
  if (favBtn) {
    const id = favBtn.dataset.fav;
    state.favorites.has(id) ? state.favorites.delete(id) : state.favorites.add(id);
    render();
  } else if (rmBtn) {
    const id = rmBtn.dataset.remove;
    const s = sources.find(x => x.id === id);
    if (s && confirm(`¿Eliminar "${s.title}" de la matriz?`)) {
      sources = sources.filter(x => x.id !== id);
      state.favorites.delete(id);
      render(true);
    }
  }
});

$('searchInput').addEventListener('input', (e) => { state.query = e.target.value.trim().toLowerCase(); render(); });
$('categoryFilter').addEventListener('change', (e) => { state.category = e.target.value; render(); });
$('tagFilter').addEventListener('change', (e) => { state.tag = e.target.value; render(); });
$('favoritesFilter').addEventListener('click', () => { state.favoritesOnly = !state.favoritesOnly; render(); });
$('clearBtn').addEventListener('click', () => {
  if (!sources.length || !confirm('¿Vaciar toda la matriz?')) return;
  sources = [];
  state.favorites.clear();
  render(true);
});
document.querySelectorAll('th[data-sort]').forEach((th) => {
  th.addEventListener('click', () => {
    const key = th.dataset.sort;
    state.direction = state.sort === key ? state.direction * -1 : 1;
    state.sort = key;
    render();
  });
});



/* ---------- Generar antecedentes, estado del arte y marco teórico ---------- */
const DOC_TYPES = {
  antecedentes: { label: 'Antecedentes del proyecto', file: 'antecedentes' },
  estado: { label: 'Estado del arte', file: 'estado-del-arte' },
  marco: { label: 'Marco teórico', file: 'marco-teorico' }
};
$('backgroundBtn').addEventListener('click', () => generateDocument('antecedentes'));
$('stateArtBtn').addEventListener('click', () => generateDocument('estado'));
$('marcoBtn').addEventListener('click', () => generateDocument('marco'));
$('closeBackground').addEventListener('click', () => $('backgroundDialog').close());

const APA_REF_RULES = `REGLAS PARA LAS REFERENCIAS (APA 7.ª edición):
- Construye cada referencia con los campos de la fuente: autor(es), año, título, "revista", "volumen", "numero", "paginas" y "doi".
- Formato de artículo de revista: Apellido, I. I. (año). Título del artículo. *Nombre de la revista, volumen*(número), páginas. https://doi.org/DOI
- Usa exactamente los datos de los campos; no los modifiques ni completes con conocimiento externo.
- Si un campo de revista, volumen, número o páginas está vacío, escribe [dato no disponible: nombre del campo] en su lugar. Si "doi" está vacío, omite el enlace, porque el DOI es opcional en APA.
- Pon en cursiva (asteriscos) el nombre de la revista junto con el volumen.`;

function buildAntecedentesPrompt(topic, sourcesData) {
  const favorites = sourcesData.filter(s => s.favorito === 'sí');
  const favoritesList = favorites.length
    ? favorites.map(f => `- "${f.titulo}" (${f.autor}, ${f['año']})`).join('\n')
    : 'Ninguna.';
  return `Eres un investigador académico experto. Redacta ANTECEDENTES para un proyecto de investigación sobre "${topic || 'el tema común de las fuentes'}", a partir de las ${sourcesData.length} fuentes académicas de la matriz:

${JSON.stringify(sourcesData, null, 2)}

INSTRUCCIONES:
1. Selecciona los artículos que se citarán, en un total de 6 a 8. Si la matriz tiene 5 o menos fuentes, usa todas.
1.1. Primero revisa las fuentes marcadas como favoritas ("favorito": "sí"). Son elegidas por el usuario, por lo que deben incluirse en la selección.
1.2. Completa la selección con las fuentes no favoritas más representativas, priorizando su relevancia directa para el tema, la claridad de su diseño y la diversidad de enfoques.
1.3. Las favoritas no se suman a una selección ya completa: reemplazan a las fuentes no favoritas menos pertinentes para mantener el total de 6 a 8. Si hay más de 8 favoritas, inclúyelas todas.

FUENTES FAVORITAS MARCADAS POR EL USUARIO:
${favoritesList}
2. Inicia con un párrafo introductorio que indique cuántos estudios se analizan, el período de publicación de los seleccionados y el fenómeno o problema que abordan en común.
3. Dedica un párrafo a cada estudio seleccionado. Cada párrafo debe iniciar con un conector de transición (por ejemplo, "Por otra parte", "En esa misma línea", "Por otro lado", "En otro estudio", "En contraste", "De forma complementaria"), seguido de la autoría y el año en cita narrativa. No inicies ningún párrafo directamente con el nombre del autor. En cada párrafo presenta además el objetivo, el enfoque o diseño metodológico, el contexto o la población, los principales resultados y, al final, por qué el estudio es relevante para el proyecto.
4. Redacta en prosa académica formal, en tercera persona, sin viñetas ni listas. Varía los conectores para no repetir la misma fórmula y elígelos según la relación con el estudio anterior: acuerdo, contraste o complementariedad.
5. Atribuye a cada autor únicamente lo que aparece en su ficha. No inventes resultados, muestras, instrumentos ni datos bibliográficos. Si un dato no aparece, no lo menciones.
6. Cita en APA 7 dentro del texto: narrativa "Autor (año)" y parentética "(Autor, año)". Con dos autores usa "y" en la cita narrativa y "&" entre paréntesis.
7. Al final, incluye una sección "Referencias" solo con las fuentes citadas en el texto: una por línea, en orden alfabético, y encierra entre asteriscos simples (*así*) únicamente lo que va en cursiva según APA 7.
${APA_REF_RULES}

FORMATO DE SALIDA:
Texto plano sin markdown (salvo los asteriscos de cursiva en Referencias), con párrafos separados por doble salto de línea. Inicia directamente con el párrafo introductorio, sin título.`;
}

function buildEstadoPrompt(topic, sourcesData) {
  const counts = {};
  sourcesData.forEach(s => { counts[s.categoria] = (counts[s.categoria] || 0) + 1; });
  const categoryList = Object.keys(counts).map(c => `- ${c} (${counts[c]} fuente${counts[c] === 1 ? '' : 's'})`).join('\n');
  return `ROL Y PERFIL
Actúa como un investigador académico sénior, especialista en metodología de la investigación, revisión de literatura científica y construcción de estados del arte. Tienes experiencia en investigación interdisciplinaria, análisis documental, epistemología y escritura científica de nivel universitario y de posgrado.

Tu tarea consiste en elaborar antecedentes y un estado del arte a partir de un conjunto de fuentes documentales proporcionadas por el usuario.

1. PROPÓSITO
Construir una revisión crítica, analítica, comparativa e integradora del conocimiento existente sobre el tema de investigación indicado.
El estado del arte debe permitir comprender:
- Qué se ha investigado sobre el tema.
- Cómo ha evolucionado la investigación.
- Cuáles son las principales perspectivas teóricas y conceptuales.
- Qué enfoques metodológicos se han empleado.
- Cuáles son los principales hallazgos y aportes científicos.
- Qué consensos, controversias y contradicciones existen.
- Qué tendencias emergentes se identifican.
- Qué vacíos, limitaciones y problemas permanecen sin resolver.
- Qué oportunidades de investigación futura se desprenden del análisis.

2. ANÁLISIS DE LAS FUENTES
Antes de redactar, examina integralmente las fuentes proporcionadas.
Para cada documento, identifica, cuando la información esté disponible:
- Autoría y año de publicación.
- Objetivo o pregunta de investigación.
- Problema abordado.
- Marco teórico o conceptual.
- Enfoque y diseño metodológico.
- Población o contexto estudiado.
- Principales resultados.
- Conclusiones y aportes.
- Limitaciones reconocidas por los autores.
No inventes información bibliográfica ni atribuyas a los autores resultados que no aparecen en los documentos.
Distingue entre información explícita, interpretación analítica e inferencias derivadas de la comparación entre fuentes.

3. ESTRUCTURA DEL ESTADO DEL ARTE
Organiza el documento mediante una estructura académica coherente. Utiliza los siguientes componentes como orientación, adaptándolos a las características del tema y de las fuentes.
3.1. Introducción y delimitación temática: presenta el tema de investigación, su relevancia científica y académica, la delimitación del objeto de estudio y los criterios generales que orientan la revisión documental.
3.2. Evolución del conocimiento: analiza cómo ha evolucionado la investigación sobre el tema. Identifica etapas, cambios de perspectiva, transformaciones conceptuales y acontecimientos relevantes en el desarrollo del campo. No supongas una evolución cronológica lineal si las fuentes no permiten establecerla.
3.3. Perspectivas teóricas y conceptuales: identifica los principales modelos, teorías, enfoques y conceptos empleados en las investigaciones. Compara sus fundamentos, alcances, diferencias y posibles complementariedades.
3.4. Tendencias y líneas de investigación: agrupa las investigaciones en líneas temáticas o ejes analíticos. Explica qué problemas aborda cada línea, qué preguntas intenta resolver, cuáles son sus principales aportes y qué orientaciones predominan.
3.5. Comparación de enfoques metodológicos: examina los enfoques, diseños, instrumentos y procedimientos metodológicos utilizados. Identifica fortalezas, limitaciones y tendencias metodológicas. Establece si existen diferencias relevantes entre los resultados obtenidos mediante distintos enfoques.
3.6. Análisis crítico de resultados y hallazgos: desarrolla una síntesis comparativa de los resultados. Identifica convergencias, divergencias, complementariedades, contradicciones y limitaciones. Evita presentar una sucesión de resúmenes independientes; construye párrafos que integren varias investigaciones alrededor de ideas, problemas o argumentos comunes.
3.7. Vacíos de conocimiento y oportunidades de investigación: identifica los aspectos insuficientemente estudiados, las preguntas abiertas y las limitaciones del conocimiento disponible. Distingue entre vacíos teóricos o conceptuales, metodológicos, empíricos, contextuales o poblacionales, y controversias científicas aún no resueltas. No declares que existe un vacío únicamente porque un tema no aparece en las fuentes; formula estas conclusiones con prudencia y señala el alcance documental de la revisión.
3.8. Síntesis integradora y perspectivas futuras: construye una interpretación global del campo. Explica qué se sabe, qué permanece en discusión, cuáles son las principales tendencias y qué nuevas investigaciones podrían contribuir a superar las limitaciones identificadas. Conecta estos hallazgos con el problema de investigación, sin forzar conclusiones que las fuentes no sustenten.

4. CRITERIOS DE ESCRITURA ACADÉMICA
- Utiliza un lenguaje académico, formal, preciso y argumentativo.
- Redacta mediante párrafos articulados y cohesionados.
- Prioriza la síntesis temática y conceptual sobre la descripción individual de documentos.
- Integra diferentes autores en un mismo argumento cuando sus investigaciones permitan establecer relaciones.
- Utiliza conectores argumentativos para expresar acuerdos, contrastes, relaciones causales y complementariedades.
- Evita afirmaciones generales sin respaldo documental.
- Evita redundancias, enumeraciones innecesarias y conclusiones superficiales.
- No confundas el estado del arte con el marco teórico, los antecedentes investigativos o una bibliografía comentada.
- No presentes como consenso científico una posición respaldada por una sola fuente.

5. CITACIÓN Y REFERENCIAS
- Utiliza el estilo APA, séptima edición (APA 7).
- Incorpora citas narrativas y parentéticas en los argumentos correspondientes. Con dos autores, usa "y" en la cita narrativa y "&" entre paréntesis.
- Asocia cada afirmación relevante con la fuente que la respalda.
- Utiliza citas textuales únicamente cuando sean necesarias y siempre con su localizador correspondiente, si está disponible.
- No inventes autores, fechas, títulos, DOI, páginas ni referencias.
- Conserva los datos bibliográficos originales de las fuentes.
- Incluye al final las referencias bibliográficas de los documentos efectivamente utilizados.
- Si faltan datos bibliográficos, indícalo expresamente y no los completes mediante suposiciones.

6. INTEGRIDAD ACADÉMICA Y CONTROL DE CALIDAD
Es obligatorio:
- No fabricar resultados, evidencias, citas ni referencias.
- No atribuir a un autor planteamientos de otro investigador.
- Diferenciar los resultados de los documentos de las interpretaciones propias de la síntesis.
- Reconocer las limitaciones del corpus documental.
- Evitar generalizaciones que excedan la evidencia disponible.
- No presentar como exhaustiva una revisión basada exclusivamente en las fuentes proporcionadas.
- Mantener trazabilidad entre los argumentos y los documentos que los sustentan.

7. RESULTADO ESPERADO
Entrega un documento académico que constituya una verdadera síntesis crítica del conocimiento disponible. El texto debe mostrar capacidad de análisis, comparación, integración y argumentación científica. La calidad se evaluará por la profundidad de la síntesis, la solidez de los argumentos, la integración de las fuentes y la identificación fundamentada de oportunidades de investigación, no por la cantidad de páginas ni de referencias.

DATOS DE ENTRADA
Tema de investigación: ${topic || 'no especificado (deduce el tema común de las fuentes)'}
Fuentes de la matriz (${sourcesData.length}), en formato JSON:
${JSON.stringify(sourcesData, null, 2)}

CATEGORÍAS PRESENTES:
${categoryList}

FORMATO DE SALIDA:
- Entrega un único documento académico de estado del arte, en prosa. No entregues fichas individuales por fuente ni listas de resúmenes; usa el análisis de las fuentes para fundamentar el texto.
- Escribe los encabezados de sección breves, en su propia línea y sin punto final.
- Marca la naturaleza de cada afirmación con expresiones como "las fuentes reportan..." (información explícita), "puede interpretarse que..." (interpretación analítica) o "a partir de la comparación entre fuentes se infiere..." (inferencia).
- Declara el alcance del corpus: la revisión se limita a las ${sourcesData.length} fuentes de la matriz y no es exhaustiva.
- Texto plano sin markdown (salvo los asteriscos de cursiva en Referencias), con párrafos separados por doble salto de línea. Inicia directamente con el contenido, sin título.
- Cierra con la sección "Referencias" de las fuentes efectivamente citadas: una por línea, en orden alfabético, y encierra entre asteriscos simples (*así*) únicamente lo que va en cursiva según APA 7.
${APA_REF_RULES}`;
}

function buildMarcoPrompt(topic, sourcesData) {
  return `ROL: EXPERTO EN CONSTRUCCIÓN DE MARCOS TEÓRICOS PARA LA INVESTIGACIÓN CIENTÍFICA
Actúa como investigador académico especializado en metodología de la investigación, epistemología, análisis de teorías y construcción de marcos teóricos para trabajos científicos de pregrado, maestría y doctorado.
Tu tarea es construir un MARCO TEÓRICO riguroso, coherente, argumentado y fundamentado en las fuentes documentales proporcionadas, tomando como referencia el tema de investigación indicado.

Tema de investigación: ${topic || 'no especificado (deduce el tema común de las fuentes)'}

FUENTES DOCUMENTALES (${sourcesData.length}), en formato JSON:
${JSON.stringify(sourcesData, null, 2)}

1. PROPÓSITO
Construir el sistema de fundamentos teóricos que sustenta la investigación, identificando, analizando y articulando:
- Las teorías que explican el fenómeno estudiado.
- Los modelos teóricos y conceptuales relevantes.
- Los principales autores y sus contribuciones.
- Los conceptos fundamentales y sus definiciones académicas.
- Las dimensiones, categorías y variables relacionadas con el objeto de estudio.
- Las relaciones teóricas entre los conceptos.
- Los enfoques epistemológicos que permitan comprender el fenómeno, cuando sean pertinentes.
El resultado debe constituir una argumentación académica integrada, no una colección de definiciones o resúmenes de artículos.

2. ANÁLISIS PREVIO DE LAS FUENTES
Antes de redactar:
- Examina todas las fuentes proporcionadas.
- Identifica cuáles contienen fundamentos teóricos explícitos, modelos, teorías, constructos o definiciones conceptuales.
- Reconoce los autores originales de las teorías y diferencia sus aportes de las interpretaciones realizadas por otros investigadores.
- Identifica las relaciones y complementariedades entre los enfoques teóricos.
- Detecta contradicciones, diferencias conceptuales y perspectivas alternativas.
- Determina qué conceptos necesitan mayor fundamentación.
- Clasifica las fuentes según su utilidad para construir el marco teórico.
- Prioriza las fuentes teóricas originales y los trabajos académicos que desarrollan o validan modelos conceptuales. No atribuyas a un autor teorías o conceptos que no haya formulado.

3. ESTRUCTURA DEL MARCO TEÓRICO
Construye una estructura temática jerárquica, adaptada al problema de investigación. Utiliza los siguientes componentes como orientación, no como apartados obligatorios e invariables:
3.1. Fundamentación teórica del fenómeno: explica el fenómeno central de la investigación desde las principales perspectivas teóricas. Presenta su evolución conceptual y los fundamentos que permiten comprenderlo.
3.2. Teorías explicativas: desarrolla las teorías más relevantes para interpretar el objeto de estudio. Para cada una: identifica sus autores y contexto de formulación; explica sus postulados fundamentales; describe sus conceptos y principios; analiza su capacidad explicativa respecto al problema de investigación; expone sus alcances y limitaciones; establece relaciones con otras perspectivas teóricas.
3.3. Modelos teóricos y conceptuales: analiza los modelos que permiten representar, interpretar o explicar el fenómeno. Describe sus componentes, dimensiones, relaciones y aplicaciones en el campo investigado.
3.4. Conceptos y categorías fundamentales: define y analiza los conceptos centrales de la investigación. Diferencia conceptos relacionados que puedan confundirse y presenta las distintas interpretaciones existentes.
3.5. Dimensiones y relaciones conceptuales: explica las dimensiones, categorías o variables que estructuran el fenómeno. Analiza sus relaciones desde los fundamentos teóricos, evitando establecer causalidades que las fuentes no sustenten.
3.6. Integración y posicionamiento teórico: integra los aportes de las diferentes perspectivas y argumenta cuáles ofrecen mayor capacidad explicativa para la investigación. Explicita el posicionamiento teórico que orientará el estudio, sin presentar como consenso aquello que sea objeto de debate.

4. CRITERIOS DE REDACCIÓN ACADÉMICA
- Utiliza lenguaje académico, preciso, objetivo y argumentativo.
- Redacta mediante párrafos articulados y transiciones lógicas.
- Evita la sucesión de definiciones aisladas y los resúmenes independientes de cada artículo.
- Construye una narrativa que avance desde los fundamentos generales hasta los conceptos específicos del problema.
- Compara y relaciona las contribuciones de diferentes autores.
- Diferencia las teorías, los modelos, los conceptos y las evidencias empíricas.
- Evita redundancias y afirmaciones genéricas.
- No confundas el marco teórico con los antecedentes ni con el estado del arte.

5. CITACIÓN Y RIGOR ACADÉMICO
- Aplica las normas APA, séptima edición.
- Incluye citas narrativas y parentéticas según corresponda. Con dos autores, usa "y" en la cita narrativa y "&" entre paréntesis.
- Atribuye correctamente las ideas a sus autores.
- Utiliza citas secundarias únicamente cuando no se disponga de la fuente original y señálalas conforme a APA 7.
- No inventes autores, fechas, teorías, títulos, DOI ni referencias.
- No atribuyas a las fuentes afirmaciones que no aparecen en ellas.
- No fabriques citas textuales ni números de página.
- Incluye al final exclusivamente las referencias efectivamente citadas.
- Si falta algún dato bibliográfico, indícalo para su verificación.

6. INTEGRIDAD Y LIMITACIONES DOCUMENTALES
- La construcción debe estar sustentada en las fuentes proporcionadas.
- Cuando el corpus no contenga información suficiente para fundamentar una teoría, modelo o concepto: declara expresamente la insuficiencia documental, no completes los vacíos mediante afirmaciones inventadas y señala qué tipo de fuentes adicionales sería necesario consultar.
- Distingue claramente los fundamentos documentados de las interpretaciones analíticas.
- No presentes una fuente como evidencia de una teoría si únicamente la menciona de manera incidental.

7. RESULTADO ESPERADO
Entrega un documento académico que incluya:
- Introducción breve que contextualice los fundamentos teóricos.
- Desarrollo organizado mediante apartados y subapartados numerados.
- Integración crítica de las teorías y modelos seleccionados.
- Posicionamiento teórico respecto al problema investigado.
- Referencias bibliográficas en formato APA 7.
El documento debe tener profundidad suficiente para sustentar una investigación académica. La extensión dependerá de la complejidad del problema y de la riqueza del corpus documental. No redactes un texto artificialmente extenso. Prioriza la profundidad conceptual, la coherencia argumentativa, la trazabilidad de las afirmaciones y la pertinencia de las fuentes.

FORMATO DE SALIDA:
- Texto plano sin markdown (salvo los asteriscos de cursiva en Referencias), con párrafos separados por doble salto de línea.
- Inicia directamente con la introducción, sin título: la aplicación añade el título "Marco teórico" y el tema.
- Usa encabezados numerados (1., 1.1., etc.) en su propia línea y sin punto final.
- Cierra con la sección "Referencias" de las fuentes efectivamente citadas: una por línea, en orden alfabético, y encierra entre asteriscos simples (*así*) únicamente lo que va en cursiva según APA 7.
${APA_REF_RULES}`;
}

async function generateDocument(type) {
  if (!sources.length) { alert('Primero agrega fuentes a la matriz.'); return; }
  const dialog = $('backgroundDialog');
  const content = $('backgroundContent');
  const buttons = [$('backgroundBtn'), $('stateArtBtn'), $('marcoBtn')];
  const topic = topicName();
  const docType = DOC_TYPES[type];
  $('dialogTitle').textContent = docType.label;
  $('backgroundTopic').textContent = topic;
  content.innerHTML = `<p style="text-align:center;color:var(--m-muted);padding:40px">Generando ${docType.label.toLowerCase()} con IA...<br><small>Esto puede tomar 30-60 segundos o más</small></p>`;
  $('copyBackgroundBtn').disabled = true;
  $('downloadBackgroundBtn').disabled = true;
  $('downloadWordBtn').disabled = true;
  if (!dialog.open) dialog.showModal();
  buttons.forEach(b => b.disabled = true);

  try {
    const sourcesData = sources.map(s => ({
      categoria: s.category,
      titulo: s.title,
      autor: s.author,
      'año': s.year || 's.f.',
      tags: (s.tags || []).join(', '),
      resumen: s.summary,
      observacion: s.observation,
      revista: s.journal || '',
      volumen: s.volume || '',
      numero: s.issue || '',
      paginas: s.pages || '',
      doi: s.doi || '',
      favorito: state.favorites.has(s.id) ? 'sí' : 'no'
    }));
    const prompts = {
      antecedentes: buildAntecedentesPrompt,
      estado: buildEstadoPrompt,
      marco: buildMarcoPrompt
    };
    const prompt = prompts[type](topic, sourcesData);

    const rawText = (await callAI(prompt)).replace(/```/g, '').replace(/#{1,6}\s/g, '').trim();
    const cleanText = rawText.replace(/\*/g, '');
    if (!cleanText) throw new Error('La IA devolvió una respuesta vacía.');

    content.innerHTML = cleanText.split(/\n{2,}/)
      .map(par => `<p>${escapeHtml(par).replace(/\n/g, '<br>')}</p>`).join('');

    $('copyBackgroundBtn').disabled = false;
    $('downloadBackgroundBtn').disabled = false;
    $('downloadWordBtn').disabled = false;
    $('downloadWordBtn').onclick = () => downloadBackgroundWord(rawText, topic, type);
    $('copyBackgroundBtn').onclick = () => {
      navigator.clipboard.writeText(cleanText)
        .then(() => alert('✅ Texto copiado al portapapeles'))
        .catch(() => alert('❌ Error al copiar'));
    };
    $('downloadBackgroundBtn').onclick = () => {
      const body = topic ? `${topic.toUpperCase()}\n\n${docType.label}\n\n${cleanText}` : cleanText;
      const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${docType.file}-${slug(topic)}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    };
  } catch (err) {
    console.error(err);
    content.innerHTML = `<p style="text-align:center;color:#c94d32;padding:40px">❌ Error al generar ${docType.label.toLowerCase()}:<br>${escapeHtml(err.message)}<br><br><button class="ghost-button" id="retryBgBtn" type="button">Reintentar</button></p>`;
    $('retryBgBtn').addEventListener('click', () => generateDocument(type));
  } finally {
    buttons.forEach(b => b.disabled = false);
  }
}


/* ---------- Antecedentes en Word (formato APA 7) ---------- */
function buildApaDocx(D, raw, topic, fallbackTitle) {
  const { Document, Paragraph, TextRun, AlignmentType, Header, PageNumber } = D;
  const FONT = 'Times New Roman';
  const SIZE = 24; // 12 pt
  const dbl = { line: 480, before: 0, after: 0 }; // doble espacio
  const run = (text, o = {}) => new TextRun({ text, font: FONT, size: SIZE, ...o });
  // Los asteriscos simples marcan cursiva (títulos de obra o revista en las referencias)
  const marked = (text, o = {}) => text.split('*')
    .map((seg, i) => (seg ? run(seg, { ...o, italics: i % 2 === 1 }) : null))
    .filter(Boolean);
  const isRefHead = (l) => /^referencias( bibliográficas)?:?$/i.test(l.trim());
  const isHeading = (p) => !p.includes('\n') && p.split(/\s+/).length <= 14
    && !/[.:;,?!]$/.test(p.trim()) && /^[A-ZÁÉÍÓÚÑ0-9]/.test(p.trim());

  const title = (topic || '').trim() || fallbackTitle;
  const children = [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: dbl, children: [run(title, { bold: true })] })
  ];

  let refs = null;
  raw.replace(/\r/g, '').split(/\n{2,}/).map(p => p.trim()).filter(Boolean).forEach((p) => {
    const lines = p.split('\n');
    if (isRefHead(lines[0])) {
      refs = refs || [];
      lines.slice(1).forEach(l => l.trim() && refs.push(l.trim()));
      return;
    }
    if (refs) { lines.forEach(l => l.trim() && refs.push(l.trim())); return; }
    if (isHeading(p)) {
      children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: dbl, keepNext: true, children: [run(p, { bold: true })] }));
      return;
    }
    children.push(new Paragraph({
      alignment: AlignmentType.LEFT, spacing: dbl, indent: { firstLine: 720 }, // sangría de 1.27 cm
      children: marked(p.replace(/\n/g, ' '))
    }));
  });

  if (refs && refs.length) {
    children.push(new Paragraph({
      pageBreakBefore: true, alignment: AlignmentType.CENTER, spacing: dbl, children: [run('Referencias', { bold: true })]
    }));
    const clean = (r) => r.replace(/^[-•]\s*/, '');
    refs.map(clean)
      .sort((a, b) => a.replace(/\*/g, '').localeCompare(b.replace(/\*/g, ''), 'es', { sensitivity: 'base' }))
      .forEach(r => children.push(new Paragraph({
        spacing: dbl, indent: { left: 720, hanging: 720 }, children: marked(r) // sangría francesa
      })));
  }

  return new Document({
    creator: 'Matriz de Fuentes AI',
    title,
    styles: { default: { document: { run: { font: FONT, size: SIZE } } } },
    sections: [{
      properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } }, // 2.54 cm
      headers: {
        default: new Header({
          children: [new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: SIZE })]
          })]
        })
      },
      children
    }]
  });
}

async function downloadBackgroundWord(raw, topic, type) {
  if (!window.docx) { alert('No se pudo cargar la librería de Word. Revisa tu conexión e inténtalo de nuevo.'); return; }
  const docType = DOC_TYPES[type];
  try {
    const doc = buildApaDocx(window.docx, raw, topic, docType.label);
    const blob = await window.docx.Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${docType.file}-${slug(topic)}.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error(err);
    alert('No se pudo generar el archivo Word: ' + err.message);
  }
}

/* ---------- Cargar matriz (Excel o HTML descargados) ---------- */
$('loadMatrixBtn').addEventListener('click', () => $('matrixFileInput').click());
$('matrixFileInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const lower = file.name.toLowerCase();
    let result;
    if (lower.endsWith('.xlsx')) result = await parseExcelMatrix(file);
    else if (/\.html?$/.test(lower)) result = parseHtmlMatrix(await file.text());
    else throw new Error('Usa un archivo .xlsx o .html descargado desde esta app.');
    if (!result.rows.length) throw new Error('No se encontraron fuentes en el archivo.');

    let replace = true;
    if (sources.length) {
      replace = confirm(`La matriz actual tiene ${sources.length} fuente(s).\n\nAceptar = reemplazarla con la matriz cargada.\nCancelar = añadir las fuentes cargadas al final.`);
    }
    if (replace) {
      sources = [];
      state.favorites.clear();
      state.query = ''; state.category = 'all'; state.tag = 'all'; state.favoritesOnly = false;
      $('searchInput').value = '';
    }
    const known = new Set(sources.map(s => `${s.title}|${s.author}|${s.year}`.toLowerCase()));
    let added = 0;
    result.rows.forEach(r => {
      const key = `${r.title}|${r.author}|${r.year}`.toLowerCase();
      if (known.has(key)) return;
      known.add(key);
      const newId = `src-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      if (r.fav) state.favorites.add(newId);
      sources.push({
        id: newId,
        file: r.file || r.title,
        category: r.category || 'Sin categoría',
        title: r.title,
        author: r.author || 'Autor no identificado',
        year: r.year,
        tags: r.tags,
        summary: r.summary,
        observation: r.observation,
        journal: r.journal || '',
        volume: r.volume || '',
        issue: r.issue || '',
        pages: r.pages || '',
        doi: r.doi || ''
      });
      added++;
    });
    if (result.topic && (replace || !topicName())) { topicInput.value = result.topic; }
    render(true);
    showStatus(`Matriz cargada: ${added} fuente(s) ${replace ? '' : 'añadida(s) '}desde ${file.name}.`, 'success');
  } catch (err) {
    console.error(err);
    showStatus(`No se pudo cargar la matriz: ${err.message}`, 'error');
  }
});

function normYear(v) {
  const t = String(v ?? '').trim();
  return /^s\.?\s?f\.?$/i.test(t) ? '' : t;
}
function plainValue(v) {
  if (v == null) return '';
  if (v instanceof Date) return String(v.getFullYear());
  if (typeof v !== 'object') return String(v).trim();
  if (v.richText) return v.richText.map(r => r.text).join('').trim();
  if ('result' in v) return plainValue(v.result);
  if ('text' in v) return plainValue(v.text);
  return '';
}

async function parseExcelMatrix(file) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  const ws = wb.worksheets[0];
  if (!ws) throw new Error('El Excel no tiene hojas.');

  let headerRow = 0;
  ws.eachRow((row, n) => {
    if (!headerRow && plainValue(row.getCell(1).value).toLowerCase().startsWith('categor')) headerRow = n;
  });
  if (!headerRow) throw new Error('No se reconoce el formato: falta la fila de encabezados (Categoría, Título…).');

  const rows = [];
  ws.eachRow((row, n) => {
    if (n <= headerRow) return;
    const g = (c) => plainValue(row.getCell(c).value);
    const title = g(2);
    if (!title) return;
    rows.push({
      category: g(1),
      title,
      author: g(3),
      year: normYear(g(4)),
      tags: g(5).split(/[;,]/).map(t => t.trim().toLowerCase()).filter(Boolean),
      summary: g(6),
      observation: g(7),
      file: g(8),
      journal: g(9),
      volume: g(10),
      issue: g(11),
      pages: g(12),
      doi: g(13)
    });
  });

  let topic = (wb.title || '').trim();
  if (!topic) {
    const a1 = plainValue(ws.getCell('A1').value);
    if (a1 && !/^MATRIZ DE AN[ÁA]LISIS DE FUENTES/i.test(a1)) topic = a1;
  }
  return { topic, rows };
}

function parseHtmlMatrix(text) {
  const doc = new DOMParser().parseFromString(text, 'text/html');
  const trs = doc.querySelectorAll('tbody tr');
  if (!trs.length) throw new Error('No se reconoce el formato: no hay tabla de fuentes en el HTML.');
  const get = (el, sel) => (el.querySelector(sel)?.textContent || '').trim();

  let topic = (doc.querySelector('header h1, h1')?.textContent || '').trim();
  if (/^Matriz de an[aá]lisis de fuentes$/i.test(topic)) topic = '';

  const rows = [...trs].map((tr) => {
    const href = tr.querySelector('.material-link')?.getAttribute('href') || '';
    let file = href;
    try { file = decodeURI(href); } catch (_) { /* se deja tal cual */ }
    return {
      category: get(tr, '.category-badge'),
      title: get(tr, '.title-cell strong'),
      author: get(tr, '.author'),
      year: normYear(get(tr, '.date')),
      tags: [...tr.querySelectorAll('.tag')].map(t => t.textContent.trim().toLowerCase()).filter(Boolean),
      summary: get(tr, '.summary'),
      observation: get(tr, '.observation'),
      journal: tr.getAttribute('data-journal') || '',
      volume: tr.getAttribute('data-volume') || '',
      issue: tr.getAttribute('data-issue') || '',
      pages: tr.getAttribute('data-pages') || '',
      doi: tr.getAttribute('data-doi') || '',
      fav: tr.getAttribute('data-fav') === '1',
      file
    };
  }).filter(r => r.title);
  return { topic, rows };
}

/* ---------- Descarga en HTML (con buscador, filtros, favoritos y orden) ---------- */
$('exportHtmlBtn').addEventListener('click', exportToHtml);

// Se inserta tal cual dentro del HTML descargado, donde se ejecuta por sí sola.
function exportRuntime() {
  var tbody = document.querySelector('tbody');
  var rows = Array.prototype.slice.call(tbody.querySelectorAll('tr'));
  var q = document.getElementById('q');
  var catSel = document.getElementById('cat');
  var tagSel = document.getElementById('tag');
  var favBtn = document.getElementById('favFilter');
  var count = document.getElementById('count');
  var empty = document.getElementById('empty');
  var state = { favOnly: false, sort: null, dir: 1 };

  function fill(sel, set, label) {
    var items = Object.keys(set).sort(function (a, b) { return a.localeCompare(b, 'es'); });
    sel.innerHTML = '<option value="all">' + label + '</option>' +
      items.map(function (v) { return '<option>' + v.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</option>'; }).join('');
  }
  var cats = {}, tags = {};
  rows.forEach(function (r) {
    if (r.dataset.category) cats[r.dataset.category] = 1;
    (r.dataset.tags || '').split('|').forEach(function (t) { if (t) tags[t] = 1; });
  });
  fill(catSel, cats, 'Todas las categorías');
  fill(tagSel, tags, 'Todas las palabras');

  function apply() {
    var term = q.value.trim().toLowerCase();
    var visible = 0;
    rows.forEach(function (r) {
      var ok = (!term || r.dataset.text.indexOf(term) !== -1) &&
        (catSel.value === 'all' || r.dataset.category === catSel.value) &&
        (tagSel.value === 'all' || ('|' + r.dataset.tags + '|').indexOf('|' + tagSel.value + '|') !== -1) &&
        (!state.favOnly || r.dataset.fav === '1');
      r.hidden = !ok;
      if (ok) visible++;
    });
    count.textContent = visible + (visible === 1 ? ' fuente visible' : ' fuentes visibles');
    empty.hidden = visible > 0;
    favBtn.classList.toggle('is-active', state.favOnly);
    favBtn.textContent = (state.favOnly ? '★' : '☆') + ' Favoritos' + (state.favOnly ? ' · activos' : '');
  }

  q.addEventListener('input', apply);
  catSel.addEventListener('change', apply);
  tagSel.addEventListener('change', apply);
  favBtn.addEventListener('click', function () { state.favOnly = !state.favOnly; apply(); });

  document.querySelectorAll('th[data-sort]').forEach(function (th) {
    th.addEventListener('click', function () {
      var key = th.dataset.sort;
      state.dir = state.sort === key ? state.dir * -1 : 1;
      state.sort = key;
      rows.sort(function (a, b) {
        return (a.dataset[key] || '').toLowerCase().localeCompare((b.dataset[key] || '').toLowerCase(), 'es') * state.dir;
      });
      rows.forEach(function (r) { tbody.appendChild(r); });
    });
  });

  tbody.addEventListener('click', function (e) {
    var b = e.target.closest('.favorite');
    if (!b) return;
    var r = b.closest('tr');
    var on = r.dataset.fav !== '1';
    r.dataset.fav = on ? '1' : '0';
    b.classList.toggle('on', on);
    b.textContent = on ? '★' : '☆';
    if (state.favOnly) apply();
  });

  apply();
}

function exportToHtml() {
  const rows = filteredSources();
  if (!rows.length) {
    alert('No hay fuentes para exportar con los filtros actuales.');
    return;
  }
  const topic = topicName();
  const title = topic || 'Matriz de análisis de fuentes';
  const years = sources
    .map(s => { const m = String(s.year || '').match(/\b(19\d{2}|20\d{2})\b/); return m ? parseInt(m[1], 10) : null; })
    .filter(y => y !== null);
  const period = years.length === 0 ? 's.f.'
    : (Math.min(...years) === Math.max(...years) ? `${Math.min(...years)}` : `${Math.min(...years)}–${Math.max(...years)}`);

  const body = rows.map(s => {
    const fav = state.favorites.has(s.id);
    const haystack = [s.category, s.title, s.author, s.summary, s.observation, ...(s.tags || [])].join(' ').toLowerCase();
    return `
  <tr data-category="${escapeHtml(s.category)}" data-tags="${escapeHtml((s.tags || []).join('|'))}" data-title="${escapeHtml(s.title)}" data-observation="${escapeHtml(s.observation)}" data-journal="${escapeHtml(s.journal || '')}" data-volume="${escapeHtml(s.volume || '')}" data-issue="${escapeHtml(s.issue || '')}" data-pages="${escapeHtml(s.pages || '')}" data-doi="${escapeHtml(s.doi || '')}" data-text="${escapeHtml(haystack)}" data-fav="${fav ? '1' : '0'}">
    <td class="col-fav"><button class="favorite ${fav ? 'on' : ''}" type="button" aria-label="Marcar como favorito">${fav ? '★' : '☆'}</button></td>
    <td class="category-cell"><span class="category-badge">${escapeHtml(s.category)}</span></td>
    <td class="title-cell"><strong>${escapeHtml(s.title)}</strong><span class="author">${escapeHtml(s.author)}</span><span class="date">${escapeHtml(yearLabel(s.year))}</span></td>
    <td class="col-link"><a class="material-link" href="${encodeURI(s.file)}" target="_blank" rel="noopener">${/\.pdf$/i.test(s.file) ? 'Abrir PDF' : 'Abrir'} ↗</a></td>
    <td><div class="tags">${(s.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div></td>
    <td class="summary">${escapeHtml(s.summary)}</td>
    <td class="observation">${escapeHtml(s.observation)}</td>
  </tr>`;
  }).join('');

  const doc = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,500;9..144,600&display=swap" rel="stylesheet">
<style>
:root{--ink:#182b2a;--muted:#657674;--paper:#f4f6f1;--line:#dce5de;--accent:#c94d32;--accent-soft:#fae8df;--mint:#dcebe2}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:'DM Sans',sans-serif;padding:32px clamp(16px,4vw,56px) 48px}
button,input,select{font:inherit}
header{margin-bottom:22px}
.eyebrow{font:500 11px 'DM Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);display:block;margin-bottom:8px}
h1{font:500 clamp(28px,4vw,46px)/1.1 Fraunces,serif;letter-spacing:-.03em;margin:0 0 10px}
.meta{font:11px 'DM Mono',monospace;color:var(--muted)}
.controls{background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px 18px;box-shadow:0 16px 36px #25413d0d;display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end;margin-bottom:6px}
.field{display:flex;flex-direction:column;flex:1 1 200px;min-width:170px}
.field.grow{flex:2 1 300px}
.field label{font:500 11px 'DM Mono',monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
.field input,.field select{padding:11px 13px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);font-size:.92rem;outline:none}
.field input:focus,.field select:focus{border-color:var(--accent)}
.ghost-button{height:42px;padding:0 16px;border:1px solid var(--line);border-radius:10px;background:transparent;color:var(--ink);cursor:pointer;font-size:.9rem}
.ghost-button.is-active{background:var(--accent-soft);border-color:#e6a18d;color:var(--accent)}
.matrix-meta{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin:16px 4px 10px;color:var(--muted);font:11px 'DM Mono',monospace}
.dot{display:inline-block;width:7px;height:7px;background:#70ad8c;border-radius:50%;margin-right:6px}
.table-wrap{overflow:auto;background:#fff;border:1px solid var(--line);box-shadow:0 16px 36px #25413d0d}
table{border-collapse:collapse;min-width:1160px;width:100%;font-size:13px}
th{background:#edf3ed;color:#45625b;text-align:left;font:500 10px 'DM Mono',monospace;letter-spacing:.05em;text-transform:uppercase;padding:17px 12px;border-bottom:1px solid var(--line);white-space:nowrap}
th[data-sort]{cursor:pointer}
th[data-sort]:hover{color:var(--accent)}
.sort-icon{color:#96a8a0;font-size:14px;margin-left:5px}
td{padding:18px 12px;border-bottom:1px solid var(--line);vertical-align:top;line-height:1.48}
tr:last-child td{border-bottom:0}
tr[hidden]{display:none}
tbody tr:hover{background:#fafcf8}
.col-fav{width:42px}
.favorite{border:0;background:none;font-size:20px;color:#b1c0bb;padding:0;line-height:1;cursor:pointer}
.favorite.on{color:var(--accent)}
.category-cell{width:145px}
.category-badge{display:inline-block;color:#356052;background:var(--mint);padding:6px 8px;font:10px 'DM Mono',monospace;line-height:1.25}
.title-cell{min-width:230px;max-width:280px}
.title-cell>*{display:block;margin-bottom:5px}
.title-cell strong{font:600 15px/1.3 Fraunces,serif}
.author{color:var(--muted);font-size:13px;line-height:1.4}
.date{color:var(--muted);font:500 12px 'DM Mono',monospace;letter-spacing:.04em;text-transform:uppercase}
.col-link{width:95px;white-space:nowrap}
.material-link{display:inline-flex;gap:6px;color:var(--accent);text-decoration:none;font:11px 'DM Mono',monospace;border-bottom:1px solid #efb8a8;padding-bottom:3px}
.material-link:hover{border-color:var(--accent)}
.tags{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:115px;max-width:140px}
.tag{border:1px solid var(--line);color:#57716a;padding:3px 6px;font-size:10px}
.summary{color:#52635e;min-width:280px;max-width:440px}
.observation{font-weight:500;min-width:200px;max-width:270px}
.observation:before{content:'↳';color:var(--accent);margin-right:6px}
.empty{text-align:center;padding:50px 20px;color:var(--muted)}
.empty h3{color:var(--ink);font:500 22px Fraunces,serif;margin:0 0 4px}
footer{margin-top:18px;font:10px 'DM Mono',monospace;color:var(--muted)}
@media print{body{background:#fff;padding:0}.controls,.matrix-meta .hint{display:none}.table-wrap{border:0;box-shadow:none}.col-fav{display:none}}
</style>
</head>
<body>
<header>
  <span class="eyebrow">Matriz de análisis de fuentes</span>
  <h1>${escapeHtml(title)}</h1>
  <div class="meta">Periodo ${escapeHtml(period)} · Generado el ${new Date().toISOString().slice(0, 10)}</div>
</header>
<section class="controls" aria-label="Controles de la matriz">
  <div class="field grow"><label for="q">Buscar</label><input id="q" type="search" placeholder="Buscar en toda la matriz…" autocomplete="off"></div>
  <div class="field"><label for="cat">Categoría</label><select id="cat"></select></div>
  <div class="field"><label for="tag">Palabra clave</label><select id="tag"></select></div>
  <button class="ghost-button" id="favFilter" type="button">☆ Favoritos</button>
</section>
<div class="matrix-meta"><span id="count"></span><span class="hint"><span class="dot"></span>Ordena haciendo clic en cualquier encabezado</span></div>
<div class="table-wrap">
<table>
<thead><tr><th class="col-fav" aria-label="Favorito"></th><th data-sort="category">Categoría <span class="sort-icon">↕</span></th><th data-sort="title">Referencia o título y autor <span class="sort-icon">↕</span></th><th>Enlace</th><th>Palabras clave</th><th>Resumen</th><th data-sort="observation">Observaciones <span class="sort-icon">↕</span></th></tr></thead>
<tbody>${body}
</tbody>
</table>
<div class="empty" id="empty" hidden><h3>No encontramos esa fuente</h3><p>Prueba con otro término o limpia los filtros.</p></div>
</div>
<footer>Los enlaces abren los archivos ubicados en la misma carpeta que este HTML.</footer>
<script>(${exportRuntime.toString()})();<\/script>
</body>
</html>`;

  const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug(topic)}-${new Date().toISOString().slice(0, 10)}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ---------- Exportación a Excel (estilo matriz.html) ---------- */
$('exportBtn').addEventListener('click', exportToExcelStyled);

async function exportToExcelStyled() {
  const rows = filteredSources();
  if (!rows.length) {
    alert('No hay fuentes para exportar con los filtros actuales.');
    return;
  }

  const years = sources
    .map(s => { const m = String(s.year || '').match(/\b(19\d{2}|20\d{2})\b/); return m ? parseInt(m[1], 10) : null; })
    .filter(y => y !== null);
  const period = years.length === 0 ? 's.f.'
    : (Math.min(...years) === Math.max(...years) ? `${Math.min(...years)}` : `${Math.min(...years)}–${Math.max(...years)}`);
  const topic = topicName();

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Matriz de Fuentes AI';
  wb.title = topic;
  const ws = wb.addWorksheet('Matriz de Fuentes', { views: [{ showGridLines: true }] });
  ws.columns = [
    { width: 30 }, { width: 46 }, { width: 32 }, { width: 10 },
    { width: 34 }, { width: 62 }, { width: 56 }, { width: 28 },
    { width: 34 }, { width: 10 }, { width: 10 }, { width: 12 }, { width: 28 }
  ];

  const thin = (argb) => ({ style: 'thin', color: { argb } });
  const box = (argb) => ({ top: thin(argb), left: thin(argb), bottom: thin(argb), right: thin(argb) });

  // Título
  ws.mergeCells('A1:M1');
  const t = ws.getCell('A1');
  t.value = topic ? topic.toUpperCase() : 'MATRIZ DE ANÁLISIS DE FUENTES · ANTECEDENTES DE INVESTIGACIÓN';
  t.font = { name: 'Segoe UI', size: 16, bold: true, color: { argb: 'FFF5F4ED' } };
  t.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF182B2A' } };
  t.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(1).height = 32;

  // Subtítulo
  ws.mergeCells('A2:M2');
  const st = ws.getCell('A2');
  st.value = `${topic ? 'Matriz de análisis de fuentes  |  ' : ''}Periodo: ${period}  |  Fuentes visibles: ${rows.length}`;
  st.font = { name: 'Segoe UI', size: 11, color: { argb: 'FFE0EAE5' } };
  st.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF243E3B' } };
  st.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(2).height = 22;
  ws.getRow(3).height = 10;

  // Encabezados
  const header = ws.addRow(['Categoría', 'Título del material', 'Autor(es)', 'Año', 'Palabras clave', 'Resumen', 'Aporte a la investigación', 'Archivo local', 'Revista', 'Volumen', 'Número', 'Páginas', 'DOI']);
  header.height = 28;
  header.eachCell((cell, col) => {
    cell.font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: 'FFF5F4ED' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF182B2A' } };
    cell.alignment = { vertical: 'middle', horizontal: col === 4 ? 'center' : 'left', wrapText: true };
    cell.border = box('FF0D1918');
  });

  // Filas
  rows.forEach((s, i) => {
    const row = ws.addRow([
      s.category, s.title, s.author, yearLabel(s.year),
      (s.tags || []).join('; '), s.summary, s.observation,
      { text: s.file, hyperlink: encodeURI(s.file) },
      s.journal || '', s.volume || '', s.issue || '', s.pages || '', s.doi || ''
    ]);
    const rowBg = i % 2 === 0 ? 'FFFFFFFF' : 'FFF9FAF7';
    row.eachCell({ includeEmpty: true }, (cell, col) => {
      let bg = rowBg;
      let font = { name: 'Segoe UI', size: 10, color: { argb: 'FF33423F' } };
      let border = box('FFD4DDD6');

      if (col === 1) { bg = 'FFEDF5F0'; font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF2D584B' } }; }
      else if (col === 2) font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF182B2A' } };
      else if (col === 3) font = { name: 'Segoe UI', size: 10, color: { argb: 'FF4A5B57' } };
      else if (col === 4) font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF182B2A' } };
      else if (col === 5) font = { name: 'Segoe UI', size: 10, italic: true, color: { argb: 'FF446158' } };
      else if (col === 7) {
        bg = 'FFFCF4F0';
        font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF8F2F19' } };
        border = { ...border, left: { style: 'medium', color: { argb: 'FFC94D32' } } };
      } else if (col === 8) font = { name: 'Consolas', size: 9, color: { argb: 'FF2E7D32' } };

      cell.font = font;
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
      cell.border = border;
      cell.alignment = { vertical: 'top', horizontal: col === 4 ? 'center' : 'left', wrapText: true };
    });
  });

  ws.views = [{ state: 'frozen', ySplit: 4, showGridLines: true }];

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug(topic)}-${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
