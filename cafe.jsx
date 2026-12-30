import React, { useState, useEffect } from "react";
import {
  Heart,
  ArrowLeft,
  CloudSun,
  LocateFixed,
  Search,
  Shuffle,
  Check,
  Timer,
} from "lucide-react";
import { drinkImage } from "./assets";
export const drinks = [
  [
    "Honey cinnamon latte",
    5,
    "1 shot espresso|180 ml milk|1 tsp honey|¼ tsp cinnamon",
    "Brew the espresso and stir in the honey.|Warm the milk with cinnamon and whisk until foamy.|Pour over the coffee and dust with cinnamon.",
  ],
  [
    "Midnight cocoa",
    6,
    "220 ml milk|25 g dark chocolate|3 marshmallows",
    "Chop the chocolate finely.|Warm the milk over low heat and whisk in chocolate until smooth.|Pour into a mug and float marshmallows on top.",
  ],
  [
    "Masala chai",
    8,
    "1 black tea bag|120 ml milk|2 cardamom pods|1 slice ginger|1 tsp sugar",
    "Crush the cardamom and simmer with ginger in 120 ml water for 3 minutes.|Add tea and steep for 2 minutes.|Add milk and sugar, bring to a gentle simmer, then strain.",
  ],
  [
    "Iced matcha",
    4,
    "1 tsp matcha|160 ml milk|1 tsp honey|Ice cubes",
    "Sift matcha into a bowl. Whisk with 50 ml hot water until frothy.|Stir in honey.|Fill a glass with ice and milk, then pour the matcha on top.",
  ],
  [
    "Mint lemonade",
    3,
    "1 lemon|6 mint leaves|2 tsp sugar|Ice cubes",
    "Dissolve sugar in a splash of warm water.|Squeeze in the lemon and lightly crush the mint leaves.|Add ice and 200 ml cold water. Stir well.",
  ],
  [
    "Iced coffee",
    3,
    "2 shots espresso|60 ml milk|Ice cubes",
    "Brew the espresso and let it cool a little.|Fill a glass with ice. Pour in coffee and finish with milk.",
  ],
  [
    "Chamomile honey tea",
    6,
    "1 chamomile tea bag|1 tsp honey",
    "Pour 240 ml boiling water over the tea bag.|Cover and steep for 5 minutes.|Remove the bag and stir in honey.",
  ],
  [
    "Strawberry milk",
    5,
    "5 strawberries|180 ml milk|1 tsp sugar",
    "Wash, hull and dice the berries.|Mash with sugar until syrupy.|Spoon into a glass, add cold milk and stir.",
  ],
  [
    "Golden milk",
    5,
    "220 ml milk|¼ tsp turmeric|¼ tsp cinnamon|1 tsp honey",
    "Whisk turmeric and cinnamon into milk.|Warm gently for 3 minutes, stirring often.|Take off the heat and swirl in honey.",
  ],
];
const pantryItems = [
  "Espresso",
  "Milk",
  "Honey",
  "Cinnamon",
  "Dark chocolate",
  "Marshmallows",
  "Black tea",
  "Cardamom",
  "Ginger",
  "Sugar",
  "Matcha",
  "Ice cubes",
  "Lemon",
  "Mint",
  "Chamomile",
  "Strawberries",
  "Turmeric",
];
const needs = drinks.map((d) =>
  pantryItems.filter((x) => d[2].toLowerCase().includes(x.toLowerCase())),
);
const labels = ["Rainy", "Cold", "Mild", "Hot"];
const toggle = (arr, x) =>
  arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x];
