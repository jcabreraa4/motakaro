const audioBitsPerSecond = 32000;

// Measured in Levels, One Every 100 ms
const levelTime = 100;
const minPart = 30;
const minPause = 8;

interface RecordOptions {
  onPart: (audio: Blob) => void;
  onLevel: (level: number) => void;
}

function startRecorder(stream: MediaStream, onAudio: (audio: Blob) => void) {
  const recorder = new MediaRecorder(stream, { audioBitsPerSecond });
  recorder.ondataavailable = (e) => onAudio(e.data);
  recorder.start();
  return recorder;
}

// Records Everything, and Also in Parts Cut When the Speaker Pauses
export function recordAudio(stream: MediaStream, { onPart, onLevel }: RecordOptions) {
  const audio = new Promise<Blob>((resolve) => startRecorder(stream, resolve));
  let recorder = startRecorder(stream, onPart);
  let part = { length: 0, pause: 0, peak: 0 };

  const context = new AudioContext();
  const analyser = context.createAnalyser();
  const samples = new Float32Array(analyser.fftSize);
  context.createMediaStreamSource(stream).connect(analyser);

  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(samples);
    const level = Math.sqrt(samples.reduce((total, sample) => total + sample ** 2, 0) / samples.length);
    onLevel(level);

    // Pauses Are Quiet Compared to the Loudest Moment
    const peak = Math.max(part.peak, level);
    part = { length: part.length + 1, pause: level < peak / 5 ? part.pause + 1 : 0, peak };
    if (part.length < minPart || part.pause < minPause || peak < 0.02) return;

    // Cut Part
    recorder.stop();
    recorder = startRecorder(stream, onPart);
    part = { length: 0, pause: 0, peak: 0 };
  }, levelTime);

  // Recorders End With Their Microphone
  return function stop() {
    clearInterval(timer);
    stream.getTracks().forEach((track) => track.stop());
    context.close();
    return audio;
  };
}
