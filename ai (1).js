export async function onRequestPost({ request, env }) {
  const { q } = await request.json().catch(() => ({}));
  if (!q || q.length > 500 || !env.GEMINI_API_KEY) return new Response('Unavailable', { status: 400 });
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: 'You are the shopping assistant for Veltrix Shop BD, Bagerhat, Bangladesh. Answer briefly about products and services.' }] },
      contents: [{ parts: [{ text: q }] }],
    }),
  });
  if (!r.ok) return new Response('AI error', { status: 502 });
  const d = await r.json();
  return Response.json({ text: d.candidates?.[0]?.content?.parts?.[0]?.text || 'Please ask again.' });
}
