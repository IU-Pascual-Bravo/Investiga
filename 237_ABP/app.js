(() => {
    'use strict';

    const PRESET = window.TUTOR_ABP_PRESET || null;

    const PROVIDERS = {
        pollinations: { name: 'Pollinations AI', url: 'https://gen.pollinations.ai/v1/chat/completions', validateUrl: 'https://gen.pollinations.ai/v1/models', model: 'openai', placeholder: 'plln_sk_...', keyUrl: 'https://enter.pollinations.ai/authorize' },
        free: { name: 'Red Descartes', url: 'https://node.proyectodescartes.org/api/ia/text', model: 'openai', free: true, placeholder: '', keyUrl: '' },
        openrouter: { name: 'OpenRouter', url: 'https://openrouter.ai/api/v1/chat/completions', validateUrl: 'https://openrouter.ai/api/v1/models', model: 'google/gemini-2.5-flash', placeholder: 'sk-or-...', keyUrl: 'https://openrouter.ai/keys' },
        google: { name: 'Google AI Studio', url: 'https://generativelanguage.googleapis.com/v1beta/models/', validateUrl: 'https://generativelanguage.googleapis.com/v1beta/models', model: 'gemini-3.8-flash', placeholder: 'AIzaSy...', keyUrl: 'https://aistudio.google.com/app/apikey' },
        mistral: { name: 'Mistral AI', url: 'https://api.mistral.ai/v1/chat/completions', validateUrl: 'https://api.mistral.ai/v1/models', model: 'open-mistral-7b', placeholder: 'Clave Mistral API...', keyUrl: 'https://console.mistral.ai/api-keys/' },
        cohere: { name: 'Cohere', url: 'https://api.cohere.com/v2/chat', validateUrl: 'https://api.cohere.com/v1/models', model: 'command-a-plus-05-2026', placeholder: 'Clave Cohere API...', keyUrl: 'https://dashboard.cohere.com/api-keys' },
        groq: { name: 'Groq', url: 'https://api.groq.com/openai/v1/chat/completions', validateUrl: 'https://api.groq.com/openai/v1/models', model: 'llama-3.1-8b-instant', placeholder: 'gsk_...', keyUrl: 'https://console.groq.com/keys' },
        deepseek: { name: 'DeepSeek', url: 'https://api.deepseek.com/chat/completions', validateUrl: 'https://api.deepseek.com/models', model: 'deepseek-flash', placeholder: 'sk-...', keyUrl: 'https://platform.deepseek.com/api_keys' },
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
        deepseek: ['deepseek-flash', 'deepseek-v4-pro'],
    };

    const LEVELS = {
        secundaria: {
            label: 'Secundaria',
            description: 'estudiantes de secundaria (lenguaje sencillo, ejemplos cotidianos y vocabulario accesible)',
        },
        universitario: {
            label: 'Universitario',
            description: 'estudiantes universitarios (rigor académico y terminología técnica)',
        },
    };

    const TOTAL_PHASES = 5;

    const PHASES = [
        {
            title: 'Planteamiento del escenario',
            instructions: 'Lee con atención el **escenario problema** del panel izquierdo. Cuando estés listo, avanza a la siguiente fase para comenzar el análisis.',
            inputLabel: 'Disponible en la Fase 2',
            placeholder: '',
        },
        {
            title: 'Lluvia de ideas e identificación de datos',
            instructions: 'Responde a la pregunta del escenario: **¿qué hechos clave identificas?** Indica qué sabes, qué desconoces y qué datos crees que faltan. Después, el tutor validará tus aciertos y te pedirá una **hipótesis inicial**.',
            inputLabel: 'Tu lista de hechos, datos e hipótesis',
            placeholder: 'Ej.: Sé que... Desconozco... Creo que la causa podría ser...',
        },
        {
            title: 'Definición de objetivos de aprendizaje',
            instructions: 'Escribe los **conceptos que necesitas investigar** para resolver el problema (al menos dos objetivos concretos). El tutor te guiará con preguntas, pero no te dará la respuesta.',
            inputLabel: 'Mis objetivos de aprendizaje',
            placeholder: '1. Necesito entender... 2. Debo investigar...',
        },
        {
            title: 'Investigación guiada y análisis',
            instructions: 'Contrasta tus hipótesis con lo que vas descubriendo y **propón un camino de solución** justificando cada paso. El tutor actuará como revisor crítico y cuestionará tus supuestos.',
            inputLabel: 'Contraste de hipótesis y camino de solución',
            placeholder: 'Mi hipótesis principal era... Lo que encontré indica que... Propongo como camino...',
        },
        {
            title: 'Síntesis y resolución argumentada',
            instructions: 'Redacta tu **propuesta final** integrando hechos, hipótesis, objetivos e investigación. El tutor evaluará su coherencia con el escenario inicial y te entregará retroalimentación.',
            inputLabel: 'Mi propuesta final argumentada',
            placeholder: 'Mi propuesta de solución es... Lo justifico porque...',
        },
    ];

    const PHASE_PROMPTS = {
        1: 'FASE 1: Planteamiento del escenario. Crea un escenario problema realista, intrigante y mal estructurado, relacionado con el tema y adecuado a la audiencia. Debe incluir: un título (##), un contexto con personajes o una situación concreta, datos incompletos, contradictorios o irrelevantes mezclados con datos útiles, y una situación que exija tomar una decisión o explicar algo. No resuelvas el problema ni propongas hipótesis. Termina exactamente con la pregunta: ¿Qué hechos clave identificas en este escenario? No incluyas ningún marcador de estado.',
        2: 'FASE 2: Lluvia de ideas e identificación de datos. El estudiante responde a la pregunta del escenario listando qué sabe, qué desconoce y qué datos faltan. Tu tarea: (1) valida explícitamente sus aciertos; (2) señala los datos críticos que omitió, formulándolos como preguntas o pistas, sin resolver el problema; (3) pídele una hipótesis inicial razonada. Marca [ESTADO: LISTO] solo si el estudiante ya presentó al menos una hipótesis explícita; de lo contrario, marca [ESTADO: EN_PROCESO].',
        3: 'FASE 3: Definición de objetivos de aprendizaje. El estudiante escribe qué conceptos necesita investigar. Evalúa si sus objetivos son pertinentes y concretos; si faltan conceptos clave, sugiérelos como preguntas detonadoras. Actúa como guía socrático: formula dos o tres preguntas que lo lleven a descubrir la respuesta por sí mismo. Nunca resuelvas el problema. Marca [ESTADO: LISTO] cuando tenga al menos dos objetivos concretos y pertinentes; de lo contrario, marca [ESTADO: EN_PROCESO].',
        4: 'FASE 4: Investigación guiada y análisis. El estudiante contrasta sus hipótesis con lo que ha investigado y propone un camino de solución. Actúa como revisor crítico: cuestiona sus supuestos con contra-preguntas, señala sesgos, vacíos lógicos o conclusiones no justificadas, y pide evidencia para cada paso. Nunca resuelvas el problema. Marca [ESTADO: LISTO] cuando haya propuesto explícitamente un camino de solución con al menos un paso justificado; de lo contrario, marca [ESTADO: EN_PROCESO].',
        5: 'FASE 5: Síntesis y resolución argumentada. El estudiante redacta su propuesta final. Evalúa su coherencia frente al escenario inicial. Si la propuesta está muy incompleta, pide que la complete y marca [ESTADO: EN_PROCESO]. Si es suficiente, entrega la retroalimentación con esta estructura en Markdown: "### Coherencia con el escenario", "### Fortalezas" (lista), "### Áreas de mejora" (lista) y "### Preguntas para profundizar" (máximo dos). Puedes indicar si la propuesta es coherente o no, con razones, pero no escribas una solución alternativa completa. Marca [ESTADO: LISTO] al entregar la retroalimentación completa.',
    };

    const INTRO_DIRECTIVES = {
        3: 'Inicia la Fase 3 en máximo 80 palabras: explica que ahora deben definir objetivos de aprendizaje y formula dos preguntas detonadoras basadas en los hechos e hipótesis que el estudiante ya expuso. No resuelvas nada. Marca [ESTADO: EN_PROCESO].',
        4: 'Inicia la Fase 4 en máximo 80 palabras: pide al estudiante que contraste sus hipótesis con lo que investigó y que proponga un camino de solución. Formula una contra-pregunta crítica sobre su hipótesis principal. Marca [ESTADO: EN_PROCESO].',
        5: 'Inicia la Fase 5 en máximo 80 palabras: pide una propuesta final argumentada que integre hechos, hipótesis, objetivos e investigación, y recuerda que será evaluada frente al escenario inicial. Marca [ESTADO: EN_PROCESO].',
    };

    const LOGO_PATHS = {
        institution: 'logoPB.png',
        school: 'logo_escuela.png',
    };

    const FALLBACK_TURNS = { 2: 2, 3: 3, 4: 3, 5: 2 };
    const REQUEST_TIMEOUT_MS = 90000;
    const STORAGE_NAMESPACE = PRESET ? `tutorABP_copia_${PRESET.id}` : 'tutorABP';
    const STORAGE_KEYS = {
        provider: `${STORAGE_NAMESPACE}_provider`,
        model: `${STORAGE_NAMESPACE}_model`,
        session: `${STORAGE_NAMESPACE}_session`,
    };
    const STATUS_PATTERN = /\[ESTADO:\s*(LISTO|EN_PROCESO)\s*\]\s*$/i;
    const STATUS_ANY_PATTERN = /\[ESTADO:[^\]]*\]/gi;
    const MATH_PATTERN = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?!\s)([^$\n]+?)(?<!\s)\$/g;
    const MATH_TOKEN_PATTERN = /ZZMATH(\d+)ZZ/g;
    const MATH_DELIMITERS = [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
        { left: '$', right: '$', display: false },
    ];

    const $ = (id) => document.getElementById(id);

    const els = {
        homeScreen: $('homeScreen'),
        sessionScreen: $('sessionScreen'),
        newSessionBtn: $('newSessionBtn'),
        downloadSessionBtn: $('downloadSessionBtn'),
        openSettingsBtn: $('openSettingsBtn'),
        configWarning: $('configWarning'),
        configWarningBtn: $('configWarningBtn'),
        topicForm: $('topicForm'),
        topicInput: $('topicInput'),
        levelSelect: $('levelSelect'),
        generateScenarioBtn: $('generateScenarioBtn'),
        homeLoading: $('homeLoading'),
        homeLoadingText: $('homeLoadingText'),
        homeError: $('homeError'),
        stepper: $('stepper'),
        phaseProgress: $('phaseProgress'),
        scenarioContent: $('scenarioContent'),
        phaseLabel: $('phaseLabel'),
        phaseTitle: $('phaseTitle'),
        phaseInstructions: $('phaseInstructions'),
        chatHistory: $('chatHistory'),
        chatLoading: $('chatLoading'),
        chatLoadingText: $('chatLoadingText'),
        chatError: $('chatError'),
        responseForm: $('responseForm'),
        studentInputLabel: $('studentInputLabel'),
        studentInput: $('studentInput'),
        charCounter: $('charCounter'),
        sendResponseBtn: $('sendResponseBtn'),
        advancePhaseBtn: $('advancePhaseBtn'),
        finishSection: $('finishSection'),
        exportBtn: $('exportBtn'),
        settingsDialog: $('settingsDialog'),
        settingsForm: $('settingsForm'),
        closeSettingsBtn: $('closeSettingsBtn'),
        providerSelect: $('providerSelect'),
        modelSelect: $('modelSelect'),
        apiKeyInput: $('apiKeyInput'),
        toggleKeyVisibilityBtn: $('toggleKeyVisibilityBtn'),
        providerHint: $('providerHint'),
        getApiKeyBtn: $('getApiKeyBtn'),
        validateKeyBtn: $('validateKeyBtn'),
        clearKeyBtn: $('clearKeyBtn'),
        settingsStatus: $('settingsStatus'),
    };

    class AppError extends Error {
        constructor(code, message) {
            super(message);
            this.name = 'AppError';
            this.code = code;
        }
    }

    let settings = null;
    let session = null;
    let busy = false;

    // ---------- Utilidades ----------

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function levelLabel(level) {
        return LEVELS[level]?.label || LEVELS.universitario.label;
    }

    function formatDate(isoDate) {
        const date = new Date(isoDate);
        return Number.isNaN(date.getTime()) ? isoDate : date.toLocaleString('es');
    }

    function slugify(text) {
        return text
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 40) || 'sesion';
    }

    function demoteHeadings(text, prefix) {
        return text.replace(/^#{1,6}\s+/gm, prefix);
    }

    function showError(element, message) {
        element.textContent = message;
        element.hidden = false;
    }

    function hideError(element) {
        element.textContent = '';
        element.hidden = true;
    }

    // ---------- Configuración (BYOK) ----------

    function keyName(provider) {
        return `${provider}_api_key`;
    }

    function getStoredKey(provider) {
        return PROVIDERS[provider].free ? '' : (localStorage.getItem(keyName(provider)) || '');
    }

    function loadSettings() {
        const storedProvider = localStorage.getItem(STORAGE_KEYS.provider);
        const fallbackProvider = PRESET && PROVIDERS[PRESET.provider] ? PRESET.provider : 'free';
        const provider = PROVIDERS[storedProvider] ? storedProvider : fallbackProvider;
        const config = PROVIDERS[provider];
        const storedModel = localStorage.getItem(STORAGE_KEYS.model);
        const options = MODEL_OPTIONS[provider] || [config.model];
        const defaultModel = PRESET && provider === PRESET.provider ? PRESET.model : config.model;
        const model = options.includes(storedModel) ? storedModel : defaultModel;
        return { provider, model, apiKey: getStoredKey(provider) };
    }

    function consumeApiKeyFromHash() {
        const hashParams = new URLSearchParams(window.location.hash.slice(1));
        const apiKey = hashParams.get('api_key');
        if (!apiKey) return;
        localStorage.setItem(STORAGE_KEYS.provider, 'pollinations');
        localStorage.setItem(keyName('pollinations'), apiKey);
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    function needsKey() {
        return !PROVIDERS[settings.provider].free && !settings.apiKey;
    }

    function refreshHomeWarning() {
        els.configWarning.hidden = !needsKey();
    }

    function openSettings() {
        els.providerSelect.value = settings.provider;
        syncProviderFields(settings.provider, { model: settings.model });
        els.settingsDialog.showModal();
    }

    function populateModelOptions(provider, selectedModel) {
        const config = PROVIDERS[provider];
        const options = MODEL_OPTIONS[provider] || [config.model];
        els.modelSelect.replaceChildren(...options.map((model) => new Option(model, model)));
        els.modelSelect.value = options.includes(selectedModel) ? selectedModel : config.model;
    }

    function syncProviderFields(provider, { model } = {}) {
        const config = PROVIDERS[provider];
        populateModelOptions(provider, model ?? config.model);
        els.apiKeyInput.value = getStoredKey(provider);
        els.apiKeyInput.disabled = Boolean(config.free);
        els.getApiKeyBtn.hidden = Boolean(config.free);
        els.providerHint.textContent = config.free
            ? 'Red Descartes no requiere API Key.'
            : `Tu clave de ${config.name} se guarda solo en este navegador.`;
        setSettingsStatus('', '');
    }

    function setSettingsStatus(type, message) {
        const classByType = { ok: 'status-final', error: 'error', info: 'status-update' };
        els.settingsStatus.className = `settings-status ${classByType[type] || ''}`.trim();
        els.settingsStatus.textContent = message;
    }

    function handleSettingsSubmit(event) {
        event.preventDefault();
        const provider = els.providerSelect.value;
        const config = PROVIDERS[provider];
        const model = els.modelSelect.value;
        const apiKey = els.apiKeyInput.value.trim();

        if (!config.free && !apiKey) {
            setSettingsStatus('error', `Introduce una API Key para guardar la configuración de ${config.name}.`);
            return;
        }

        localStorage.setItem(STORAGE_KEYS.provider, provider);
        localStorage.setItem(STORAGE_KEYS.model, model);
        if (!config.free) localStorage.setItem(keyName(provider), apiKey);

        settings = { provider, model, apiKey: config.free ? '' : apiKey };
        refreshHomeWarning();
        els.settingsDialog.close();
    }

    function startAuthFlow() {
        const provider = els.providerSelect.value;
        const config = PROVIDERS[provider];
        if (!config.keyUrl) return;
        if (provider === 'pollinations') {
            const redirectUrl = window.location.href.split('#')[0];
            window.location.href = `${config.keyUrl}?redirect_url=${encodeURIComponent(redirectUrl)}`;
            return;
        }
        window.open(config.keyUrl, '_blank', 'noopener,noreferrer');
    }

    async function validateDraftKey() {
        const provider = els.providerSelect.value;
        const config = PROVIDERS[provider];

        if (config.free) {
            setSettingsStatus('ok', `${config.name} no requiere API Key.`);
            return;
        }

        const apiKey = els.apiKeyInput.value.trim();
        if (!apiKey) {
            setSettingsStatus('error', 'Introduce una API Key antes de validarla.');
            return;
        }

        els.validateKeyBtn.disabled = true;
        els.validateKeyBtn.textContent = '⏳ Validando...';
        setSettingsStatus('info', 'Validando la API Key...');

        try {
            const headers = provider === 'google'
                ? { 'x-goog-api-key': apiKey }
                : { Authorization: `Bearer ${apiKey}` };
            const response = await fetch(config.validateUrl, { method: 'GET', headers });
            if (!response.ok) {
                const details = (await response.text()).slice(0, 240);
                throw new Error(`Estado ${response.status}${details ? `: ${details}` : ''}`);
            }
            setSettingsStatus('ok', `API Key válida para ${config.name}.`);
        } catch (error) {
            const reason = error instanceof TypeError
                ? 'Error de red o el proveedor bloqueó la solicitud.'
                : error.message;
            setSettingsStatus('error', `No se pudo validar la API Key de ${config.name}. ${reason}`);
        } finally {
            els.validateKeyBtn.disabled = false;
            els.validateKeyBtn.textContent = '✅ Validar';
        }
    }

    function clearDraftKey() {
        const provider = els.providerSelect.value;
        localStorage.removeItem(keyName(provider));
        els.apiKeyInput.value = '';
        if (provider === settings.provider) settings.apiKey = '';
        refreshHomeWarning();
        setSettingsStatus('ok', `Clave eliminada del navegador para ${PROVIDERS[provider].name}.`);
    }

    function toggleKeyVisibility() {
        const visible = els.apiKeyInput.type === 'text';
        els.apiKeyInput.type = visible ? 'password' : 'text';
        els.toggleKeyVisibilityBtn.setAttribute('aria-pressed', String(!visible));
    }

    // ---------- Persistencia de sesión ----------

    function loadSession() {
        const raw = localStorage.getItem(STORAGE_KEYS.session);
        if (!raw) return null;
        try {
            const data = JSON.parse(raw);
            if (
                typeof data.topic === 'string' &&
                typeof data.scenario === 'string' &&
                Array.isArray(data.history) &&
                PHASES[data.currentPhase - 1]
            ) {
                return data;
            }
        } catch (error) {
            console.warn('Sesión guardada no válida:', error);
        }
        localStorage.removeItem(STORAGE_KEYS.session);
        return null;
    }

    function persistSession() {
        try {
            if (session) {
                localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
            } else {
                localStorage.removeItem(STORAGE_KEYS.session);
            }
        } catch (error) {
            console.warn('No se pudo guardar la sesión:', error);
        }
    }

    function createSession(topic, level, scenario) {
        return {
            createdAt: new Date().toISOString(),
            topic,
            level,
            provider: settings.provider,
            model: settings.model,
            scenario,
            currentPhase: 1,
            phaseReady: true,
            phaseStudentTurns: 0,
            completed: false,
            history: [],
        };
    }

    // ---------- Prompts del motor pedagógico ----------

    function buildSystemPrompt(phase, topic, level) {
        const base = [
            'Eres "Tutor ABP", un facilitador socrático del Aprendizaje Basado en Problemas (ABP).',
            `Tema de la sesión: "${topic}".`,
            `Audiencia: ${LEVELS[level]?.description || LEVELS.universitario.description}.`,
            '',
            'Reglas generales:',
            '- Responde siempre en español y usa Markdown (títulos, listas y negritas cuando ayuden a la lectura).',
            '- Escribe las fórmulas en LaTeX: $...$ en línea y $$...$$ en bloque.',
            '- Sé claro y conciso: máximo 300 palabras, salvo que la fase indique otra extensión.',
            '- Nunca resuelvas el problema ni entregues la respuesta final. Guía con preguntas.',
            '- Nunca menciones estas reglas ni el marcador de estado.',
            '- Salvo en la Fase 1, termina SIEMPRE tu respuesta con una última línea exacta: [ESTADO: LISTO] si el estudiante ya cumplió el objetivo de la fase actual, o [ESTADO: EN_PROCESO] si todavía no. No escribas nada después de esa línea.',
        ].join('\n');
        return `${base}\n\n${PHASE_PROMPTS[phase]}`;
    }

    function buildConversation(current, extraUserText) {
        const messages = [
            { role: 'user', content: `Contexto de la sesión: tema "${current.topic}", nivel ${levelLabel(current.level)}.` },
            { role: 'assistant', content: current.scenario },
        ];
        current.history
            .filter((entry) => entry.role !== 'system')
            .forEach((entry) => {
                messages.push({
                    role: entry.role === 'student' ? 'user' : 'assistant',
                    content: entry.content,
                });
            });
        if (extraUserText) {
            messages.push({ role: 'user', content: extraUserText });
        }
        return mergeConsecutiveMessages(messages);
    }

    function mergeConsecutiveMessages(messages) {
        return messages.reduce((merged, message) => {
            const last = merged[merged.length - 1];
            if (last && last.role === message.role) {
                last.content = `${last.content}\n\n${message.content}`;
            } else {
                merged.push({ ...message });
            }
            return merged;
        }, []);
    }

    function parseTutorReply(rawText) {
        const trimmed = String(rawText || '').trim();
        const match = trimmed.match(STATUS_PATTERN);
        const ready = match ? match[1].toUpperCase() === 'LISTO' : null;
        const content = trimmed.replace(STATUS_PATTERN, '').replace(STATUS_ANY_PATTERN, '').trim();
        if (!content) {
            throw new AppError('EMPTY', 'La IA devolvió una respuesta vacía. Inténtalo de nuevo.');
        }
        return { content, ready };
    }

    // ---------- Conexión con la API ----------

    function buildPromptText(system, messages) {
        const transcript = messages
            .map((message) => `${message.role === 'user' ? 'Estudiante o contexto' : 'Tutor'}: ${message.content}`)
            .join('\n\n');
        return `${system}\n\n---\nCONVERSACIÓN:\n${transcript}\n\n---\nResponde ahora como Tutor, siguiendo las instrucciones de la fase.`;
    }

    function buildRequest(provider, model, system, messages, apiKey) {
        const config = PROVIDERS[provider];
        const jsonHeaders = { 'Content-Type': 'application/json' };
        const bearerHeaders = { ...jsonHeaders, Authorization: `Bearer ${apiKey}` };

        if (provider === 'free') {
            return {
                url: config.url,
                headers: jsonHeaders,
                body: { prompt: buildPromptText(system, messages), model },
            };
        }

        if (provider === 'google') {
            return {
                url: `${config.url}${model}:generateContent`,
                headers: { ...jsonHeaders, 'x-goog-api-key': apiKey },
                body: {
                    systemInstruction: { parts: [{ text: system }] },
                    contents: messages.map((message) => ({
                        role: message.role === 'assistant' ? 'model' : 'user',
                        parts: [{ text: message.content }],
                    })),
                },
            };
        }

        if (provider === 'cohere') {
            return {
                url: config.url,
                headers: bearerHeaders,
                body: {
                    model,
                    messages: [{ role: 'system', content: system }, ...messages],
                },
            };
        }

        const headers = { ...bearerHeaders };
        if (provider === 'openrouter') {
            if (window.location.origin !== 'null') headers['HTTP-Referer'] = window.location.origin;
            headers['X-Title'] = 'Tutor ABP Express';
        }

        return {
            url: config.url,
            headers,
            body: {
                model,
                messages: [{ role: 'system', content: system }, ...messages],
                temperature: 0.7,
            },
        };
    }

    function describeHttpError(status, providerName, rawText) {
        const details = rawText.slice(0, 240);
        let reason;
        if (status === 401 || status === 403) {
            reason = 'La API Key no es válida o no tiene permiso para este modelo.';
        } else if (status === 404) {
            reason = 'El modelo seleccionado no existe o no está disponible en este proveedor.';
        } else if (status === 429) {
            reason = 'Se alcanzó el límite de uso o de cuota. Espera un momento o cambia de modelo.';
        } else if (status >= 500) {
            reason = 'El proveedor presenta un fallo temporal. Inténtalo de nuevo.';
        } else {
            reason = 'El proveedor rechazó la solicitud.';
        }
        return `${providerName} respondió con estado ${status}. ${reason}${details ? ` Detalles: ${details}` : ''}`;
    }

    function parseProviderResponse(provider, rawText) {
        let data;
        try {
            data = JSON.parse(rawText);
        } catch {
            if (provider !== 'free') {
                throw new AppError('BAD_RESPONSE', `${PROVIDERS[provider].name} devolvió una respuesta que no se pudo leer.`);
            }
            data = rawText;
        }

        let text = '';
        if (typeof data === 'string') {
            text = data;
        } else if (provider === 'google') {
            text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
        } else if (provider === 'cohere') {
            text = data.message?.content?.map((part) => part.text || '').join('') || '';
        } else if (provider === 'free') {
            text = data.text || data.response || data.choices?.[0]?.message?.content || '';
        } else {
            text = data.choices?.[0]?.message?.content || '';
        }

        if (!text.trim()) {
            throw new AppError('EMPTY', 'La IA devolvió una respuesta vacía. Inténtalo de nuevo.');
        }
        return text;
    }

    async function callProvider(system, messages) {
        const { provider, model, apiKey } = settings;
        const config = PROVIDERS[provider];

        if (!config.free && !apiKey) {
            throw new AppError('MISSING_KEY', `Falta la API Key de ${config.name}. Agrégala en Configuración IA.`);
        }

        const { url, headers, body } = buildRequest(provider, model, system, messages, apiKey);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
        let response;
        let rawText;

        try {
            response = await fetch(url, {
                method: 'POST',
                headers,
                body: JSON.stringify(body),
                signal: controller.signal,
            });
            rawText = await response.text();
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new AppError('TIMEOUT', 'La IA tardó demasiado en responder. Inténtalo de nuevo.');
            }
            throw new AppError('NETWORK', `Error de red: no se pudo conectar con ${config.name}. Revisa tu conexión.`);
        } finally {
            clearTimeout(timer);
        }

        if (!response.ok) {
            throw new AppError('HTTP', describeHttpError(response.status, config.name, rawText));
        }
        return parseProviderResponse(provider, rawText);
    }

    async function askTutor(extraUserText) {
        const system = buildSystemPrompt(session.currentPhase, session.topic, session.level);
        const messages = buildConversation(session, extraUserText);
        const rawText = await callProvider(system, messages);
        return parseTutorReply(rawText);
    }

    function handleRequestError(error, target) {
        console.error(error);
        const message = error instanceof AppError ? error.message : `Error inesperado: ${error.message || error}`;
        showError(target, message);
        if (error instanceof AppError && error.code === 'MISSING_KEY') {
            openSettings();
        }
    }

    // ---------- Markdown y KaTeX ----------

    function renderMarkdownInto(element, text) {
        if (typeof marked === 'undefined' || typeof DOMPurify === 'undefined') {
            element.textContent = text;
            return;
        }

        const mathSegments = [];
        const protectedText = text.replace(MATH_PATTERN, (match) => {
            mathSegments.push(match);
            return `ZZMATH${mathSegments.length - 1}ZZ`;
        });

        const html = marked.parse(protectedText, { gfm: true, breaks: true })
            .replace(MATH_TOKEN_PATTERN, (_, index) => escapeHtml(mathSegments[Number(index)]));

        element.innerHTML = DOMPurify.sanitize(html);

        if (typeof renderMathInElement === 'function') {
            renderMathInElement(element, { delimiters: MATH_DELIMITERS, throwOnError: false });
        }
    }

    function setPlaceholder(element, text) {
        const paragraph = document.createElement('p');
        paragraph.className = 'placeholder';
        paragraph.textContent = text;
        element.replaceChildren(paragraph);
    }

    // ---------- Renderizado ----------

    function showScreen(name) {
        const inSession = name === 'session';
        els.homeScreen.hidden = inSession;
        els.sessionScreen.hidden = !inSession;
        els.newSessionBtn.hidden = !inSession;
        els.downloadSessionBtn.hidden = !inSession || Boolean(PRESET);
        if (!inSession) refreshHomeWarning();
    }

    function renderSession() {
        if (!session) return;
        showScreen('session');
        renderScenario();
        renderPhase();
        renderChat();
        updateControls();
    }

    function renderScenario() {
        if (session?.scenario) {
            renderMarkdownInto(els.scenarioContent, session.scenario);
        } else {
            setPlaceholder(els.scenarioContent, 'El escenario aparecerá aquí.');
        }
    }

    function renderPhase() {
        if (!session) return;
        const phase = session.currentPhase;
        const info = PHASES[phase - 1];

        els.phaseLabel.textContent = `Fase ${phase} de ${TOTAL_PHASES}`;
        els.phaseTitle.textContent = info.title;
        renderMarkdownInto(els.phaseInstructions, info.instructions);
        els.studentInputLabel.textContent = info.inputLabel;
        els.studentInput.placeholder = info.placeholder;

        els.stepper.querySelectorAll('.step').forEach((step) => {
            const stepPhase = Number(step.dataset.phase);
            const isCurrent = stepPhase === phase;
            const isDone = stepPhase < phase || (session.completed && isCurrent);
            step.classList.toggle('is-done', isDone);
            step.classList.toggle('is-active', isCurrent && !session.completed);
            step.classList.toggle('is-locked', stepPhase > phase);
            if (isCurrent && !session.completed) {
                step.setAttribute('aria-current', 'step');
            } else {
                step.removeAttribute('aria-current');
            }
        });

        els.phaseProgress.value = session.completed ? TOTAL_PHASES : phase;
        updateCharCounter();
    }

    function renderChat() {
        els.chatHistory.replaceChildren();
        if (!session) return;
        session.history.forEach((entry) => els.chatHistory.append(createMessageElement(entry)));
        els.chatHistory.scrollTop = els.chatHistory.scrollHeight;
    }

    function createMessageElement(entry) {
        const article = document.createElement('article');

        if (entry.role === 'system') {
            article.className = 'message-system';
            article.textContent = entry.content;
            return article;
        }

        const isStudent = entry.role === 'student';
        article.className = `message ${isStudent ? 'message-student' : 'message-tutor'}`;

        const header = document.createElement('div');
        header.className = 'message-header';
        header.textContent = isStudent ? 'Tú' : 'Tutor IA';

        const body = document.createElement('div');
        body.className = 'message-body markdown-body';
        renderMarkdownInto(body, entry.content);

        article.append(header, body);
        return article;
    }

    function updateControls() {
        const hasSession = Boolean(session);
        const phase = session?.currentPhase ?? 1;
        const completed = Boolean(session?.completed);
        const canRespond = hasSession && phase > 1 && !completed && !busy;

        els.generateScenarioBtn.disabled = busy;
        els.studentInput.disabled = !canRespond;
        els.sendResponseBtn.disabled = !canRespond;

        const canAdvance = hasSession && !busy && !completed && phase < TOTAL_PHASES && session.phaseReady;
        els.advancePhaseBtn.hidden = !hasSession || phase >= TOTAL_PHASES;
        els.advancePhaseBtn.disabled = !canAdvance;
        els.advancePhaseBtn.textContent = phase < TOTAL_PHASES
            ? `Avanzar a la Fase ${phase + 1} ➡️`
            : 'Avanzar';

        els.finishSection.hidden = !completed;
    }

    function updateCharCounter() {
        const length = els.studentInput.value.length;
        els.charCounter.textContent = `${length} / ${els.studentInput.maxLength}`;
    }

    function setBusy(value, { area = 'chat', message = 'El tutor está pensando...' } = {}) {
        busy = value;
        const loader = area === 'home' ? els.homeLoading : els.chatLoading;
        const loaderText = area === 'home' ? els.homeLoadingText : els.chatLoadingText;
        loaderText.textContent = message;
        loader.hidden = !value;
        updateControls();
    }

    // ---------- Flujo de la sesión ----------

    async function handleGenerateScenario(event) {
        event.preventDefault();
        if (busy) return;

        const topic = els.topicInput.value.trim();
        const level = els.levelSelect.value;
        hideError(els.homeError);

        if (!topic) {
            showError(els.homeError, 'Escribe el tema o concepto que quieres trabajar.');
            els.topicInput.focus();
            return;
        }

        setBusy(true, { area: 'home', message: 'Creando el escenario problema...' });
        try {
            const raw = await callProvider(
                buildSystemPrompt(1, topic, level),
                [{ role: 'user', content: `Genera el escenario problema para el tema "${topic}" (nivel ${levelLabel(level)}).` }],
            );
            const { content } = parseTutorReply(raw);
            session = createSession(topic, level, content);
            persistSession();
            renderSession();
        } catch (error) {
            handleRequestError(error, els.homeError);
        } finally {
            setBusy(false, { area: 'home' });
        }
    }

    async function handleStudentSubmit(event) {
        event.preventDefault();
        if (busy || !session || session.completed || session.currentPhase === 1) return;

        const text = els.studentInput.value.trim();
        hideError(els.chatError);
        if (!text) {
            showError(els.chatError, 'Escribe tu respuesta antes de enviarla.');
            return;
        }

        const phase = session.currentPhase;
        setBusy(true, { message: 'El tutor está analizando tu respuesta...' });
        try {
            const reply = await askTutor(text);
            const timestamp = new Date().toISOString();
            session.history.push(
                { role: 'student', phase, content: text, at: timestamp },
                { role: 'tutor', phase, content: reply.content, at: timestamp },
            );
            session.phaseStudentTurns += 1;

            const reached = reply.ready === true || session.phaseStudentTurns >= FALLBACK_TURNS[phase];
            session.phaseReady = reached;
            if (reached) {
                const isFinal = phase === TOTAL_PHASES;
                session.completed = isFinal;
                session.history.push({
                    role: 'system',
                    phase,
                    content: isFinal
                        ? 'Evaluación completada. Ya puedes descargar tu reporte.'
                        : 'Esta fase cumple sus objetivos. Puedes avanzar a la siguiente.',
                    at: timestamp,
                });
            }

            els.studentInput.value = '';
            persistSession();
            renderChat();
            renderPhase();
        } catch (error) {
            handleRequestError(error, els.chatError);
        } finally {
            setBusy(false);
        }
    }

    async function handleAdvance() {
        if (busy || !session || !session.phaseReady || session.currentPhase >= TOTAL_PHASES) return;

        const nextPhase = session.currentPhase + 1;
        session.currentPhase = nextPhase;
        session.phaseReady = false;
        session.phaseStudentTurns = 0;
        session.history.push({
            role: 'system',
            phase: nextPhase,
            content: `Avanzaste a la Fase ${nextPhase}: ${PHASES[nextPhase - 1].title}.`,
            at: new Date().toISOString(),
        });
        persistSession();
        hideError(els.chatError);
        renderSession();

        const directive = INTRO_DIRECTIVES[nextPhase];
        if (!directive) return;

        setBusy(true, { message: 'El tutor está preparando la fase...' });
        try {
            const reply = await askTutor(`Instrucción interna para el tutor (no la menciones): ${directive}`);
            session.history.push({ role: 'tutor', phase: nextPhase, content: reply.content, at: new Date().toISOString() });
            persistSession();
            renderChat();
        } catch (error) {
            handleRequestError(error, els.chatError);
        } finally {
            setBusy(false);
        }
    }

    function handleNewSession() {
        if (busy) return;

        if (PRESET) {
            const restart = window.confirm('¿Reiniciar desde cero? Se borrará tu avance en esta copia, pero el escenario se mantiene.');
            if (!restart) return;
            session = createSession(PRESET.topic, PRESET.level, PRESET.scenario);
            persistSession();
            hideError(els.chatError);
            renderSession();
            return;
        }

        const confirmed = window.confirm('¿Iniciar una nueva sesión? Se borrará el progreso guardado en este navegador. Descarga tu reporte antes si lo necesitas.');
        if (!confirmed) return;

        session = null;
        persistSession();
        els.topicInput.value = '';
        els.studentInput.value = '';
        hideError(els.homeError);
        hideError(els.chatError);
        showScreen('home');
        updateControls();
    }

    // ---------- Exportación ----------

    function buildReportMarkdown(current) {
        const lines = [
            `# Reporte de aprendizaje ABP: ${current.topic}`,
            '',
            `- **Tema:** ${current.topic}`,
            `- **Nivel educativo:** ${levelLabel(current.level)}`,
            `- **Fecha de la sesión:** ${formatDate(current.createdAt)}`,
            `- **Proveedor y modelo:** ${PROVIDERS[current.provider]?.name || current.provider} · ${current.model}`,
            '',
            '## 1. Escenario problema',
            '',
            demoteHeadings(current.scenario, '### '),
            '',
            '## 2. Proceso de la sesión',
            '',
        ];

        for (let phase = 1; phase <= TOTAL_PHASES; phase += 1) {
            lines.push(`### Fase ${phase}: ${PHASES[phase - 1].title}`, '');
            const entries = current.history.filter((entry) => entry.phase === phase && entry.role !== 'system');
            if (entries.length === 0) {
                lines.push('_Sin intervenciones registradas en esta fase._', '');
            }
            entries.forEach((entry) => {
                lines.push(
                    entry.role === 'student' ? '**Estudiante:**' : '**Tutor IA:**',
                    '',
                    demoteHeadings(entry.content, '#### '),
                    '',
                );
            });
        }

        const finalProposal = current.history.filter((entry) => entry.role === 'student' && entry.phase === TOTAL_PHASES).pop();
        const finalFeedback = current.history.filter((entry) => entry.role === 'tutor' && entry.phase === TOTAL_PHASES).pop();

        lines.push(
            '## 3. Solución final propuesta',
            '',
            finalProposal ? demoteHeadings(finalProposal.content, '#### ') : '_No se registró una propuesta final._',
            '',
            '## 4. Retroalimentación final del tutor',
            '',
            finalFeedback ? demoteHeadings(finalFeedback.content, '#### ') : '_No se registró retroalimentación final._',
            '',
            '---',
            '',
            '_Reporte generado con Tutor ABP Express._',
            '',
        );

        return lines.join('\n');
    }

    function triggerDownload(blob, filename) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 0);
    }

    function handleExport() {
        if (!session?.completed) return;

        const markdown = buildReportMarkdown(session);
        const date = new Date().toISOString().slice(0, 10);
        triggerDownload(
            new Blob([markdown], { type: 'text/markdown;charset=utf-8' }),
            `ABP_${slugify(session.topic)}_${date}.md`,
        );
    }

    // ---------- Copia funcional descargable ----------

    async function imageToDataUrl(path) {
        try {
            const response = await fetch(path);
            if (!response.ok) return '';
            const blob = await response.blob();
            return await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(reader.error);
                reader.readAsDataURL(blob);
            });
        } catch {
            return '';
        }
    }

    async function fetchText(path) {
        const response = await fetch(path);
        if (!response.ok) throw new Error(`No se pudo leer ${path}`);
        return response.text();
    }

    function embedLogo(html, fileName, dataUrl, fallbackText) {
        const pattern = new RegExp(`<img src="${fileName.replace(/\./g, '\\.')}"([^>]*)>`);
        return html.replace(pattern, (_, attributes) => (
            dataUrl
                ? `<img src="${dataUrl}"${attributes}>`
                : `<span class="logo-fallback">${escapeHtml(fallbackText)}</span>`
        ));
    }

    async function buildCopyHtml() {
        let indexHtml;
        let styles;
        let appSource;
        try {
            [indexHtml, styles, appSource] = await Promise.all([
                fetchText('index.html'),
                fetchText('styles.css'),
                fetchText('app.js'),
            ]);
        } catch {
            throw new AppError(
                'COPY_SOURCE',
                'Para generar la copia funcional, abre la aplicación con Iniciar_Tutor_ABP.bat (o desde un servidor en http://localhost). Con doble clic en index.html el navegador no permite leer sus archivos.',
            );
        }

        const [institutionLogo, schoolLogo] = await Promise.all([
            imageToDataUrl(LOGO_PATHS.institution),
            imageToDataUrl(LOGO_PATHS.school),
        ]);

        const preset = {
            id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
            topic: session.topic,
            level: session.level,
            scenario: session.scenario,
            provider: settings.provider,
            model: settings.model,
        };
        const presetJson = JSON.stringify(preset).replace(/</g, '\\u003c');
        const safeAppSource = appSource.replace(/<\/script/gi, '<\\/script');

        let html = embedLogo(indexHtml, 'logoPB.png', institutionLogo, 'IU Pascual Bravo');
        html = embedLogo(html, 'logo_escuela.png', schoolLogo, 'Escuela de Pensamiento Educativo y Pedagógico');
        html = html.replace('<link rel="stylesheet" href="styles.css">', () => `<style>\n${styles}\n</style>`);
        html = html.replace('<script src="app.js" defer></script>', () => [
            '<script>',
            `window.TUTOR_ABP_PRESET = ${presetJson};`,
            "document.addEventListener('DOMContentLoaded', function () {",
            safeAppSource,
            '});',
            '</script>',
        ].join('\n'));
        return html;
    }

    async function handleDownloadCopy() {
        if (!session || PRESET) return;

        try {
            const html = await buildCopyHtml();
            const date = new Date().toISOString().slice(0, 10);
            triggerDownload(
                new Blob([html], { type: 'text/html;charset=utf-8' }),
                `Copia_ABP_${slugify(session.topic)}_${date}.html`,
            );
        } catch (error) {
            handleRequestError(error, els.chatError);
        }
    }

    // ---------- Eventos e inicio ----------

    function bindEvents() {
        els.topicForm.addEventListener('submit', handleGenerateScenario);
        els.responseForm.addEventListener('submit', handleStudentSubmit);
        els.advancePhaseBtn.addEventListener('click', handleAdvance);
        els.exportBtn.addEventListener('click', handleExport);
        els.newSessionBtn.addEventListener('click', handleNewSession);
        els.downloadSessionBtn.addEventListener('click', handleDownloadCopy);

        els.studentInput.addEventListener('input', updateCharCounter);
        els.studentInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                els.responseForm.requestSubmit();
            }
        });

        els.openSettingsBtn.addEventListener('click', openSettings);
        els.configWarningBtn.addEventListener('click', openSettings);
        els.closeSettingsBtn.addEventListener('click', () => els.settingsDialog.close());
        els.settingsDialog.addEventListener('click', (event) => {
            if (event.target === els.settingsDialog) els.settingsDialog.close();
        });
        els.settingsForm.addEventListener('submit', handleSettingsSubmit);
        els.providerSelect.addEventListener('change', () => syncProviderFields(els.providerSelect.value));
        els.toggleKeyVisibilityBtn.addEventListener('click', toggleKeyVisibility);
        els.getApiKeyBtn.addEventListener('click', startAuthFlow);
        els.validateKeyBtn.addEventListener('click', validateDraftKey);
        els.clearKeyBtn.addEventListener('click', clearDraftKey);
    }

    function init() {
        consumeApiKeyFromHash();
        settings = loadSettings();
        bindEvents();

        if (PRESET) {
            els.newSessionBtn.textContent = '🔄 Reiniciar desde cero';
        }

        session = loadSession();
        if (PRESET && !session) {
            session = createSession(PRESET.topic, PRESET.level, PRESET.scenario);
            persistSession();
        }

        if (session) {
            renderSession();
        } else {
            showScreen('home');
        }
        updateControls();
        updateCharCounter();
    }

    init();
})();
