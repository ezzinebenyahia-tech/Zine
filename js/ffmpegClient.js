// Wrapper around ffmpeg.wasm (single-threaded core, no crossOriginIsolated requirement)
// so this works on plain static hosting without special COOP/COEP headers.
// The CDN modules are loaded lazily (only once the user starts a translation)
// so the rest of the page works even before that network fetch resolves.
const CORE_BASE = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm";

let ffmpegInstance = null;
let logBuffer = [];
let modulesPromise = null;

function loadModules() {
  if (!modulesPromise) {
    modulesPromise = Promise.all([
      import("https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js"),
      import("https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.1/dist/esm/index.js"),
    ]);
  }
  return modulesPromise;
}

export async function fetchFile(input) {
  const [, util] = await loadModules();
  return util.fetchFile(input);
}

export async function getFFmpeg(onLog) {
  if (ffmpegInstance) return ffmpegInstance;

  const [{ FFmpeg }, { toBlobURL }] = await loadModules();

  const ffmpeg = new FFmpeg();
  ffmpeg.on("log", ({ message }) => {
    logBuffer.push(message);
    if (logBuffer.length > 800) logBuffer.shift();
    onLog?.(message);
  });

  await ffmpeg.load({
    coreURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.js`, "text/javascript"),
    wasmURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.wasm`, "application/wasm"),
  });

  ffmpegInstance = ffmpeg;
  return ffmpeg;
}

export function clearLogs() {
  logBuffer = [];
}

export function getRecentLogs() {
  return logBuffer.join("\n");
}

export async function probeDuration(ffmpeg, inputName) {
  clearLogs();
  try {
    await ffmpeg.exec(["-i", inputName]);
  } catch {
    // ffmpeg exits non-zero when no output is given; the Duration line is still logged.
  }
  const logs = getRecentLogs();
  const match = logs.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
  if (!match) return null;
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + parseFloat(match[3]);
}

export async function extractAudio(ffmpeg, inputName, outName = "audio.mp3") {
  await ffmpeg.exec(["-i", inputName, "-vn", "-ac", "1", "-ar", "16000", "-b:a", "64k", outName]);
  return ffmpeg.readFile(outName);
}

export async function extractAudioChunk(ffmpeg, sourceName, startSec, durationSec, outName) {
  await ffmpeg.exec([
    "-ss", String(startSec),
    "-t", String(durationSec),
    "-i", sourceName,
    "-ac", "1",
    "-ar", "16000",
    "-b:a", "64k",
    outName,
  ]);
  return ffmpeg.readFile(outName);
}

export async function muxFinalVideo(ffmpeg, videoInputName, wavBytes, outName = "output.mp4") {
  await ffmpeg.writeFile("translated_audio.wav", wavBytes);
  await ffmpeg.exec([
    "-i", videoInputName,
    "-i", "translated_audio.wav",
    "-map", "0:v:0",
    "-map", "1:a:0",
    "-c:v", "copy",
    "-c:a", "aac",
    "-b:a", "192k",
    "-shortest",
    outName,
  ]);
  return ffmpeg.readFile(outName);
}

export async function deleteFile(ffmpeg, name) {
  try {
    await ffmpeg.deleteFile(name);
  } catch {
    // ignore missing files
  }
}
