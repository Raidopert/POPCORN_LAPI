"use client";

import { useEffect, useRef, useState } from "react";
import * as Tone from "tone";

/**
 * Музыкальный плеер с двумя синтезированными треками:
 *
 * 1) «Britpop» — драйвовый indie 2000-х (Killers / Franz Ferdinand дух).
 *    32 такта @ 124 BPM ≈ 62 сек. Бас Am-F-C-G × 4 с развивающейся
 *    лид-мелодией, гитара с дисторшном, пэды для атмосферы, барабаны.
 *
 * 2) «Пожары» — медленная меланхоличная композиция (atmospheric post-rock).
 *    32 такта @ 78 BPM ≈ 98 сек. Аккорды Am-Em-F-Dm × 4, длинные пэды,
 *    лиричное пианино, разреженный бит, треск-имитация огня.
 *
 * Никаких авторских треков: всё синтезируется на лету через Tone.js.
 * Чтобы подменить на свой MP3 — положи файл в /public/song.mp3 и используй
 * `new Tone.Player("/song.mp3")` вместо этого кода.
 */

type SongId = "britpop" | "pozhary";

const SONGS: { id: SongId; title: string; subtitle: string }[] = [
  { id: "britpop", title: "Britpop", subtitle: "драйв · 124 bpm" },
  { id: "pozhary", title: "Пожары", subtitle: "лирика · 78 bpm" },
];

type BuiltSong = {
  scheduleIds: number[];
  dispose: () => void;
};

