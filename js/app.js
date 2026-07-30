import { getFFmpeg, fetchFile, probeDuration, extractAudio, extractAudioChunk, muxFinalVideo, deleteFile } from "./ffmpegClient.js";
import { transcribeAudio, translateBatch, synthesizeSpeech } from "./openaiClient.js";
import { mixSegments, audioBufferToWav } from "./audioMixer.js";

const CHUNK_SECONDS = 900; // 15 min per Whisper request, keeps upload well under the 25MB limit
const TRANSLATE_BATCH_SIZE = 40;
const TTS_CONCURRENCY = 3;

const STORAGE_KEY = "voxtrad_api_key";

const els = {
  apiKey: document.getElementById("api-key"),
  rememberKey: document.getElementById("remember-key"),
  voiceSelect: document.getElementById("voice-select"),
  qualitySelect: document.getElementById("quality-select"),
  syncSelect: document.getElementById("sync-select"),
  dropzone: document.getElementById("dropzone"),
  dropzoneText: document.getElementById("dropzone-text"),
  videoInput: document.getElementById("video-input"),
  previewVideo: document.getElementById("preview-video"),
  fileInfo: document.getElementById("file-info"),
  btnTranslate: document.getElementById("btn-translate"),
  progressSection: document.getElementById("progress-section"),
  progressBar: document.getElementById("progress-bar"),
  logConsole: document.getElementById("log-console"),
  resultSection: document.getElementById("resultats"),
  resultVideo: document.getElementById("result-video"),
  btnDownload: document.getElementById("btn-download"),
  transcriptView: document.getElementById("transcript-view"),
};

let selectedFile = null;

// --- API key persistence -----------------------------------------------

const savedKey = localStorage.getItem(STORAGE_KEY);
if (savedKey) {
  els.apiKey.value = savedKey;
  els.rememberKey.checked = true;
}

els.apiKey.addEventListener("input", () => {
  if (els.rememberKey.checked) localStorage.setItem(STORAGE_KEY, els.apiKey.value);
  updateTranslateButton();
});

els.rememberKey.addEventListener("change", () => {
  if (els.rememberKey.checked) {
    localStorage.setItem(STORAGE_KEY, els.apiKey.value);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
});

// --- File selection -------------------------------------------------------

els.dropzone.addEventListener("click", () => els.videoInput.click());
els.dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  els.dropzone.classList.add("dragover");
});
els.dropzone.addEventListener("dragleave", () => els.dropzone.classList.remove("dragover"));
els.dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  els.dropzone.classList.remove("dragover");
  const file = e.dataTransfer.files?.[0];
  if (file) setSelectedFile(file);
});
els.videoInput.addEventListener("change", () => {
  const file = els.videoInput.files?.[0];
  if (file) setSelectedFile(file);
});

function setSelectedFile(file) {
  selectedFile = file;
  els.dropzoneText.textContent = file.name;
  els.previewVideo.src = URL.createObjectURL(file);
  els.previewVideo.hidden = false;
  els.fileInfo.textContent = `${file.name} — ${(file.size / (1024 * 1024)).toFixed(1)} Mo`;
  updateTranslateButton();
}

function updateTranslateButton() {
  els.btnTranslate.disabled = !selectedFile || !els.apiKey.value.trim();
}

// --- Progress / step UI ----------------------------------------------------

const STEP_WEIGHTS = { extract: 10, transcribe: 30, translate: 15, tts: 35, mux: 10 };
const STEP_ORDER = ["extract", "transcribe", "translate", "tts", "mux"];
let stepProgress = {};

function resetSteps() {
  stepProgress = Object.fromEntries(STEP_ORDER.map((s) => [s, 0]));
  for (const step of STEP_ORDER) {
    const li = document.querySelector(`.step-list li[data-step="${step}"]`);
    li.classList.remove("active", "done", "error");
  }
  renderProgressBar();
}

function setStepStatus(step, status) {
  const li = document.querySelector(`.step-list li[data-step="${step}"]`);
  li.classList.remove("active", "done", "error");
  if (status) li.classList.add(status);
  if (status === "done") stepProgress[step] = 100;
  renderProgressBar();
}

function setStepFraction(step, fraction) {
  stepProgress[step] = Math.max(0, Math.min(100, fraction * 100));
  renderProgressBar();
}

function renderProgressBar() {
  const total = STEP_ORDER.reduce((sum, step) => sum + (STEP_WEIGHTS[step] * stepProgress[step]) / 100, 0);
  els.progressBar.style.width = `${total}%`;
}

function log(message) {
  els.logConsole.textContent += `${message}\n`;
  els.logConsole.scrollTop = els.logConsole.scrollHeight;
}

// --- Helpers ----------------------------------------------------------------

