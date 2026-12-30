import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Timer,
  ListChecks,
  Coffee,
  ChartNoAxesColumn,
  Settings,
  Maximize,
  Minimize,
  RotateCcw,
  SlidersHorizontal,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  X,
  Check,
  Plus,
  Circle,
  CircleCheck,
  Trash2,
  Image as Photo,
  ChevronDown,
  Volume2,
  CloudRain,
  Waves,
  Wind,
  Music2,
  Upload,
  Cat,
  Repeat,
  Headphones,
  ArrowRight,
} from "lucide-react";
import "@fontsource-variable/nunito";
import "@fontsource/fraunces/latin-600.css";
import Cafe, { drinks } from "./cafe";
import "./style.css";
import { asset, drinkImage, songUrl } from "./assets";
const modes = ["Focus", "Short break", "Long break", "Stopwatch"];
const scenes = [
  "Seaside dusk",
  "Tokyo rain",
  "Forest cabin",
  "Alpine express",
  "Snowfall library",
];
const songs = ["Window Seat", "Blue Hour", "Paper Planes"];
const initial = {
  mode: 0,
  durations: [25, 5, 15, 0],
  elapsed: 0,
  start: 0,
  tasks: [],
  notes: "",
  scene: 0,
  log: [],
  saved: [],
  pantry: [],
  vol: [60, 0, 0, 0],
  track: 0,
  dim: 16,
  stars: true,
  bell: true,
  buddy: "Miso",
};
const fmt = (n) =>
  [Math.floor(n / 60), n % 60].map((x) => String(x).padStart(2, "0")).join(":");
const sameDay = (d, e) =>
  new Date(d).toDateString() === new Date(e).toDateString();
