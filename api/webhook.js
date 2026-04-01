export default async function handler(req, res) {
  // Apenas permite requisições POST vindo do frontend
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // O Vercel puxará a URL pelo ambiente (environment variable)
  const webhookUrl = process.env.BOT_WEBHOOK_URL;

  if (!webhookUrl) {
    console.error('BOT_WEBHOOK_URL não configurada no Vercel.');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  try {
    // Repassa os dados para o SheetDB/Planilha
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(req.body)
    });

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    console.error('Erro ao conectar com Webhook:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
