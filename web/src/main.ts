import {
  DEFAULT_PERSONAS,
  Persona,
  ServerStatus,
  SessionSummary,
  SwordClient,
  ToolInfo,
} from './api';

interface ChatMessage {
  role: 'user' | 'assistant';
  author: string;
  content: string;
}

const state = {
  baseUrl: localStorage.getItem('sword_url') || 'http://127.0.0.1:3101',
  token: localStorage.getItem('sword_token') || '',
  connected: false,
  statusText: 'Demo Mode (offline)',
  serverStatus: null as ServerStatus | null,
  personas: [...DEFAULT_PERSONAS] as Persona[],
  selectedPersona: DEFAULT_PERSONAS[0],
  sessions: [] as SessionSummary[],
  activeSessionId: '' as string,
  tools: [] as ToolInfo[],
  messages: [
    {
      role: 'assistant',
      author: 'Izuku · SwordCLI',
      content:
        'Welcome to SwordCLI Studio. Connect to your local sword-server above (default http://127.0.0.1:3101) with your Bearer token, or test a prompt right here in Demo Mode.',
    },
  ] as ChatMessage[],
  sending: false,
};

let client = new SwordClient(state.baseUrl, state.token);

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function connectToServer() {
  const urlInput = document.getElementById('url-input') as HTMLInputElement | null;
  const tokenInput = document.getElementById('token-input') as HTMLInputElement | null;
  if (urlInput) state.baseUrl = urlInput.value.trim().replace(/\/$/, '');
  if (tokenInput) state.token = tokenInput.value.trim();

  localStorage.setItem('sword_url', state.baseUrl);
  localStorage.setItem('sword_token', state.token);
  client = new SwordClient(state.baseUrl, state.token);

  try {
    const [status, personas, tools, sessions] = await Promise.all([
      client.getStatus(),
      client.getPersonas(),
      client.getTools(),
      client.listSessions(),
    ]);
    state.connected = true;
    state.serverStatus = status;
    state.statusText = `Connected · v${status.version} (${status.counts.tools} tools)`;
    if (personas.length) {
      state.personas = personas;
      state.selectedPersona = personas[0];
    }
    state.tools = tools;
    state.sessions = sessions;
    if (sessions.length && !state.activeSessionId) {
      state.activeSessionId = sessions[0].id;
    }
  } catch (err) {
    state.connected = false;
    state.statusText = `Connection failed: ${err instanceof Error ? err.message : String(err)}`;
  }
  render();
}

async function handleNewSession() {
  if (!state.connected) {
    state.messages.push({
      role: 'assistant',
      author: 'System',
      content: 'Connect to sword-server first to create a persistent session.',
    });
    render();
    return;
  }
  try {
    const sess = await client.createSession(
      `${state.selectedPersona.name} Session`,
      '/home/bayazid/Documents/Characters'
    );
    state.sessions.unshift(sess);
    state.activeSessionId = sess.id;
    state.messages = [
      {
        role: 'assistant',
        author: `${state.selectedPersona.name} · SwordCLI`,
        content: `Started session "${sess.title}" (${sess.id}). Ready for your prompt.`,
      },
    ];
  } catch (err) {
    state.messages.push({
      role: 'assistant',
      author: 'Error',
      content: `Could not create session: ${err instanceof Error ? err.message : String(err)}`,
    });
  }
  render();
}

async function handleSend() {
  const input = document.getElementById('prompt-input') as HTMLInputElement | null;
  if (!input || state.sending) return;
  const text = input.value.trim();
  if (!text) return;

  input.value = '';
  state.messages.push({ role: 'user', author: 'You', content: text });
  state.sending = true;
  render();

  if (!state.connected || !state.activeSessionId) {
    // Interactive demo fallback
    state.messages.push({
      role: 'assistant',
      author: `${state.selectedPersona.name} (Demo)`,
      content: `[${state.selectedPersona.role}] Received: "${text}".\n\nTo run real tools and multi-provider routing, start sword-server (npm run api) and click Connect.`,
    });
    state.sending = false;
    render();
    return;
  }

  const assistantMsg: ChatMessage = {
    role: 'assistant',
    author: `${state.selectedPersona.name} · SwordCLI`,
    content: '',
  };
  state.messages.push(assistantMsg);
  render();

  try {
    await client.streamChat(state.activeSessionId, text, (ev) => {
      if (ev.type === 'token' && (ev.delta || ev.content)) {
        assistantMsg.content += ev.delta ?? ev.content ?? '';
        render();
      } else if (ev.type === 'error') {
        assistantMsg.content += `\n[Error: ${ev.error || 'unknown'}]`;
        render();
      }
    });
  } catch (err) {
    assistantMsg.content += `\n[Stream error: ${err instanceof Error ? err.message : String(err)}]`;
  } finally {
    state.sending = false;
    render();
  }
}

