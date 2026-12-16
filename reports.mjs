const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwj9jxFwtKkTN4YWeb5EFfcvdOpSzkHJ6C3yV7eEasEs61QcNki6uMz6-0HaP3VRVY1LA/exec';

const json = (statusCode, value) => ({
  statusCode,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  body: JSON.stringify(value),
});

export const handler = async event => {
  try {
    if (event.httpMethod === 'POST') {
      const writeKey = process.env.SILOBE_WRITE_KEY;
      if (!writeKey) return json(503, { ok: false, error: 'Simpanan laporan belum dikonfigurasi di Netlify.' });

      const payload = JSON.parse(event.body || '{}');
      if (payload.action !== 'sync' || !Array.isArray(payload.records)) {
        return json(400, { ok: false, error: 'Permintaan simpan laporan tidak sah.' });
      }
      // Kunci disimpan sebagai rahsia Netlify. Pelayar penyelaras tidak pernah menerimanya.
      payload.writeKey = writeKey;
      const upstreamBody = new URLSearchParams({ payload: JSON.stringify(payload) });
      const upstream = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: upstreamBody,
        redirect: 'follow',
      });
      const result = await upstream.json();
      if (!result || result.ok !== true) {
        return json(502, { ok: false, error: result?.error || 'Google Sheets menolak simpanan.' });
      }
      return json(200, { ok: true });
    }

    if (event.httpMethod !== 'GET') return json(405, { ok: false, error: 'Kaedah tidak disokong.' });
    const response = await fetch(APPS_SCRIPT_URL, { redirect: 'follow' });
    if (!response.ok) return json(502, { ok: false, error: 'Google Sheets tidak dapat dicapai.' });
    const result = await response.json();
    if (!result || result.ok !== true || !Array.isArray(result.records)) return json(502, { ok: false, error: 'Jawapan Google Sheets tidak sah.' });
    return json(200, result);
  } catch (_) {
    return json(502, { ok: false, error: 'Google Sheets tidak dapat dicapai.' });
  }
};
