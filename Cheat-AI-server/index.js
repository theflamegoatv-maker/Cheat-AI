require('dotenv').config();
const express = require('express');
const multer = require('multer');
const { createWorker } = require('tesseract.js');
const { Configuration, OpenAIApi } = require('openai');
const math = require('mathjs');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const port = process.env.PORT || 4000;

const configuration = new Configuration({ apiKey: process.env.OPENAI_API_KEY });
const openai = new OpenAIApi(configuration);

async function ocrBuffer(buffer) {
  const worker = createWorker();
  await worker.load();
  await worker.loadLanguage('eng');
  await worker.initialize('eng');
  const { data: { text } } = await worker.recognize(buffer);
  await worker.terminate();
  return text;
}

function buildPrompt(text, question) {
  return `Answer the question using this text:\n${text}\n\nQuestion: ${question}`;
}

app.use(express.json());

app.post('/api/ask', upload.single('image'), async (req, res) => {
  try {
    if (!req.file && !req.body.question) return res.status(400).json({ error: 'No image or question provided' });

    let extracted = '';
    if (req.file) extracted = await ocrBuffer(req.file.buffer);

    const promptText = buildPrompt(extracted, req.body.question);

    const completion = await openai.createChatCompletion({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: promptText }],
      max_tokens: 700,
      temperature: 0.2
    });

    res.json({ answer: completion.data.choices[0].message.content });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => console.log(`Cheat-AI server running on port ${port}`));
