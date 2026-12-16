const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwj9jxFwtKkTN4YWeb5EFfcvdOpSzkHJ6C3yV7eEasEs61QcNki6uMz6-0HaP3VRVY1LA/exec';

export const handler = async () => {
  try {
    const response = await fetch(APPS_SCRIPT_URL, { redirect: 'follow' });
    if (!response.ok) {
      return {
        statusCode: 502,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
        body: JSON.stringify({ ok: false, error: 'Google Sheets tidak dapat dicapai.' }),
      };
    }

    const result = await response.json();
    if (!result || result.ok !== true || !Array.isArray(result.records)) {
      return {
        statusCode: 502,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
        body: JSON.stringify({ ok: false, error: 'Jawapan Google Sheets tidak sah.' }),
      };
    }

    return {
      statusCode: 200,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      body: JSON.stringify(result),
    };
  } catch (_) {
    return {
      statusCode: 502,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      body: JSON.stringify({ ok: false, error: 'Google Sheets tidak dapat dicapai.' }),
    };
  }
};
