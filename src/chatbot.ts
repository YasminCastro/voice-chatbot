import {
  pipeline,
  type AutomaticSpeechRecognitionPipeline,
  type TextGenerationPipeline,
  type Message,
} from "@huggingface/transformers";

import { KokoroTTS } from "kokoro-js";

let mic: MediaStream | null = null;
let recorder: MediaRecorder | null = null;
let audioChunks: Blob[] = [];
let ctx: AudioContext | null = null;
let transcriber: AutomaticSpeechRecognitionPipeline | null = null;
let tts: KokoroTTS | null = null;
let onProcessingChange: ((v: boolean) => void) | null = null;
let llm: TextGenerationPipeline | null = null;
let messages: Message[] = [];

export function setProcessingCallback(cb: (v: boolean) => void) {
  onProcessingChange = cb;
}

export async function setup() {
  console.log("Starting setup...");

  tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-ONNX", {
    dtype: "fp32",
    device: "webgpu",
  });

  transcriber = await pipeline(
    "automatic-speech-recognition",
    "onnx-community/whisper-tiny",
    { device: "webgpu" },
  );

  llm = await pipeline(
    "text-generation",
    "HuggingFaceTB/SmolLM2-1.7B-Instruct",
    {
      device: "webgpu",
      dtype: "q4f16",
    },
  );

  messages = [
    {
      role: "system",
      content:
        "You are a helpful assistant. Answer the user's question as best as you can. If you don't know the answer, say you don't know.",
    },
  ];

  ctx = new AudioContext({ sampleRate: 16000 });
  mic = await navigator.mediaDevices.getUserMedia({ audio: true });
  recorder = new MediaRecorder(mic);

  recorder.ondataavailable = (event) => {
    audioChunks.push(event.data);
  };

  recorder.onstop = processAudio;
  console.log("Setup complete");
}

async function processAudio() {
  onProcessingChange?.(true);

  const blob = new Blob(audioChunks);
  const arrBuffer = await blob.arrayBuffer();
  const decodedAudio = await ctx?.decodeAudioData(arrBuffer);
  const waveForm = decodedAudio?.getChannelData(0);
  if (!waveForm || !transcriber) {
    console.log("No audio data or transcriber available");
    onProcessingChange?.(false);
    return;
  }
  const transcription = await transcriber(waveForm);
  audioChunks = [];

  const response = await process(transcription.text);
  await speak(response);

  console.log(response);
  onProcessingChange?.(false);
}

async function process(txt: string) {
  if (!llm) return "Sorry, LLM not initialized.";
  messages.push({ role: "user", content: txt });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const output: any = await llm(messages as any, {
    max_new_tokens: 128,
    do_sample: true,
  });
  const reply = String(output?.[0]?.generated_text?.at(-1)?.content ?? "");
  messages.push({ role: "assistant", content: reply });
  return reply;
}

async function speak(out: string) {
  if (!tts || !ctx) {
    console.log("TTS or AudioContext not initialized");
    return;
  }

  const result = await tts.generate(out, { voice: "af_sky" });

  const audioData = new Float32Array(result.audio);
  let buffer = ctx.createBuffer(1, audioData.length, 24000);
  buffer.copyToChannel(audioData, 0);

  let src = ctx.createBufferSource();
  src.buffer = buffer;
  src.connect(ctx.destination);
  src.start();
}

export function stopTranscription() {
  if (recorder) {
    recorder.stop();
  }
}

export function startRecord() {
  if (recorder) {
    recorder?.start();
  }
}
