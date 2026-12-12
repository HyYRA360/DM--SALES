import type {
  CoachMode,
  ObjectionTriageResult,
  ReplyGradeResult,
  SmartMatchItem,
} from '../types/playbook';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}

export async function transcribeAudioClip(params: {
  audioBase64: string;
  mimeType: string;
  context?: 'prospect' | 'rep';
}): Promise<string> {
  const data = await postJson<{ transcript: string }>('/api/transcribe', params);
  return data.transcript;
}

export async function smartMatchObjections(params: {
  query?: string;
  mediaBase64?: string;
  mediaMimeType?: string;
  topK?: number;
}): Promise<SmartMatchItem[]> {
  const data = await postJson<{ matches: SmartMatchItem[] }>('/api/smart-match', params);
  return data.matches;
}

export async function gradeSalesReply(params: {
  replyText: string;
  objectionText?: string;
  questionNumber?: number;
}): Promise<ReplyGradeResult> {
  const data = await postJson<{ grade: ReplyGradeResult }>('/api/decide', {
    mode: 'grade-reply',
    ...params,
  });
  return data.grade;
}

export async function triageProspectObjection(
  objectionText: string
): Promise<ObjectionTriageResult> {
  const data = await postJson<{ triage: ObjectionTriageResult }>('/api/decide', {
    mode: 'triage-objection',
    objectionText,
  });
  return data.triage;
}

export async function sendCoachChatMessage(params: {
  mode: CoachMode;
  messages: Array<{ role: 'user' | 'model'; text: string }>;
  focusQuestionNumber?: number;
}): Promise<string> {
  const data = await postJson<{ reply: string }>('/api/coach/chat', params);
  return data.reply;
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('Could not encode file data.'));
        return;
      }
      resolve(result.slice(commaIdx + 1));
    };
    reader.onerror = () => reject(new Error('Failed to read file data.'));
    reader.readAsDataURL(blob);
  });
}
