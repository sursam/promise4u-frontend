import { publicApiUrl } from '@/lib/public-api';

export async function POST(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) {
    return Response.json({ message: 'Send a JSON chat message.' }, { status: 415 });
  }

  const body = await request.text();
  if (Buffer.byteLength(body) > 96_000) {
    return Response.json({ message: 'The chat message is too large.' }, { status: 413 });
  }

  try {
    const reply = await fetch(publicApiUrl('chatbot/message'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(17_000),
    });
    const result = await reply.json();
    if (reply.status >= 500) throw new Error('Chat backend unavailable');
    return Response.json(result, { status: reply.status });
  } catch {
    return Response.json({ message: 'Chat is temporarily unavailable. Please try again.' }, { status: 503 });
  }
}
