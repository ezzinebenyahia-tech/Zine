// Mixes per-segment TTS audio clips onto a single timeline aligned with the
// original video's timestamps, then encodes the result as a WAV file.

export async function mixSegments(segments, totalDurationSec, { syncMode = "adaptive", sampleRate = 44100 } = {}) {
  const length = Math.ceil((totalDurationSec + 1) * sampleRate);
  const ctx = new OfflineAudioContext(1, length, sampleRate);

  const decoded = [];
  for (const seg of segments) {
    const buffer = await ctx.decodeAudioData(seg.audioArrayBuffer.slice(0));
    decoded.push({ ...seg, buffer });
  }

  for (let i = 0; i < decoded.length; i++) {
    const seg = decoded[i];
    const source = ctx.createBufferSource();
    source.buffer = seg.buffer;

    if (syncMode === "adaptive") {
      const nextStart = i < decoded.length - 1 ? decoded[i + 1].start : totalDurationSec;
      const availableWindow = Math.max(0.3, nextStart - seg.start);
      if (seg.buffer.duration > availableWindow) {
        const rate = Math.min(1.35, seg.buffer.duration / availableWindow);
        source.playbackRate.value = rate;
      }
    }

    source.connect(ctx.destination);
    source.start(Math.max(0, seg.start));
  }

  return ctx.startRendering();
}

export function audioBufferToWav(buffer) {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const bitDepth = 16;
  const numFrames = buffer.length;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  const channelData = [];
  for (let c = 0; c < numChannels; c++) channelData.push(buffer.getChannelData(c));

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let c = 0; c < numChannels; c++) {
      const clamped = Math.max(-1, Math.min(1, channelData[c][i]));
      view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      offset += 2;
    }
  }

  return new Uint8Array(arrayBuffer);
}
