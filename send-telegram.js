export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ ok: false, error: 'Method Not Allowed' }),
    };
  }

  const BOT_TOKEN = process.env.BOT_TOKEN;
  const CHAT_ID = process.env.CHAT_ID;

  if (!BOT_TOKEN || !CHAT_ID) {
    return {
      statusCode: 500,
      body: JSON.stringify({ ok: false, error: 'Server not configured' }),
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (e) {
    return {
      statusCode: 400,
      body: JSON.stringify({ ok: false, error: 'Invalid JSON' }),
    };
  }

  const { name, phone, email, date, time, comment, tariff } = payload;

  const tariffLabels = { smart: 'Smart', pro: 'Pro', vip: 'VIP' };
  const tariffLabel = tariffLabels[tariff] || 'Smart';

  const text =
    '📝 Новая запись на курс визажа:\n\n' +
    `🎯 Тариф: ${tariffLabel}\n` +
    `👤 Имя: ${name}\n` +
    `📱 Телефон: ${phone}\n` +
    (email ? `📧 Email: ${email}\n` : '') +
    `📅 Дата: ${date}\n` +
    `🕒 Время: ${time}\n` +
    (comment ? `💬 Комментарий: ${comment}\n` : '');

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text,
          parse_mode: 'HTML',
        }),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.ok) {
      return {
        statusCode: 502,
        body: JSON.stringify({ ok: false, error: 'Telegram API error' }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true }),
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 502,
      body: JSON.stringify({ ok: false, error: 'Network error' }),
    };
  }
}
