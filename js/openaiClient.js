// Thin wrapper around the OpenAI REST API, called directly from the browser
// with the user's own API key. The key never leaves the browser except in
// requests sent straight to api.openai.com.
const API_BASE = "https://api.openai.com/v1";

async function buildApiError(res) {
  let detail = res.statusText;
  try {
    const json = await res.json();
    detail = json.error?.message || JSON.stringify(json);
  } catch {
    // response body wasn't JSON, keep statusText
  }
  if (res.status === 401) {
    detail += " — vérifie que ta clé API est correcte et active.";
  }
  if (res.status === 429) {
    detail += " — quota ou limite de débit OpenAI atteinte.";
  }
  return new Error(`Erreur API OpenAI (${res.status}) : ${detail}`);
}

export async function transcribeAudio(apiKey, bytes, filename = "audio.mp3") {
  const form = new FormData();
  form.append("file", new Blob([bytes], { type: "audio/mpeg" }), filename);
  form.append("model", "whisper-1");
  form.append("response_format", "verbose_json");
  form.append("language", "en");

  const res = await fetch(`${API_BASE}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });
  if (!res.ok) throw await buildApiError(res);
  return res.json(); // { text, segments: [{ start, end, text }, ...] }
}

export async function translateBatch(apiKey, texts) {
  const res = await fetch(`${API_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content:
            'Tu es un traducteur professionnel spécialisé dans le doublage vidéo. ' +
            'Traduis chaque phrase anglaise en français naturel et oralisé, en gardant ' +
            'autant que possible une longueur et un rythme proches de l\'original pour ' +
            'faciliter le doublage. Réponds uniquement avec un objet JSON de la forme ' +
            '{"translations": ["...", "..."]} contenant exactement le même nombre ' +
            'd\'éléments, dans le même ordre, sans aucun commentaire additionnel.',
        },
        { role: "user", content: JSON.stringify(texts) },
      ],
    }),
  });
  if (!res.ok) throw await buildApiError(res);
  const data = await res.json();
  const parsed = JSON.parse(data.choices[0].message.content);
  if (!Array.isArray(parsed.translations) || parsed.translations.length !== texts.length) {
    throw new Error("La traduction renvoyée par l'API ne correspond pas au nombre de segments attendu.");
  }
  return parsed.translations;
}

export async function synthesizeSpeech(apiKey, text, { voice = "nova", model = "tts-1" } = {}) {
  const res = await fetch(`${API_BASE}/audio/speech`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model, voice, input: text, response_format: "mp3" }),
  });
  if (!res.ok) throw await buildApiError(res);
  return res.arrayBuffer();
}
