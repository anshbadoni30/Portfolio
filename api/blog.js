export default function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method === 'GET') return response.status(200).json({ posts: [] });
  if (request.method === 'POST') {
    return response.status(503).json({ error: 'Publishing requires a configured blog server.' });
  }
  response.setHeader('Allow', 'GET, POST');
  return response.status(405).end();
}