export default function MusicPlayer() {
  const [song, setSong] = useState<SongId>("britpop");
  const [showSongs, setShowSongs] = useState(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [ready, setReady] = useState(false);

  const volumeRef = useRef<Tone.Volume | null>(null);
  const transportRef = useRef<ReturnType<typeof Tone.getTransport> | null>(null);
  const builtRef = useRef<BuiltSong | null>(null);
  const startedRef = useRef(false);
  const songRef = useRef<SongId>("britpop");

  // Инициализация transport + volume (один раз)
  useEffect(() => {
    const volumeNode = new Tone.Volume(volumeToDb(volume)).toDestination();
    volumeRef.current = volumeNode;
    const transport = Tone.getTransport();
    transportRef.current = transport;

    return () => {
      try {
        if (builtRef.current) builtRef.current.dispose();
        if (transportRef.current) {
          transportRef.current.stop();
          transportRef.current.cancel();
        }
        volumeNode.dispose();
      } catch {}
      volumeRef.current = null;
      transportRef.current = null;
      builtRef.current = null;
      startedRef.current = false;
    };
     
  }, []);

  // Перестройка песни при смене
  useEffect(() => {
    const transport = transportRef.current;
    const volumeNode = volumeRef.current;
    if (!transport || !volumeNode) return;

    // Сносим старую песню
    if (builtRef.current) {
      try {
        // Останавливаем транспорт перед перестройкой
        const wasPlaying = startedRef.current;
        transport.pause();
        builtRef.current.dispose();
      } catch {}
      builtRef.current = null;
    }

    // Строим новую
    try {
      const built =
        songRef.current === "britpop"
          ? buildBritpop(transport, volumeNode)
          : buildPozhary(transport, volumeNode);
      builtRef.current = built;

      // Если уже играли до переключения — продолжаем воспроизведение
      const resume = startedRef.current;
      if (resume) transport.start();

      /* react-hooks/set-state-in-effect: setState вынесен из синхронной
         части эффекта (следующий кадр) — поведение то же, каскадного
         рендера нет */
      const resumeAt = resume;
      requestAnimationFrame(() => {
        setReady(true);
        if (resumeAt) setPlaying(true);
      });
    } catch (e) {
      console.error("Song build error", e);
    }
     
  }, [song]);

  // Громкость
  useEffect(() => {
    if (volumeRef.current) {
      volumeRef.current.volume.value = volumeToDb(volume);
    }
  }, [volume]);

  // Слушатель запроса на запуск музыки из других частей страницы (hero CTA)
  useEffect(() => {
    const onPlayRequest = () => {
      if (startedRef.current) {
        // Уже играли — если на паузе, возобновим
        if (!playing) handleTogglePlay();
      } else {
        handleStart();
      }
    };
    window.addEventListener("katya:play-music", onPlayRequest);
    return () => window.removeEventListener("katya:play-music", onPlayRequest);
     
  }, [playing]);

  async function handleStart() {
    const transport = transportRef.current;
    if (!transport || startedRef.current) return;
    try {
      await Tone.start();
      transport.start();
      startedRef.current = true;
      setStarted(true);
      setPlaying(true);
      // Уведомляем остальных (hero CTA может обновить своё состояние)
      window.dispatchEvent(new CustomEvent("katya:music-started"));
    } catch (e) {
      console.error("Tone start error", e);
    }
  }

  function handleTogglePlay() {
    const transport = transportRef.current;
    if (!transport || !startedRef.current) return;
    if (playing) {
      transport.pause();
      setPlaying(false);
    } else {
      transport.start();
      setPlaying(true);
    }
  }

  function handleSwitchSong(next: SongId) {
    if (next === songRef.current) {
      setShowSongs(false);
      return;
    }
    songRef.current = next;
    setSong(next);
    setShowSongs(false);
  }

  const currentSong = SONGS.find((s) => s.id === song) ?? SONGS[0];

  return (
    <div
      className="player-panel fixed bottom-4 right-4 z-50 px-3 py-2 sm:px-4 sm:py-3 rounded-xl flex items-center gap-3 max-w-[94vw]"
      role="region"
      aria-label="Музыкальный плеер"
    >
      <button
        onClick={startedRef.current ? handleTogglePlay : handleStart}
        disabled={!ready}
        className="player-btn rounded-full w-10 h-10 flex items-center justify-center text-lg shrink-0"
        aria-label={playing ? "Пауза" : "Слушать музыку"}
        title={playing ? "Пауза" : "Слушать музыку"}
      >
        {playing ? "❚❚" : "►"}
      </button>

      <div className="flex flex-col gap-1 min-w-0">
        {/* Селектор песни */}
        <div className="relative">
          <button
            onClick={() => setShowSongs((v) => !v)}
            className="hand text-base sm:text-lg violet-text whitespace-nowrap flex items-center gap-1.5 hover:opacity-85 transition"
            aria-haspopup="listbox"
            aria-expanded={showSongs}
            title="Сменить мелодию"
          >
            <span>♫ {currentSong.title}</span>
            <span className="text-cream/60 text-xs">▾</span>
          </button>

          {showSongs && (
            <ul
              className="absolute bottom-full mb-2 right-0 player-panel rounded-lg p-1 min-w-[180px] list-none"
              role="listbox"
            >
              {SONGS.map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => handleSwitchSong(s.id)}
                    className={`w-full text-left px-3 py-2 rounded text-sm flex flex-col gap-0.5 transition ${
                      s.id === song
                        ? "bg-royal-violet/60 text-cream"
                        : "text-cream/80 hover:bg-royal-violet/30"
                    }`}
                    role="option"
                    aria-selected={s.id === song}
                  >
                    <span className="hand text-base violet-text">♫ {s.title}</span>
                    <span className="text-cream/60 text-xs">{s.subtitle}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Громкость */}
        <div className="flex items-center gap-2">
          <span className="text-cream/60 text-xs" aria-hidden>🔈</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="violet-range w-24 sm:w-32"
            aria-label="Громкость"
          />
          <span className="text-cream/60 text-xs w-8 text-right tabular-nums">
            {Math.round(volume * 100)}
          </span>
        </div>
      </div>

      {!startedRef.current && (
        <span className="hidden sm:block text-cream/70 text-xs hand whitespace-nowrap pl-1">
          нажми ►
        </span>
      )}
    </div>
  );
}

// =================================================================
// ПЕСНЯ 1: BRITPOP v2 — драйвовый indie 2000-х, 32 такта @ 124 BPM ≈ 62 сек
// =================================================================
function buildBritpop(transport: ReturnType<typeof Tone.getTransport>, volumeNode: Tone.Volume): BuiltSong {
  const nodes: Tone.ToneAudioNode[] = [];
  const scheduleIds: number[] = [];

  // Темп и loop
  transport.bpm.value = 124;
  transport.loop = true;
  transport.loopStart = 0;
  transport.loopEnd = "32m"; // 32 такта ≈ 62 сек

  // === Бас ===
  const bassSynth = new Tone.MonoSynth({
    oscillator: { type: "sawtooth" },
    envelope: { attack: 0.02, decay: 0.2, sustain: 0.6, release: 0.25 },
    filter: { Q: 2, type: "lowpass", rolloff: -24 },
    filterEnvelope: {
      attack: 0.02, decay: 0.18, sustain: 0.5, release: 0.3,
      baseFrequency: 180, octaves: 3.2,
    },
  }).connect(volumeNode);
  bassSynth.volume.value = -4;
  nodes.push(bassSynth);

  // === Гитара (полифон) с дисторшном + хорус ===
  const dist = new Tone.Distortion({ distortion: 0.45, wet: 0.6 });
  const chorus = new Tone.Chorus({ frequency: 1.2, delayTime: 3.5, depth: 0.55, wet: 0.3 }).start();
  const guitarSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sawtooth" },
    envelope: { attack: 0.015, decay: 0.35, sustain: 0.25, release: 0.6 },
  }).chain(dist, chorus, volumeNode);
  guitarSynth.volume.value = -11;
  nodes.push(dist, chorus, guitarSynth);

  // === Пэд (атмосфера) — мягкий длинный синт ===
  const padFilter = new Tone.Filter({ type: "lowpass", frequency: 1200, Q: 0.5 });
  const padSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sine" },
    envelope: { attack: 0.6, decay: 0.4, sustain: 0.7, release: 1.5 },
  }).connect(padFilter);
  padFilter.connect(volumeNode);
  padSynth.volume.value = -16;
  nodes.push(padFilter, padSynth);

  // === Лид-гитара ===
  const leadDelay = new Tone.FeedbackDelay({ delayTime: "8n.", feedback: 0.32, wet: 0.28 });
  const leadReverb = new Tone.Reverb({ decay: 2.5, wet: 0.25 });
  const leadSynth = new Tone.Synth({
    oscillator: { type: "square" },
    envelope: { attack: 0.02, decay: 0.18, sustain: 0.35, release: 0.4 },
  }).chain(leadDelay, leadReverb, volumeNode);
  leadSynth.volume.value = -14;
  nodes.push(leadDelay, leadReverb, leadSynth);

  // === Ударные ===
  const kick = new Tone.MembraneSynth({
    pitchDecay: 0.04, octaves: 6,
    envelope: { attack: 0.001, decay: 0.4, sustain: 0.0 },
  }).connect(volumeNode);
  kick.volume.value = -2;
  nodes.push(kick);

  const snare = new Tone.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.001, decay: 0.18, sustain: 0 },
  }).connect(volumeNode);
  snare.volume.value = -10;
  nodes.push(snare);

  const hatFilter = new Tone.Filter({ type: "highpass", frequency: 7000, Q: 0.7 });
  const hat = new Tone.NoiseSynth({
    noise: { type: "white" },
    envelope: { attack: 0.001, decay: 0.04, sustain: 0 },
  }).connect(hatFilter);
  hatFilter.connect(volumeNode);
  hat.volume.value = -18;
  nodes.push(hatFilter, hat);

  // === Паттерн: 32 такта, аккорды Am-F-C-G повтор 8 раз ===
  const sec2n = Tone.Time("2n").toSeconds();
  const sec8n = Tone.Time("8n").toSeconds();
  const sec4n = Tone.Time("4n").toSeconds();
  const sec2ndot = Tone.Time("2n.").toSeconds();
  const sec3n = Tone.Time("3n").toSeconds();
  const sec1m = Tone.Time("1m").toSeconds();

  const bassNotes = ["A1", "F1", "C2", "G1"];
  const chords = [
    ["A3", "C4", "E4", "A4"], // Am
    ["F3", "A3", "C4", "F4"], // F
    ["C4", "E4", "G4", "C5"], // C
    ["G3", "B3", "D4", "G4"], // G
  ];
  // Пэд-аккорды (на октаву выше, мягче)
  const padChords = [
    ["A4", "C5", "E5"],
    ["F4", "A4", "C5"],
    ["C5", "E5", "G5"],
    ["G4", "B4", "D5"],
  ];

  // Лид-мелодия: 4 фразы по 4 такта, развивается
  // Фраза 1 (такты 0-3) — узнаваемая
  // Фраза 2 (такты 4-7) — ответ
  // Фраза 3 (такты 8-11) — развитие вверх
  // Фраза 4 (такты 12-15) — кульминация и спад
  // (повтор 2 раза для 32 тактов)
  const leadEvents: { offset: number; note: string; dur: string; vel: number }[] = [];

  function addLeadPhrase(phraseStartBar: number, phrase: number) {
    const startSec = phraseStartBar * sec1m;
    const phraseNotes = [
      // Фраза 1: лиричное вступление
      [
        ["A4", "8n", 0.78], ["C5", "8n", 0.78], ["E5", "4n", 0.82], ["D5", "8n", 0.7],
        ["C5", "8n", 0.72], ["A4", "8n", 0.7], ["F4", "8n", 0.7], ["G4", "4n", 0.8],
      ],
      // Фраза 2: ответ (нисходящий)
      [
        ["G5", "8n", 0.82], ["E5", "8n", 0.78], ["C5", "4n", 0.78], ["D5", "4n", 0.78],
        ["B4", "8n", 0.72], ["D5", "8n", 0.72], ["G5", "2n", 0.85],
      ],
      // Фраза 3: подъём вверх
      [
        ["A5", "8n", 0.85], ["G5", "8n", 0.78], ["E5", "8n", 0.78], ["A5", "4n", 0.88],
        ["C6", "8n", 0.9], ["B5", "8n", 0.85], ["A5", "4n", 0.88], ["G5", "8n", 0.78],
      ],
      // Фраза 4: кульминация и спад
      [
        ["E5", "8n", 0.78], ["G5", "8n", 0.82], ["A5", "2n", 0.92],
        ["G5", "8n", 0.78], ["E5", "8n", 0.75], ["C5", "4n", 0.78], ["A4", "2n", 0.8],
      ],
    ];

    const notes = phraseNotes[phrase];
    let t = startSec;
    for (const [note, dur, vel] of notes) {
      leadEvents.push({ offset: t, note: note as string, dur: dur as string, vel: vel as number });
      t += Tone.Time(dur as string).toSeconds();
    }
  }

  // 32 такта = 8 проходов по 4 аккорда = 2 повтора фраз 1-4
  // Такты 0-15: фразы 1,2,3,4 (по 4 такта)
  // Такты 16-31: фразы 1,2,3,4 (по 4 такта)
  for (const passStartBar of [0, 16]) {
    for (let p = 0; p < 4; p++) {
      addLeadPhrase(passStartBar + p * 4, p);
    }
  }

  // Бас — каждый такт
  let bar = 0;
  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      const note = bassNotes[bar % 4];
      try {
        bassSynth.triggerAttackRelease(note, "8n", time);
        bassSynth.triggerAttackRelease(note, "8n", time + sec2n);
      } catch {}
      bar++;
    }, "1m", 0)
  );

  // Гитарные аккорды — каждый такт
  let gBar = 0;
  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      const chord = chords[gBar % 4];
      try {
        guitarSynth.triggerAttackRelease(chord, "2n", time, 0.78);
        guitarSynth.triggerAttackRelease(chord, "4n", time + sec2ndot, 0.5);
      } catch {}
      gBar++;
    }, "1m", 0)
  );

  // Пэд — каждые 2 такта, длинные ноты
  let pBar = 0;
  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      const padChord = padChords[(pBar >> 1) % 4];
      try {
        padSynth.triggerAttackRelease(padChord, "1m", time, 0.5);
      } catch {}
      pBar += 2;
    }, "2m", 0)
  );

  // Лид-мелодия — полный цикл 16 тактов, повторяется 2 раза
  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      leadEvents.forEach((ev) => {
        try {
          leadSynth.triggerAttackRelease(ev.note, ev.dur, time + ev.offset, ev.vel);
        } catch {}
      });
    }, sec1m * 16, 0)
  );

  // Кик — на 1 и 3
  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      try {
        kick.triggerAttackRelease("C1", "8n", time);
        kick.triggerAttackRelease("C1", "8n", time + sec2n);
      } catch {}
    }, "1m", 0)
  );

  // Снейр — на 2 и 4
  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      try {
        snare.triggerAttackRelease("8n", time + sec8n);
        snare.triggerAttackRelease("8n", time + sec3n);
      } catch {}
    }, "1m", 0)
  );

  // Хэт — 4 удара на такт
  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      for (let i = 0; i < 4; i++) {
        try {
          hat.triggerAttackRelease("32n", time + i * sec4n, 0.35 + (i % 2) * 0.15);
        } catch {}
      }
    }, "1m", 0)
  );

  return {
    scheduleIds,
    dispose: () => {
      try {
        transport.pause();
        scheduleIds.forEach((id) => { try { transport.clear(id); } catch {} });
        transport.cancel();
        nodes.forEach((n) => { try { n.dispose(); } catch {} });
      } catch {}
    },
  };
}

