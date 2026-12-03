import type {
  AgentSession,
  Checkpoint1Decision,
  Checkpoint2Decision,
  FounderInput,
  MetaResponse,
  ProviderConfig,
} from './types';

async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });

  const text = await response.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Unexpected server response (${response.status})`);
  }

  if (!response.ok) {
    const errMsg =
      typeof data === 'object' && data !== null && 'error' in data
        ? String((data as { error: unknown }).error)
        : `Request failed with HTTP ${response.status}`;
    throw new Error(errMsg);
  }

  return data as T;
}

export async function fetchMeta(): Promise<MetaResponse> {
  return apiRequest<MetaResponse>('/api/meta');
}

export async function startHarvest(
  input: FounderInput,
  providerConfig: ProviderConfig
): Promise<AgentSession> {
  const res = await apiRequest<{ session: AgentSession }>('/api/sessions/harvest', {
    method: 'POST',
    body: JSON.stringify({ input, providerConfig }),
  });
  return res.session;
}

export async function submitCheckpoint1(
  sessionId: string,
  decision: Checkpoint1Decision,
  providerConfig: ProviderConfig
): Promise<AgentSession> {
  const res = await apiRequest<{ session: AgentSession }>(
    `/api/sessions/${encodeURIComponent(sessionId)}/checkpoint1`,
    {
      method: 'POST',
      body: JSON.stringify({ decision, providerConfig }),
    }
  );
  return res.session;
}

export async function submitCheckpoint2(
  sessionId: string,
  decision: Checkpoint2Decision,
  providerConfig: ProviderConfig
): Promise<AgentSession> {
  const res = await apiRequest<{ session: AgentSession }>(
    `/api/sessions/${encodeURIComponent(sessionId)}/checkpoint2`,
    {
      method: 'POST',
      body: JSON.stringify({ decision, providerConfig }),
    }
  );
  return res.session;
}
