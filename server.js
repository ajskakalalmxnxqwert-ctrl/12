const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || 'YOUR_API_KEY_HERE';

app.get('/api/download', async (req, res) => {
  const { url } = req.query;

  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    const rapidApiResponse = await axios.get(
      'https://soundcloud-downloader2.p.rapidapi.com/download',
      {
        params: { url },
        headers: {
          'x-rapidapi-key': RAPIDAPI_KEY,
          'x-rapidapi-host': 'soundcloud-downloader2.p.rapidapi.com'
        }
      }
    );

    const data = rapidApiResponse.data;
    const downloadUrl = data.download_url || data.url || data.link;
    const title = data.title || 'track';

    if (!downloadUrl) throw new Error('No download URL');

    const audio = await axios({
      method: 'get',
      url: downloadUrl,
      responseType: 'stream'
    });

    const safeTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();

    res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}.mp3"`);
    res.setHeader('Content-Type', 'audio/mpeg');

    audio.data.pipe(res);

  } catch (e) {
    res.status(500).json({ error: 'Download failed' });
  }
});

app.listen(PORT, () => console.log("Running on " + PORT));