// =================================================================
// ПЕСНЯ 2: ПОЖАРЫ — меланхоличная лирика, 32 такта @ 78 BPM ≈ 98 сек
// =================================================================
function buildPozhary(transport: ReturnType<typeof Tone.getTransport>, volumeNode: Tone.Volume): BuiltSong {
  const nodes: Tone.ToneAudioNode[] = [];
  const scheduleIds: number[] = [];

  transport.bpm.value = 78;
  transport.loop = true;
  transport.loopStart = 0;
  transport.loopEnd = "32m"; // 32 такта ≈ 98 сек

  // === Пэд (основа) — длинный мягкий синт с slow attack ===
  const padReverb = new Tone.Reverb({ decay: 6, wet: 0.45 });
  const padFilter = new Tone.Filter({ type: "lowpass", frequency: 900, Q: 0.4 });
  const padSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "fatsine", count: 3, spread: 30 },
    envelope: { attack: 1.2, decay: 0.6, sustain: 0.8, release: 3.0 },
  }).chain(padFilter, padReverb, volumeNode);
  padSynth.volume.value = -10;
  nodes.push(padFilter, padReverb, padSynth);

  // === Пианино (лид) — лиричное, с длинным release ===
  const pianoReverb = new Tone.Reverb({ decay: 4, wet: 0.4 });
  const pianoDelay = new Tone.FeedbackDelay({ delayTime: "4n.", feedback: 0.28, wet: 0.2 });
  const pianoSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 0.01, decay: 0.4, sustain: 0.25, release: 1.5 },
  }).chain(pianoDelay, pianoReverb, volumeNode);
  pianoSynth.volume.value = -10;
  nodes.push(pianoDelay, pianoReverb, pianoSynth);

  // === Бас — глубокий, тёплый ===
  const bassSynth = new Tone.MonoSynth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.1, decay: 0.4, sustain: 0.7, release: 1.0 },
    filter: { Q: 1, type: "lowpass" },
    filterEnvelope: {
      attack: 0.1, decay: 0.3, sustain: 0.6, release: 1.0,
      baseFrequency: 200, octaves: 2,
    },
  }).connect(volumeNode);
  bassSynth.volume.value = -8;
  nodes.push(bassSynth);

  // === Треск огня (атмосферный фоновый шум) ===
  const fireFilter = new Tone.Filter({ type: "bandpass", frequency: 1200, Q: 0.5 });
  const fireNoise = new Tone.NoiseSynth({
    noise: { type: "brown" },
    envelope: { attack: 0.01, decay: 0.05, sustain: 0.6 },
  }).connect(fireFilter);
  fireFilter.connect(volumeNode);
  fireNoise.volume.value = -24;
  nodes.push(fireFilter, fireNoise);

  // === Пул «потрескиваний» — 8 предсозданных коротких шумовых синтезаторов ===
  type Crack = { synth: Tone.NoiseSynth; filter: Tone.Filter };
  const crackPool: Crack[] = Array.from({ length: 8 }, () => {
    const filter = new Tone.Filter({
      type: "bandpass",
      frequency: 800 + Math.random() * 2400,
      Q: 4,
    });
    filter.connect(volumeNode);
    const synth = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.05, sustain: 0 },
    }).connect(filter);
    synth.volume.value = -32;
    nodes.push(filter, synth);
    return { synth, filter };
  });

  // === Кик — мягкий, глубокий (только на 1 иногда) ===
  const kick = new Tone.MembraneSynth({
    pitchDecay: 0.1, octaves: 4,
    envelope: { attack: 0.005, decay: 0.8, sustain: 0.0 },
  }).connect(volumeNode);
  kick.volume.value = -10;
  nodes.push(kick);

  // === Аккорды: Am - Em - F - Dm × 8 (повтор 8 раз для 32 тактов) ===
  // На каждый такт один аккорд, по 4 аккорда в фразе × 8 фраз = 32 такта
  const sec2n = Tone.Time("2n").toSeconds();
  const sec4n = Tone.Time("4n").toSeconds();
  const sec1m = Tone.Time("1m").toSeconds();
  const sec2m = Tone.Time("2m").toSeconds();

  const padChords = [
    ["A3", "C4", "E4"], // Am
    ["E3", "G3", "B3"], // Em
    ["F3", "A3", "C4"], // F
    ["D3", "F3", "A3"], // Dm
  ];
  const bassNotes = ["A1", "E2", "F1", "D2"];

  // Пэд — на каждые 2 такта, длинные ноты
  let pBar = 0;
  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      const chord = padChords[(pBar >> 1) % 4];
      try {
        padSynth.triggerAttackRelease(chord, sec2m, time, 0.5);
      } catch {}
      pBar += 2;
    }, "2m", 0)
  );

  // Бас — на 1 и 3 каждого такта (медленный пульс)
  let bBar = 0;
  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      const note = bassNotes[bBar % 4];
      try {
        bassSynth.triggerAttackRelease(note, "2n", time);
      } catch {}
      bBar++;
    }, "1m", 0)
  );

  // Пианино — лиричная мелодия по 4 такта, 8 фраз
  // Минорная, нисходящая, в духе пост-рока
  const pianoPhrases: { bar: number; offset: number; note: string; dur: string; vel: number }[][] = [
    // Фраза 1 (такты 0-3): вступление
    [
      { bar: 0, offset: 0,          note: "A4", dur: "2n", vel: 0.7 },
      { bar: 0, offset: sec2n,      note: "C5", dur: "4n", vel: 0.68 },
      { bar: 1, offset: 0,          note: "E5", dur: "2n.", vel: 0.75 },
      { bar: 2, offset: 0,          note: "D5", dur: "2n", vel: 0.68 },
      { bar: 2, offset: sec2n,      note: "C5", dur: "4n", vel: 0.65 },
      { bar: 3, offset: 0,          note: "B4", dur: "1m", vel: 0.7 },
    ],
    // Фраза 2 (такты 4-7): ответ
    [
      { bar: 4, offset: 0,          note: "B4", dur: "2n", vel: 0.68 },
      { bar: 4, offset: sec2n,      note: "E5", dur: "4n", vel: 0.72 },
      { bar: 5, offset: 0,          note: "G5", dur: "2n.", vel: 0.78 },
      { bar: 6, offset: 0,          note: "F5", dur: "2n", vel: 0.7 },
      { bar: 6, offset: sec2n,      note: "E5", dur: "4n", vel: 0.68 },
      { bar: 7, offset: 0,          note: "A4", dur: "1m", vel: 0.72 },
    ],
    // Фраза 3 (такты 8-11): подъём
    [
      { bar: 8, offset: 0,          note: "A5", dur: "2n", vel: 0.8 },
      { bar: 8, offset: sec2n,      note: "G5", dur: "4n", vel: 0.75 },
      { bar: 9, offset: 0,          note: "F5", dur: "2n.", vel: 0.78 },
      { bar: 10, offset: 0,         note: "E5", dur: "2n", vel: 0.72 },
      { bar: 10, offset: sec2n,     note: "D5", dur: "4n", vel: 0.68 },
      { bar: 11, offset: 0,         note: "C5", dur: "1m", vel: 0.75 },
    ],
    // Фраза 4 (такты 12-15): кульминация
    [
      { bar: 12, offset: 0,         note: "E5", dur: "2n", vel: 0.78 },
      { bar: 12, offset: sec2n,     note: "G5", dur: "4n", vel: 0.82 },
      { bar: 13, offset: 0,         note: "A5", dur: "2n.", vel: 0.88 },
      { bar: 13, offset: sec2n + sec4n, note: "C6", dur: "4n", vel: 0.85 },
      { bar: 14, offset: 0,         note: "B5", dur: "2n", vel: 0.78 },
      { bar: 14, offset: sec2n,     note: "A5", dur: "4n", vel: 0.75 },
      { bar: 15, offset: 0,         note: "G5", dur: "1m", vel: 0.78 },
    ],
  ];

  // 32 такта = 8 фраз. 4 фразы уже есть, повторим их дважды (такты 0-15 и 16-31)
  const pianoEvents: { offset: number; note: string; dur: string; vel: number }[] = [];
  for (const passStartBar of [0, 16]) {
    for (let p = 0; p < 4; p++) {
      const phrase = pianoPhrases[p];
      for (const ev of phrase) {
        pianoEvents.push({
          offset: (passStartBar + ev.bar) * sec1m + ev.offset,
          note: ev.note,
          dur: ev.dur,
          vel: ev.vel,
        });
      }
    }
  }

  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      pianoEvents.forEach((ev) => {
        try {
          pianoSynth.triggerAttackRelease(ev.note, ev.dur, time + ev.offset, ev.vel);
        } catch {}
      });
    }, sec1m * 32, 0)
  );

  // Кик — мягкий, на 1 каждого 2-го такта (разреженный бит)
  let kBar = 0;
  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      if (kBar % 2 === 0) {
        try {
          kick.triggerAttackRelease("C1", "2n", time);
        } catch {}
      }
      kBar++;
    }, "1m", 0)
  );

  // Треск огня — постоянный низкоуровневый шум + случайные потрескивания из пула
  let crackIdx = 0;
  scheduleIds.push(
    transport.scheduleRepeat((time: number) => {
      // Постоянный фоновый шум
      try {
        fireNoise.triggerAttack(time);
        fireNoise.triggerRelease(time + sec1m * 0.95);
      } catch {}
      // Случайные «потрескивания» — берём из пула по кругу
      for (let i = 0; i < 4; i++) {
        if (Math.random() < 0.45) {
          try {
            const crack = crackPool[crackIdx % crackPool.length];
            crackIdx++;
            // Меняем фильтр для разнообразия
            crack.filter.frequency.rampTo(600 + Math.random() * 2800, 0.05, time);
            crack.synth.triggerAttackRelease("32n", time + i * sec4n + Math.random() * 0.2, 0.4 + Math.random() * 0.4);
          } catch {}
        }
      }
    }, "1m", 0)
  );

  return {
    scheduleIds,
    dispose: () => {
      try {
        transport.pause();
        scheduleIds.forEach((id) => { try { transport.clear(id); } catch {} });
        transport.cancel();
        nodes.forEach((n) => { try { n.dispose(); } catch {} });
      } catch {}
    },
  };
}

function volumeToDb(v: number): number {
  if (v <= 0.001) return -60;
  const db = 20 * Math.log10(v);
  return Math.max(-60, Math.min(0, db));
}
