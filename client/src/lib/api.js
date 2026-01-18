const API_BASE = '/api';

export async function createSession(name) {
  const res = await fetch(`${API_BASE}/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name })
  });
  return res.json();
}

export async function getSession(id) {
  const res = await fetch(`${API_BASE}/sessions/${id}`);
  if (!res.ok) throw new Error('Session not found');
  return res.json();
}

export async function joinSession(sessionId, name) {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name })
  });
  return res.json();
}

export async function addPresenter(sessionId, name) {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/presenters`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name })
  });
  return res.json();
}

export async function activatePresenter(sessionId, presenterId) {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/presenters/${presenterId}/activate`, {
    method: 'POST'
  });
  return res.json();
}

export async function submitEvaluation(data) {
  const res = await fetch(`${API_BASE}/evaluations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function getFeedback(presenterId) {
  const res = await fetch(`${API_BASE}/presenters/${presenterId}/feedback`);
  return res.json();
}

export async function checkEvaluation(presenterId, participantId) {
  const res = await fetch(`${API_BASE}/evaluations/check?presenter_id=${presenterId}&participant_id=${participantId}`);
  return res.json();
}