function render() {
  const app = document.getElementById('app');
  if (!app) return;

  const dotClass = state.connected ? 'connected' : state.statusText.startsWith('Connection failed') ? 'error' : '';

  app.innerHTML = `
    <header class="topbar">
      <div class="brand">
        <span class="brand-badge">⚔ SwordCLI</span>
        <span>Studio</span>
      </div>
      <div class="connect-bar">
        <input id="url-input" type="text" value="${escapeHtml(state.baseUrl)}" placeholder="http://127.0.0.1:3101" aria-label="Server URL" />
        <input id="token-input" type="password" value="${escapeHtml(state.token)}" placeholder="Bearer token" aria-label="Bearer token" />
        <button id="connect-btn" class="primary">Connect</button>
        <span class="status-pill" id="status-pill">
          <span class="dot ${dotClass}"></span>
          <span>${escapeHtml(state.statusText)}</span>
        </span>
      </div>
    </header>

    <div class="layout">
      <aside class="sidebar">
        <div>
          <div class="section-title">
            <span>Personas (${state.personas.length})</span>
          </div>
          <div class="persona-list">
            ${state.personas
              .map(
                (p) => `
              <button class="card-btn ${p.id === state.selectedPersona.id ? 'active' : ''}" data-persona="${escapeHtml(p.id)}">
                <span class="title">${escapeHtml(p.name)}</span>
                <span class="sub">${escapeHtml(p.role)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>

        <div>
          <div class="section-title">
            <span>Sessions (${state.sessions.length})</span>
            <button id="new-session-btn">+ New</button>
          </div>
          <div class="session-list">
            ${
              state.sessions.length === 0
                ? `<div class="sub" style="color:var(--muted);font-size:0.8rem;">No active sessions</div>`
                : state.sessions
                    .map(
                      (s) => `
                  <button class="card-btn ${s.id === state.activeSessionId ? 'active' : ''}" data-session="${escapeHtml(s.id)}">
                    <span class="title">${escapeHtml(s.title || s.id)}</span>
                    <span class="sub">${escapeHtml(s.workdir)}</span>
                  </button>`
                    )
                    .join('')
            }
          </div>
        </div>
      </aside>

      <main class="main">
        <div class="chat-header">
          <div>
            <strong>${escapeHtml(state.selectedPersona.name)}</strong>
            <span style="color:var(--muted);font-size:0.85rem;margin-left:8px;">${escapeHtml(state.selectedPersona.specialty)}</span>
          </div>
          <span class="tag">${state.activeSessionId ? `session:${escapeHtml(state.activeSessionId.slice(0, 8))}` : 'demo'}</span>
        </div>

        <div class="messages" id="messages">
          ${state.messages
            .map(
              (m) => `
            <div class="msg ${m.role}">
              <div class="meta">${escapeHtml(m.author)}</div>
              <div>${escapeHtml(m.content)}</div>
            </div>`
            )
            .join('')}
        </div>

        <div class="tools-strip">
          <span>Tools:</span>
          ${
            state.tools.length
              ? state.tools.slice(0, 8).map((t) => `<span class="tag">${escapeHtml(t.name)}</span>`).join('')
              : `<span class="tag">read_file</span><span class="tag">edit_file</span><span class="tag">run_command</span><span class="tag">mcp</span>`
          }
        </div>

        <form class="composer" id="chat-form">
          <input id="prompt-input" type="text" placeholder="Ask ${escapeHtml(state.selectedPersona.name)} anything..." autocomplete="off" />
          <button type="submit" class="primary" ${state.sending ? 'disabled' : ''}>${state.sending ? 'Sending...' : 'Send'}</button>
        </form>
      </main>
    </div>
  `;

  document.getElementById('connect-btn')?.addEventListener('click', connectToServer);
  document.getElementById('new-session-btn')?.addEventListener('click', handleNewSession);
  document.getElementById('chat-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSend();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-persona]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.persona;
      const found = state.personas.find((p) => p.id === id);
      if (found) {
        state.selectedPersona = found;
        render();
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-session]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeSessionId = btn.dataset.session || '';
      render();
    });
  });

  const msgs = document.getElementById('messages');
  if (msgs) msgs.scrollTop = msgs.scrollHeight;
}

render();
