const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());

app.use('/script.js', (req, res) => {
  res.status(404).send('Not found');
});

app.use(express.static(path.join(__dirname, 'public')));

// CORS — à adapter quand tu as un domaine custom
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.post('/api/check', async (req, res) => {
  try {
    const { prefix, suffix } = req.body;
    if (!prefix || prefix.length !== 5) {
      return res.status(400).json({ error: 'bad request' });
    }

    const response = await fetch(
      `https://api.pwnedpasswords.com/range/${prefix}`
    );
    const text = await response.text();

    const found = text.split('\n').some(line => {
      const [lineSuffix] = line.split(':');
      return lineSuffix.trim().toUpperCase() === suffix.toUpperCase();
    });

    // Réponse volontairement vague — aucune mention de password/breach
    res.json({ match: found });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

// Fallback vers index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on port ${PORT}`));