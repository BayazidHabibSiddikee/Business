export interface Persona {
  id: string;
  name: string;
  role: string;
  specialty: string;
}

export interface ToolInfo {
  name: string;
  description: string;
}

export interface ModelInfo {
  id: string;
  name?: string;
  provider?: string;
}

export interface SessionSummary {
  id: string;
  title: string;
  workdir: string;
  model?: string;
  created_at?: string;
}

export interface ServerStatus {
  status: string;
  version: string;
  uptimeSeconds: number;
  counts: {
    providers: number;
    sessions: number;
    tools: number;
    personas: number;
  };
}

export interface ChatEvent {
  type: 'token' | 'tool_start' | 'tool_end' | 'done' | 'error';
  content?: string;
  delta?: string;
  name?: string;
  error?: string;
}

export const DEFAULT_PERSONAS: Persona[] = [
  { id: 'izuku', name: 'Izuku', role: 'Full-Stack & Systems Architect', specialty: 'TypeScript, Node.js, architecture, debugging' },
  { id: 'mahina', name: 'Mahina', role: 'UI/UX & Frontend Engineer', specialty: 'React, CSS systems, accessibility, design' },
  { id: 'muhan', name: 'Muhan', role: 'Backend & Database Specialist', specialty: 'SQLite, Postgres, APIs, performance' },
  { id: 'plastos', name: 'Plastos', role: 'CAD & Mechanical Designer', specialty: 'FreeCAD, 3D printing, tolerances, enclosures' },
  { id: 'monk', name: 'Monk Maecenas', role: 'Security & Pentest Auditor', specialty: 'AppSec, threat modeling, code auditing' },
  { id: 'prince', name: 'Prince Rishad', role: 'DevOps & Infrastructure', specialty: 'Docker, CI/CD, Linux, deployment' },
  { id: 'turing', name: 'Turing Voss', role: 'Algorithms & Math Solver', specialty: 'Differential equations, optimization, C++' },
  { id: 'sable', name: 'Sable Chen', role: 'Embedded & Firmware Engineer', specialty: 'STM32, ESP32, RTOS, hardware bring-up' },
  { id: 'ada', name: 'Ada Vance', role: 'Applied ML & RAG Engineer', specialty: 'Embeddings, FTS5, LangGraph, evals' },
  { id: 'kael', name: 'Kael Vector', role: 'Robotics & Control Systems', specialty: 'PID tuning, kinematics, ROS 2, mechatronics' },
];

export class SwordClient {
  constructor(
    public baseUrl: string,
    public token: string
  ) {}

  private headers(): Record<string, string> {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.token) h['Authorization'] = `Bearer ${this.token}`;
    return h;
  }

  async getStatus(): Promise<ServerStatus> {
    const res = await fetch(`${this.baseUrl}/api/status`, { headers: this.headers() });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data;
  }

  async getPersonas(): Promise<Persona[]> {
    const res = await fetch(`${this.baseUrl}/api/personas`, { headers: this.headers() });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data.personas;
  }

  async getTools(): Promise<ToolInfo[]> {
    const res = await fetch(`${this.baseUrl}/api/tools`, { headers: this.headers() });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data.tools;
  }

  async getModels(): Promise<ModelInfo[]> {
    const res = await fetch(`${this.baseUrl}/api/models`, { headers: this.headers() });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data.models;
  }

  async listSessions(): Promise<SessionSummary[]> {
    const res = await fetch(`${this.baseUrl}/api/sessions`, { headers: this.headers() });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data.sessions;
  }

  async createSession(title: string, workdir: string): Promise<SessionSummary> {
    const res = await fetch(`${this.baseUrl}/api/sessions`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({ title, workdir }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || `HTTP ${res.status}`);
    }
    const json = await res.json();
    return json.data.session;
  }

  async streamChat(
    sessionId: string,
    content: string,
    onEvent: (ev: ChatEvent) => void
  ): Promise<void> {
    const res = await fetch(`${this.baseUrl}/api/sessions/${sessionId}/chat`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({ content }),
    });
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const raw = line.slice(6).trim();
          if (!raw || raw === '[DONE]') continue;
          try {
            onEvent(JSON.parse(raw) as ChatEvent);
          } catch {
            // ignore malformed SSE chunk
          }
        }
      }
    }
  }
}