function formatTimestamp(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const current = index++;
      results[current] = await fn(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function guessExtension(filename) {
  const match = /\.([a-zA-Z0-9]+)$/.exec(filename);
  return match ? match[1] : "mp4";
}

// --- Main pipeline ------------------------------------------------------------

els.btnTranslate.addEventListener("click", () => {
  runPipeline().catch((err) => {
    console.error(err);
    log(`ERREUR : ${err.message}`);
    for (const step of STEP_ORDER) {
      const li = document.querySelector(`.step-list li[data-step="${step}"]`);
      if (li.classList.contains("active")) li.classList.add("error");
    }
    els.btnTranslate.disabled = false;
  });
});

async function runPipeline() {
  const apiKey = els.apiKey.value.trim();
  const voice = els.voiceSelect.value;
  const quality = els.qualitySelect.value;
  const syncMode = els.syncSelect.value;

  els.btnTranslate.disabled = true;
  els.progressSection.hidden = false;
  els.resultSection.hidden = true;
  els.logConsole.textContent = "";
  resetSteps();

  log("Chargement du moteur vidéo (ffmpeg.wasm)...");
  const ffmpeg = await getFFmpeg((message) => {
    if (/^\s*(frame=|size=)/.test(message)) return; // skip noisy progress lines
    log(message);
  });

  const ext = guessExtension(selectedFile.name);
  const inputName = `input.${ext}`;
  await ffmpeg.writeFile(inputName, await fetchFile(selectedFile));

  // --- 1. Extract audio -----------------------------------------------------
  setStepStatus("extract", "active");
  log("Extraction de la piste audio...");
  const duration = await probeDuration(ffmpeg, inputName);
  if (!duration) throw new Error("Impossible de lire la durée de la vidéo — le fichier est peut-être corrompu ou dans un format non supporté.");
  log(`Durée détectée : ${formatTimestamp(duration)}`);
  await extractAudio(ffmpeg, inputName, "audio.mp3");
  setStepStatus("extract", "done");

  // --- 2. Transcribe (chunked to stay under Whisper's 25MB limit) -----------
  setStepStatus("transcribe", "active");
  const chunkCount = Math.max(1, Math.ceil(duration / CHUNK_SECONDS));
  const allSegments = [];
  let fullEnglishText = "";

  for (let i = 0; i < chunkCount; i++) {
    const start = i * CHUNK_SECONDS;
    const chunkDuration = Math.min(CHUNK_SECONDS, duration - start);
    const chunkName = `chunk_${i}.mp3`;
    log(`Transcription du segment ${i + 1}/${chunkCount} (${formatTimestamp(start)} → ${formatTimestamp(start + chunkDuration)})...`);
    const chunkBytes = await extractAudioChunk(ffmpeg, "audio.mp3", start, chunkDuration, chunkName);
    const result = await transcribeAudio(apiKey, chunkBytes, chunkName);
    fullEnglishText += `${result.text}\n`;
    for (const seg of result.segments || []) {
      allSegments.push({ start: seg.start + start, end: seg.end + start, textEn: seg.text.trim() });
    }
    await deleteFile(ffmpeg, chunkName);
    setStepFraction("transcribe", (i + 1) / chunkCount);
  }

  if (allSegments.length === 0) {
    throw new Error("Aucune parole détectée dans la vidéo.");
  }
  log(`${allSegments.length} segments transcrits.`);
  setStepStatus("transcribe", "done");

  // --- 3. Translate -----------------------------------------------------------
  setStepStatus("translate", "active");
  for (let i = 0; i < allSegments.length; i += TRANSLATE_BATCH_SIZE) {
    const batch = allSegments.slice(i, i + TRANSLATE_BATCH_SIZE);
    log(`Traduction des segments ${i + 1} à ${i + batch.length}...`);
    const translations = await translateBatch(apiKey, batch.map((s) => s.textEn));
    translations.forEach((text, j) => {
      batch[j].textFr = text;
    });
    setStepFraction("translate", Math.min(1, (i + batch.length) / allSegments.length));
  }
  setStepStatus("translate", "done");

  // --- 4. Text-to-speech --------------------------------------------------------
  setStepStatus("tts", "active");
  let ttsDone = 0;
  await mapWithConcurrency(allSegments, TTS_CONCURRENCY, async (seg) => {
    const audioArrayBuffer = await synthesizeSpeech(apiKey, seg.textFr, { voice, model: quality });
    seg.audioArrayBuffer = audioArrayBuffer;
    ttsDone += 1;
    setStepFraction("tts", ttsDone / allSegments.length);
    log(`Voix générée pour le segment ${ttsDone}/${allSegments.length}.`);
  });
  setStepStatus("tts", "done");

  // --- 5. Mix + mux final video --------------------------------------------------
  setStepStatus("mux", "active");
  log("Assemblage de la piste audio française sur la timeline...");
  const mixedBuffer = await mixSegments(allSegments, duration, { syncMode });
  const wavBytes = audioBufferToWav(mixedBuffer);

  log("Fusion avec la vidéo d'origine...");
  const outputBytes = await muxFinalVideo(ffmpeg, inputName, wavBytes, "output.mp4");
  setStepStatus("mux", "done");

  const blob = new Blob([outputBytes.buffer], { type: "video/mp4" });
  const url = URL.createObjectURL(blob);
  els.resultVideo.src = url;
  const baseName = selectedFile.name.replace(/\.[^.]+$/, "");
  els.btnDownload.href = url;
  els.btnDownload.download = `traduction-fr-${baseName}.mp4`;

  renderTranscript(allSegments);

  els.resultSection.hidden = false;
  els.resultSection.scrollIntoView({ behavior: "smooth" });
  els.btnTranslate.disabled = false;
  log("Terminé !");
}

function renderTranscript(segments) {
  els.transcriptView.innerHTML = "";
  for (const seg of segments) {
    const row = document.createElement("div");
    row.className = "transcript-row";
    row.innerHTML = `
      <span class="transcript-time">${formatTimestamp(seg.start)}</span>
      <span class="transcript-en">${escapeHtml(seg.textEn)}</span>
      <span class="transcript-fr">${escapeHtml(seg.textFr || "")}</span>
    `;
    els.transcriptView.appendChild(row);
  }
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