async function json(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw Error();
  return response.json();
}
export default function Cafe({ s, set, now, notify, close, current }) {
  const [id, choose] = useState(current ? (s.brew?.id ?? s.cup) : null),
    [filter, show] = useState("Menu"),
    [weather, edit] = useState(false),
    [status, msg] = useState(""),
    [cities, list] = useState([]);
  useEffect(() => {
    document.querySelector("dialog").scrollTop = 0;
  }, [id]);
  const hour = new Date(now).getHours(),
    night = hour >= 18 || hour < 6;
  const w = s.weather,
    condition = w?.condition;
  const pick =
    {
      Rainy: night ? 1 : 2,
      Cold: night ? 8 : 0,
      Hot: night ? 4 : 3,
      Mild: night ? 6 : 5,
    }[condition] ?? (night ? 6 : hour < 12 ? 0 : 4);
  const missing = (i) => needs[i].filter((x) => !s.pantry.includes(x));
  const order = [
    pick,
    ...drinks.map((_, i) => i).filter((i) => i !== pick),
  ].filter(
    (i) =>
      filter === "Menu" ||
      filter === "Pantry" ||
      (filter === "Saved"
        ? s.saved.includes(i)
        : filter === "Caffeine-free"
          ? i >= 4 && i !== 5
          : [3, 4, 5, 7].includes(i)),
  );
  if (filter === "Pantry")
    order.sort((a, b) => missing(a).length - missing(b).length);
  async function forecast({ latitude, longitude, name }) {
    msg("Checking the weather…");
    try {
      const { current: c } = await json(
        "https://api.open-meteo.com/v1/forecast?latitude=" +
          latitude.toFixed(2) +
          "&longitude=" +
          longitude.toFixed(2) +
          "&current=temperature_2m,weather_code",
      );
      const t = c.temperature_2m;
      set({
        weather: {
          name,
          latitude,
          longitude,
          time: Date.now(),
          temp: Math.round(t),
          condition:
            (c.weather_code >= 51 && c.weather_code < 70) ||
            c.weather_code >= 80
              ? "Rainy"
              : t < 14
                ? "Cold"
                : t >= 25
                  ? "Hot"
                  : "Mild",
        },
      });
      msg("");
      edit(false);
      list([]);
    } catch {
      msg("Weather unavailable. Choose a condition below.");
      edit(true);
    }
  }
  useEffect(() => {
    if (w?.time && Date.now() - w.time > 1800000) forecast(w);
  }, []);
  async function search(e) {
    e.preventDefault();
    msg("Searching…");
    list([]);
    try {
      const { results = [] } = await json(
        "https://geocoding-api.open-meteo.com/v1/search?count=4&name=" +
          encodeURIComponent(e.target.city.value.trim()),
      );
      list(results);
      msg(results.length ? "" : "No cities found. Try a nearby town.");
    } catch {
      msg("City search unavailable. Pick the weather below.");
    }
  }
  const favorite = (i) => (
    <button
      className="icon"
      aria-label={s.saved.includes(i) ? "Unsave drink" : "Save drink"}
      onClick={() => set({ saved: toggle(s.saved, i) })}
    >
      <Heart fill={s.saved.includes(i) ? "#e47d78" : "none"} />
    </button>
  );
  if (id !== null) {
    const [name, min, ingredients, steps] = drinks[id];
    return (
      <>
        <div className="line">
          <button onClick={() => choose(null)}>
            <ArrowLeft />
            Menu
          </button>
          {s.cup === id && (
            <button
              onClick={() => {
                set({ cup: null });
                close();
              }}
            >
              Clear cup
            </button>
          )}
          {favorite(id)}
        </div>
        <img className="hero" src={drinkImage(id)} />
        <h2>{name}</h2>
        <small>
          1 serving · {min} minutes ·{" "}
          {id < 4 || id === 5 ? "Contains caffeine" : "Caffeine-free"}
        </small>
        <h3>Ingredients</h3>
        {ingredients.split("|").map((x) => (
          <p key={x}>{x}</p>
        ))}
        <h3>Preparation</h3>
        <ol>
          {steps.split("|").map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
        <div className="line">
          <button
            onClick={() =>
              set({
                brew: s.brew ? null : { end: Date.now() + min * 60000, id },
              })
            }
          >
            <Timer />
            {s.brew
              ? "Cancel " +
                Math.max(0, Math.ceil((s.brew.end - now) / 1000)) +
                "s"
              : "Time it"}
          </button>
          <button
            className="primary"
            onClick={() => {
              set({
                cup: id,
                cupDate: Date.now(),
                brew: null,
                log: [...s.log, { date: Date.now(), drink: id }],
              });
              close();
              notify("Enjoy your " + name.toLowerCase() + "!");
            }}
          >
            <Check />I made it
          </button>
        </div>
      </>
    );
  }
  return (
    <>
      <div className="line">
        <button onClick={() => edit(!weather)}>
          <CloudSun />
          {w?.name
            ? w.name + " · " + w.temp + "°C"
            : condition || "Set local weather"}
        </button>
        <button
          aria-label="Surprise me"
          className="icon"
          onClick={() =>
            choose(order[Math.floor(Math.random() * order.length)] ?? pick)
          }
        >
          <Shuffle />
        </button>
      </div>
      {weather && (
        <section>
          <form onSubmit={search}>
            <input
              name="city"
              required
              placeholder="Search for a city"
              aria-label="City"
            />
            <button aria-label="Search">
              <Search />
            </button>
          </form>
          {cities.map((c) => (
            <button className="row" key={c.id} onClick={() => forecast(c)}>
              {[c.name, c.admin1, c.country].filter(Boolean).join(", ")}
            </button>
          ))}
          <button
            className="row"
            onClick={() => {
              msg("Locating…");
              navigator.geolocation?.getCurrentPosition(
                (p) =>
                  forecast({
                    name: "Nearby",
                    latitude: p.coords.latitude,
                    longitude: p.coords.longitude,
                  }),
                () => msg("Location unavailable. Search or choose below."),
                { timeout: 9000 },
              );
            }}
          >
            <LocateFixed />
            Use my location
          </button>
          <small>
            Weather by{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>
            . Your city or approximate coordinates are sent for forecasts and
            saved on this device. Pick manually to clear location.
          </small>
          <div className="chips">
            {labels.map((x) => (
              <button
                key={x}
                onClick={() => {
                  set({ weather: { condition: x } });
                  edit(false);
                  msg("");
                }}
              >
                {x}
              </button>
            ))}
          </div>
        </section>
      )}
      {status && <p>{status}</p>}
      <div className="chips">
        {["Menu", "Iced", "Caffeine-free", "Saved", "Pantry"].map((x) => (
          <button
            key={x}
            className={x === filter ? "selected" : ""}
            onClick={() => show(x)}
          >
            {x}
          </button>
        ))}
      </div>
      {filter === "Pantry" && (
        <>
          <h3>What's in your kitchen?</h3>
          <div className="chips">
            {pantryItems.map((x) => (
              <button
                key={x}
                className={s.pantry.includes(x) ? "selected" : ""}
                onClick={() => set({ pantry: toggle(s.pantry, x) })}
              >
                {x}
              </button>
            ))}
          </div>
          <p>{order.filter((i) => !missing(i).length).length} ready to make</p>
        </>
      )}
      {filter === "Menu" && (
        <h3>
          {condition
            ? condition + " weather pick"
            : night
              ? "A quiet evening pick"
              : hour < 12
                ? "A morning pick"
                : "An afternoon pick"}
        </h3>
      )}
      <div className="cards">
        {order.map((i) => (
          <article
            className={i === pick && filter === "Menu" ? "wide" : ""}
            key={i}
          >
            <button onClick={() => choose(i)}>
              <img src={drinkImage(i)} />
              {drinks[i][0]}
              <small>
                {filter === "Pantry"
                  ? missing(i).length
                    ? "Need " + missing(i).join(", ")
                    : "Ready to make"
                  : drinks[i][1] + " min"}
              </small>
            </button>
            {favorite(i)}
          </article>
        ))}
      </div>
      {!order.length && <p>Tap a heart to save a recipe here.</p>}
      {w?.name && (
        <small>
          Weather by <a href="https://open-meteo.com/">Open-Meteo</a> ·{" "}
          {condition}
        </small>
      )}
    </>
  );
}