const sceneUrl = (i) => asset("/scene" + i + ".webp");
const audio = ["song0", "rain", "waves", "wind"].map(
  (src) => new Audio(asset("/" + src + ".mp3")),
);
audio.forEach((a, i) => (a.loop = i !== 0));
let context;
function unlock() {
  context ??= new AudioContext();
  context.resume();
}
function bell() {
  if (!context) return;
  [659, 988].forEach((f, i) => {
    let osc = context.createOscillator(),
      gain = context.createGain(),
      t = context.currentTime + 0.22 * i;
    osc.connect(gain).connect(context.destination);
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2);
    osc.start(t);
    osc.stop(t + 2);
  });
}
function App() {
  const [s, update] = useState(() => {
    try {
      return { ...initial, ...JSON.parse(localStorage.along || "{}") };
    } catch {
      return initial;
    }
  });
  const set = (patch) => update((old) => ({ ...old, ...patch }));
  const [now, tick] = useState(Date.now),
    [panel, open] = useState(""),
    [toast, say] = useState(""),
    [playing, play] = useState(false),
    [full, expand] = useState(false),
    [custom, wall] = useState(""),
    [local, track] = useState(null),
    [mix, mixing] = useState(false);
  const timeout = useRef(),
    dialog = useRef();
  const notify = (x) => {
    clearTimeout(timeout.current);
    say(x);
    timeout.current = setTimeout(() => say(""), 4600);
  };
  const close = () => open("");
  const running = !!s.start,
    watch = s.mode === 3,
    total = s.durations[s.mode] * 60000;
  const elapsed = s.elapsed + (running ? Math.max(0, now - s.start) : 0);
  const display = fmt(
    watch
      ? Math.floor(elapsed / 1000)
      : Math.max(0, Math.ceil((total - elapsed) / 1000)),
  );
  const task = s.tasks.find((t) => t.id === s.active && !t.done);
  const today = s.log.filter((x) => sameDay(x.date, now));
  const reset = (mode = s.mode) => set({ elapsed: 0, start: 0, mode });
  function toggle() {
    unlock();
    const time = Date.now();
    tick(time);
    set(
      running
        ? { elapsed: s.elapsed + time - s.start, start: 0 }
        : { start: time },
    );
  }
  function finish() {
    const mins = watch ? Math.floor(elapsed / 60000) : s.durations[s.mode];
    const log = s.log.concat({
      date: Date.now(),
      mins,
      task: task?.name || "Focus",
      scene: s.scene,
    });
    if (!s.mode || watch) {
      if (mins) set({ log });
      reset(
        log.filter((x) => x.mins && sameDay(now, x.date)).length % 4 ? 1 : 2,
      );
      notify("Nice work! Time to stretch with " + s.buddy + ".");
    } else {
      reset(0);
      notify("Break’s over. Ready for another round?");
    }
    if (s.bell) bell();
  }
  useEffect(() => {
    const i = setInterval(() => tick(Date.now()), 250);
    const fs = () => expand(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", fs);
    return () => {
      clearInterval(i);
      document.removeEventListener("fullscreenchange", fs);
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.along = JSON.stringify(s);
    } catch {
      notify("Browser storage unavailable. Changes will only last this visit.");
    }
  }, [s]);
  useEffect(() => {
    document.title =
      (running ? display + " · " : "") + "Along · " + modes[s.mode];
  }, [display, running, s.mode]);
  useEffect(() => {
    if (running && !watch && elapsed >= total) finish();
    if (s.brew && now >= s.brew.end) {
      notify("Time to check your " + drinks[s.brew.id][0].toLowerCase() + "!");
      if (s.bell) bell();
      set({ brew: null });
    }
  }, [now]);
  useEffect(() => {
    if (panel) {
      dialog.current.showModal();
      dialog.current.scrollTop = 0;
    } else dialog.current.close();
  }, [panel]);
  useEffect(() => {
    function key(e) {
      if (
        !panel &&
        e.code === "Space" &&
        !e.repeat &&
        e.target === document.body
      ) {
        e.preventDefault();
        toggle();
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  });
  function music(on) {
    play(on);
    if (on)
      audio[0].play().catch((e) => {
        if (e.name !== "AbortError") {
          play(false);
          notify("Could not play this track. Try another.");
        }
      });
    else audio[0].pause();
  }
  function select(i, file = null, on = true) {
    if (local) URL.revokeObjectURL(local.url);
    track(file);
    set({ track: i });
    audio[0].src = file?.url || songUrl(i);
    music(on);
  }
  function skip(d) {
    select((s.track + d + 3) % 3);
  }
  useEffect(() => {
    audio[0].src = songUrl(s.track);
  }, []);
  useEffect(() => {
    audio[0].loop = !!s.repeat;
    audio[0].onended = () => skip(1);
  }, [s.track, s.repeat, local]);
  useEffect(() => {
    audio.forEach((a, i) => {
      a.volume = (s.vol[i] / 100) * (i ? 0.45 : 1);
      if (i) {
        if (mix && s.vol[i])
          a.play().catch(() => notify("Tap a sound again to enable audio."));
        else a.pause();
      }
    });
  }, [s.vol, mix]);
  const icon = (Icon, label, click, cls = "") => (
    <button
      title={label}
      aria-label={label}
      className={"icon " + cls}
      onClick={click}
    >
      <Icon />
    </button>
  );
  const transport = (
    <>
      {icon(SkipBack, "Previous track", () => skip(-1), "skip")}
      {icon(
        playing ? Pause : Play,
        playing ? "Pause music" : "Play music",
        () => music(!playing),
        "play",
      )}
      {icon(SkipForward, "Next track", () => skip(1), "skip")}
    </>
  );
  const slider = (name, value, change) => (
    <input
      type="range"
      min="0"
      max="100"
      aria-label={name}
      value={value}
      onChange={(e) => change(+e.target.value)}
    />
  );
  const time = new Date(now).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  const nav = [
    ["Focus", Timer],
    ["Tasks", ListChecks],
    ["Café", Coffee],
    ["Journey", ChartNoAxesColumn],
  ];
  const stats = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - 6 + i);
    return {
      label: d.toLocaleDateString("en", { weekday: "short" }),
      mins: s.log.reduce(
        (a, x) => a + (sameDay(x.date, d) ? x.mins || 0 : 0),
        0,
      ),
    };
  });
  return (
    <main className={"scene" + s.scene}>
      <div
        className="world"
        style={{
          backgroundImage: "url(" + (custom || sceneUrl(s.scene)) + ")",
        }}
      />
      <div
        className="shade"
        style={{ backgroundColor: "rgba(18,10,44," + s.dim / 125 + ")" }}
      />
      {s.stars && !custom && (
        <div className={"effects effect" + s.scene}>
          {Array.from({ length: 54 }, (_, i) => (
            <i
              key={i}
              style={{
                left: 18 + ((i * 67) % 65) + "%",
                top: 10 + ((i * 31) % 58) + "%",
                animationDelay: -i * 0.47 + "s",
              }}
            />
          ))}
        </div>
      )}
      <header>
        <button className="logo" onClick={() => open("Companion")}>
          <img src={asset("/cat.svg")} />
          Along
        </button>
        <nav className="glass">
          {nav.map(([name, I]) => (
            <button
              key={name}
              className={
                (!panel && name === "Focus") || panel === name ? "active" : ""
              }
              onClick={() => open(name === "Focus" ? "" : name)}
            >
              <I />
              {name}
            </button>
          ))}
        </nav>
        <div className="tools">
          <time>{time}</time>
          {icon(Settings, "Settings", () => open("Settings"))}
          {document.fullscreenEnabled &&
            icon(full ? Minimize : Maximize, "Toggle fullscreen", () =>
              full
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen(),
            )}
        </div>
      </header>
      <div className="center">
        <div className="tabs glass">
          {(watch ? [0, 3] : [0, 1, 2]).map((i) => (
            <button
              className={s.mode === i ? "active" : ""}
              key={i}
              onClick={() => {
                if (s.mode !== i) reset(i);
              }}
            >
              {modes[i]}
            </button>
          ))}
        </div>
        <div className="digits" role="timer">
          {display}
        </div>
        <div className="actions">
          {icon(RotateCcw, "Reset timer", () => reset(), "glass")}
          <button className="start" onClick={toggle}>
            {running ? <Pause /> : <Play />}
            {running ? "Pause" : s.elapsed ? "Resume" : "Start"}
          </button>
          {icon(
            SlidersHorizontal,
            "Timer options",
            () => open("Timer options"),
            "glass",
          )}
        </div>
        {watch && elapsed >= 60000 && (
          <button className="task glass" onClick={finish}>
            <Check />
            Finish session
          </button>
        )}
        <button className="task" onClick={() => open("Tasks")}>
          {task ? <Circle /> : <Plus />}
          <span>{task?.name || "Add a task"}</span>
        </button>
      </div>
      {!custom && (
        <button
          className="pet"
          aria-label={"Talk to " + s.buddy}
          onClick={() => open("Companion")}
        >
          <span>{s.buddy} ♡</span>
        </button>
      )}
      {(s.brew || (s.cup != null && sameDay(s.cupDate, now))) && (
        <button className="cup glass" onClick={() => open("My drink")}>
          <img src={drinkImage(s.brew?.id ?? s.cup)} />
          {s.brew
            ? fmt(Math.max(0, Math.ceil((s.brew.end - now) / 1000)))
            : drinks[s.cup][0]}
        </button>
      )}
      <footer>
        <div className="player glass">
          <button
            className="track"
            aria-label="Open music"
            onClick={() => open("Soundscape")}
          >
            <img src={sceneUrl([1, 4, 3][s.track])} />
            <span>
              <b>{local?.name || songs[s.track]}</b>
              <small>
                {local
                  ? "My music"
                  : ["Lo-fi beats", "Ambient keys", "Lo-fi beats"][s.track]}
              </small>
            </span>
          </button>
          {transport}
        </div>
        <div className="bottom">
          {icon(Headphones, "Soundscape", () => open("Soundscape"), "glass")}
          <button
            aria-label="Choose scene"
            className="glass sceneButton"
            onClick={() => open("Scenes")}
          >
            <Photo />
            <span>{custom ? "My scene" : scenes[s.scene]}</span>
            <ChevronDown />
          </button>
        </div>
      </footer>
      <dialog
        ref={dialog}
        aria-label={panel}
        onCancel={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="inside" key={panel}>
          <div className="line heading">
            <h1>{panel}</h1>
            {icon(X, "Close", close)}
          </div>
          {(panel === "Café" || panel === "My drink") && (
            <Cafe
              current={panel === "My drink"}
              {...{ s, set, now, notify, close }}
            />
          )}
          {panel === "Tasks" && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  let name = e.target.task.value.trim();
                  if (!name) return;
                  const id = Date.now();
                  set({ tasks: [{ name, id }, ...s.tasks], active: id });
                  e.target.reset();
                }}
              >
                <input
                  autoFocus
                  name="task"
                  placeholder="What are you working on?"
                  maxLength="120"
                  required
                />
                <button aria-label="Add task" className="primary">
                  <Plus />
                </button>
              </form>
              {s.tasks.map((t) => (
                <div className="line row" key={t.id}>
                  {icon(t.done ? CircleCheck : Circle, "Toggle " + t.name, () =>
                    set({
                      tasks: s.tasks.map((x) =>
                        x === t ? { ...x, done: !x.done } : x,
                      ),
                    }),
                  )}
                  <button
                    className={"grow " + (t.done ? "done" : "")}
                    disabled={t.done}
                    onClick={() => {
                      set({ active: t.id });
                      close();
                    }}
                  >
                    {t.name}
                    {task === t && <small>Focusing</small>}
                  </button>
                  {icon(Trash2, "Delete " + t.name, () =>
                    set({ tasks: s.tasks.filter((x) => x !== t) }),
                  )}
                </div>
              ))}
              <h3>Quick notes</h3>
              <textarea
                value={s.notes}
                placeholder="Park a thought for later…"
                onChange={(e) => set({ notes: e.target.value })}
              />
              <small>Saved on this device</small>
            </>
          )}
          {panel === "Scenes" && (
            <>
              <div className="cards">
                {scenes.map((x, i) => (
                  <article key={x}>
                    <button
                      onClick={() => {
                        set({ scene: i });
                        if (custom) URL.revokeObjectURL(custom);
                        wall("");
                        close();
                      }}
                    >
                      <img src={sceneUrl(i)} />
                      {x}
                      {!custom && s.scene === i && <Check />}
                    </button>
                  </article>
                ))}
                <label className="upload">
                  <Upload />
                  My wallpaper
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files[0]) {
                        if (custom) URL.revokeObjectURL(custom);
                        wall(URL.createObjectURL(e.target.files[0]));
                        close();
                      }
                    }}
                  />
                </label>
              </div>
              <small>Personal wallpapers last until you reload.</small>
            </>
          )}
          {panel === "Soundscape" && (
            <>
              <div className="line music">
                {transport}
                {icon(
                  Repeat,
                  "Repeat track",
                  () => set({ repeat: !s.repeat }),
                  s.repeat ? "selected" : "",
                )}
              </div>
              {songs.map((x, i) => (
                <button
                  key={i}
                  className={
                    "row " + (!local && s.track === i ? "selected" : "")
                  }
                  onClick={() => select(i)}
                >
                  <img width="50" src={sceneUrl([1, 4, 3][i])} />
                  {x}
                </button>
              ))}
              <label className="upload">
                <Music2 />
                {local?.name || "Play a local file"}
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => {
                    const f = e.target.files[0];
                    if (f)
                      select(s.track, {
                        name: f.name,
                        url: URL.createObjectURL(f),
                      });
                  }}
                />
              </label>
              <h3>Mix your sounds</h3>
              {[Volume2, CloudRain, Waves, Wind].map((I, i) => {
                const name = ["Music", "Rain", "Waves", "Wind"][i];
                return (
                  <label key={i} className="line row">
                    <I />
                    {name}
                    {slider(name, s.vol[i], (v) => {
                      set({ vol: s.vol.map((x, j) => (i === j ? v : x)) });
                      if (i) mixing(true);
                    })}
                  </label>
                );
              })}
              {s.vol.slice(1).some(Boolean) && (
                <button className="row" onClick={() => mixing(!mix)}>
                  {mix ? "Mute" : "Enable"} nature sounds
                </button>
              )}
            </>
          )}
          {panel === "Settings" && (
            <>
              <button className="row" onClick={() => open("Timer options")}>
                <Timer />
                Timer options
                <ArrowRight />
              </button>
              <button className="row" onClick={() => open("Companion")}>
                <Cat />
                Companion
                <ArrowRight />
              </button>
              <label className="line row">
                Dim scene{slider("Dim scene", s.dim, (v) => set({ dim: v }))}
              </label>
              {[
                ["stars", "Scene motion"],
                ["bell", "End chime"],
              ].map(([k, x]) => (
                <label key={k} className="line row">
                  {x}
                  <input
                    type="checkbox"
                    checked={s[k]}
                    onChange={() => set({ [k]: !s[k] })}
                  />
                </label>
              ))}
              <small>
                Your tasks, preferences and history stay in this browser.
              </small>
            </>
          )}
          {panel === "Timer options" && (
            <>
              <h3>Quick start</h3>
              <div className="chips">
                {[5, 25, 50, 90, 0].map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      if (m) set({ durations: [m, ...s.durations.slice(1)] });
                      reset(m ? 0 : 3);
                      close();
                    }}
                  >
                    {m ? m + " min" : "Stopwatch"}
                  </button>
                ))}
              </div>
              <h3>Session lengths in minutes</h3>
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  set({
                    durations: [
                      ...Array.from(new FormData(e.target).values(), Number),
                      0,
                    ],
                  });
                  reset(watch ? 0 : s.mode);
                  close();
                }}
              >
                {modes.slice(0, 3).map((x, i) => (
                  <label key={i} className="line row">
                    {x}
                    <input
                      type="number"
                      min="1"
                      max="180"
                      required
                      name={i}
                      defaultValue={s.durations[i]}
                    />
                  </label>
                ))}
                <button className="primary">Save & reset timer</button>
              </form>
            </>
          )}
          {panel === "Journey" && (
            <>
              <div className="line summary">
                <div>
                  <h2>{stats[6].mins} min</h2>Focused today
                </div>
                <div>
                  <h2>{today.filter((x) => x.mins).length}</h2>Sessions today
                </div>
              </div>
              <h3>Past seven days</h3>
              <div className="chart">
                {stats.map((x) => (
                  <div key={x.label}>
                    {x.mins}
                    <div
                      style={{
                        height:
                          5 +
                          (85 * x.mins) /
                            Math.max(...stats.map((y) => y.mins), 1),
                      }}
                    />
                    {x.label}
                  </div>
                ))}
              </div>
              <h3>Recent activity</h3>
              {!s.log.length && (
                <p>
                  Finish a session or make your first drink to begin your
                  journal.
                </p>
              )}
              {s.log
                .slice(-30)
                .reverse()
                .map((x, i) => (
                  <div key={i} className="line row">
                    <span>{x.task || drinks[x.drink][0]}</span>
                    <small>
                      {x.mins ? x.mins + " min · " : ""}
                      {new Date(x.date).toLocaleDateString()}
                    </small>
                  </div>
                ))}
            </>
          )}
          {panel === "Companion" && (
            <>
              <div className="buddy">
                <img src={asset("/cat.svg")} />
                <h2>{s.buddy}</h2>
                <p>
                  {running
                    ? s.mode === 0 || watch
                      ? "I’ll keep watch while you work" +
                        (task ? " on " + task.name : "") +
                        "."
                      : "Stretch your shoulders with me."
                    : today.some((x) => x.mins)
                      ? "We’ve spent " +
                        stats[6].mins +
                        " minutes focusing together today. Ready for another round?"
                      : "Let’s start small. Five minutes together?"}
                </p>
              </div>
              {!running && !s.elapsed && (
                <button
                  className="row"
                  onClick={() => {
                    unlock();
                    set({
                      mode: 0,
                      durations: [5, ...s.durations.slice(1)],
                      start: Date.now(),
                    });
                    close();
                  }}
                >
                  <Play />
                  Study for five minutes
                </button>
              )}
              <button className="row" onClick={() => open("Café")}>
                <Coffee />
                Make a drink together
              </button>
              <h3>Companion name</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  set({ buddy: e.target.buddy.value.trim() || "Miso" });
                  close();
                }}
              >
                <input name="buddy" defaultValue={s.buddy} maxLength="20" />
                <button>Save</button>
              </form>
            </>
          )}
        </div>
      </dialog>
      {toast && (
        <div className="toast glass" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
