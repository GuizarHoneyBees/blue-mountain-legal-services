// Receives the website's request form and emails it. Nothing is stored or logged.
const ORIGINS = [
  'https://guizarhoneybees.github.io',
  'https://bmlegalservices.com',
  'https://www.bmlegalservices.com',
];

// [field, label, longest allowed, required]
const FIELDS = [
  ['name', 'Name', 200, true],
  ['contact', 'Best contact', 200, true],
  ['service', 'Service needed', 60, true],
  ['case', 'Case number', 200, false],
  ['documents', 'Documents or person to locate', 1000, true],
  ['deadline', 'Deadline', 20, true],
  ['firm', 'Firm or agency', 200, false],
  ['notes', 'Notes', 5000, false],
];
const MAX_BODY = 40000;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const allowed = ORIGINS.includes(origin);
    const headers = { Vary: 'Origin' };
    if (allowed) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Methods'] = 'POST';
      headers['Access-Control-Allow-Headers'] = 'Content-Type';
    }
    const reply = (status, ok) => Response.json({ ok }, { status, headers });

    if (!allowed) return reply(403, false);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return reply(405, false);

    if (env.LIMITER) {
      const key = request.headers.get('CF-Connecting-IP') || 'unknown';
      const { success } = await env.LIMITER.limit({ key });
      if (!success) return reply(429, false);
    }

    let data;
    try {
      const body = await request.text();
      if (body.length > MAX_BODY) return reply(413, false);
      data = JSON.parse(body);
    } catch {
      return reply(400, false);
    }
    if (!data || typeof data !== 'object') return reply(400, false);

    // Hidden field that only bots fill in. Answer normally so they don't adapt.
    if (data.website) return reply(200, true);

    const lines = [];
    for (const [field, label, max, required] of FIELDS) {
      const text = typeof data[field] === 'string' ? data[field].trim() : '';
      if (text.length > max || (required && !text)) return reply(400, false);
      if (text) lines.push(`${label}: ${text}`);
    }

    // The same checks as the page: a way to reply, and a deadline that hasn't passed.
    // Two days of slack, because this clock runs on UTC and a deadline counts from midnight.
    const contact = data.contact.trim();
    const reachable = /[^\s@]+@[^\s@]+\.[^\s@]{2,}/.test(contact) || contact.replace(/\D/g, '').length >= 10;
    const deadline = Date.parse(data.deadline.trim());
    if (!reachable || !(deadline >= Date.now() - 2 * 86400000)) return reply(400, false);

    // Sends from the account's own workers.dev address, so no domain setup is needed.
    const sender = env.SEND_FROM ||
      `requests@${new URL(request.url).hostname.split('.').slice(1).join('.')}`;
    const message = {
      to: env.SEND_TO,
      from: { email: sender, name: 'Blue Mountain website' },
      // No names or case numbers here: subjects show on lock screens.
      subject: 'New service request from the website',
      text: lines.join('\n'),
    };
    if (/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(contact)) message.replyTo = contact;

    try {
      await env.EMAIL.send(message);
    } catch {
      return reply(502, false);
    }
    return reply(200, true);
  },
};
