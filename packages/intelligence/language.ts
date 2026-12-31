import { defaults, type Domain, type Preferences, vocabulary } from "./model";

const aliases: [RegExp, string][] = [
  [/खिड़की|खिडकी|खिड़की|\bkhidki\b/g, " window "],
  [/गलियार[ेा]|\bgaliyara\b/g, " aisle "],
  [/परिवार|\bparivar\b/g, " family "],
  [/निचल[ाीे]|नीचे की|\bneeche\b/g, " lower "],
  [/ऊपर(?:ी| की)?/g, " upper "],
  [/आरामदायक|आराम|\baaraam\w*|\baram\w*/g, " comfort "],
  [/दृश्य|नज़ारा|नजारा|नज़ारा|दिखाई|नजारे|\bnazara\b/g, " view "],
  [/समुद्र|समंदर|\bsamundar\b/g, " ocean view "],
  [/बीच|केंद्र|सेंटर/g, " central "],
  [/छाँव|छांव|छाया|\bchhaon\b/g, " shade "],
  [/बालकनी/g, " balcony "],
  [/शांत/g, " quiet "],
  [/व्हीलचेयर|सुलभ|दिव्यांग/g, " wheelchair "],
  [/के पास|वाली|चाहिए|कृपया/g, " "],
  [/लोग(?:ों)?|यात्रियों|यात्री|\blog(?:on)?\b/g, " people "],
  [/साथ[ -]साथ|एक साथ|साथ|पास पास|\bsaath\b/g, " adjacent "],
  [/सीटों|सीटें|सीट|कुर्सी/g, " seats "],
  [/बर्थ|स्लीपर/g, " sleeper "],
  [/पर्दा|स्क्रीन/g, " screen "],
  [/मंच/g, " stage "],
  [/रुपये|रुपए|\brup(?:ay|aye|ees?)\b/g, " rupees "],
  [/बजट/g, " budget "],
  [/कुल|\bkul\b/g, " total "],
  [/प्रति|हर व्यक्ति|\bhar (?:seat|vyakti)\b/g, " each "],
  [/से कम|के अंदर|\bse kam\b|\bke andar\b/g, " below "],
  [/तक|\btak\b/g, " max "],
  [/ज़रूरी|जरूरी|अनिवार्य|सिर्फ़?|\b(?:sirf|zaroori|chahiye hi)\b/g, " required "],
  [/नहीं|मत |\bnahi[n]?\b/g, " no "],
  [/सस्ता|सस्ती|किफायती|\bsast[ai]\b/g, " cheap "],
  [/अच्छ[ीेा]|सबसे|बेहतर|सुझा\S*|बताओ|\bach+h?[ai]\b/g, " best "],
];
const numbers = [
  "one|ek|एक",
  "two|do|दो",
  "three|teen|तीन",
  "four|chaar|char|चार",
  "five|paanch|पांच|पाँच",
  "six|chhe|छह",
  "seven|saat|सात",
  "eight|aath|आठ",
  "nine|nau|नौ",
  "ten|das|दस",
];
export function normalize(text: string) {
  let s = text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 2406));
  for (const [exp, word] of aliases) s = s.replace(exp, word);
  numbers.forEach((words, i) => {
    s = s.replace(
      new RegExp("(^|\\s)(?:" + words + ")(?=\\s|$)", "gu"),
      " " + (i + 1),
    );
  });
  return s.replace(/\s+/g, " ").trim();
}
export function interpret(text: string, party = 1, domain?: Domain) {
  const warnings: string[] = [];
  const input = normalize(text.slice(0, 320));
  const excluded =
    /\b(?:no|without|avoid|except)\s+(shade|window|aisle|balcony|privacy|upper|lower)\b/gi;
  const positive = input.replace(excluded, "");
  const terms = Object.keys(vocabulary).filter((k) =>
    vocabulary[k].test(positive),
  );
  if (domain) {
    const cues: Partial<Record<Domain, RegExp>> = {
      Cricket: /\b(?:cricket|pitch)\b|क्रिकेट/,
      Movies: /\b(?:cinema|movie|screen)\b|फिल्म/,
      Entertainment: /\b(?:concert|stage)\b/,
      Railways: /\b(?:railway|train|coach)\b|ट्रेन/,
      Buses: /\bbus\b|बस /,
      Airlines: /\b(?:plane|flight|airline|aircraft)\b|हवाई/,
      Cruises: /\bcruise\b/,
      Yachts: /\byacht\b/,
    };
    if (
      Object.entries(cues).some(
        ([key, pattern]) => key !== domain && pattern.test(input),
      )
    )
      warnings.push("Open the requested journey to compare its seats.");
    if (!["Cruises", "Yachts"].includes(domain) && terms.includes("Family"))
      terms.splice(terms.indexOf("Family"), 1);
  }
  if (terms.includes("Premium economy"))
    terms.splice(terms.indexOf("Economy"), 1);
  if (
    /\b(upper|lower)\b/.test(input) &&
    !terms.includes("Sleeper") &&
    domain === "Railways"
  )
    terms.push("Sleeper");
  if (
    /(?:window|aisle)\s+(?:only|required)|\bonly\s+(?:window|aisle)/.test(
      input,
    ) &&
    terms.includes("Aisle") &&
    terms.includes("Window")
  )
    warnings.push("Choose which position is required.");
  const monetary =
    /(?:under|below|less than|budget(?: of)?|up to|max(?:imum)?|within|₹|rs\.?|inr)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b)?|(\d[\d,]*(?:\.\d+)?)\s*(k\b)?\s*(?:rupees|inr|rs\b|below|max\b)/g;
  const money = Array.from(input.matchAll(monetary));
  const amounts = money.map(
    (m) =>
      Number((m[1] ?? m[3]).replaceAll(",", "")) * (m[2] || m[4] ? 1000 : 1),
  );
  const sizes = Array.from(
    input.matchAll(
      /(?:family|group|party) of (\d+)|(\d+)\s+(?:(?:adjacent|airline|cinema|together|window|aisle|lower|upper|sleeper|covered|shaded|accessible|comfortable|premium|movie|bus|train|flight|economy|business|cricket)\s+)*(?:seats?\b|people|guests?|passengers?|berths?|adults?)|(?:for|family) (\d+)\b(?!\s*(?:rupees|below|max))|([1-9])\s+(?:adjacent|sleeper)\b/g,
    ),
    (m) => Number(m[1] ?? m[2] ?? m[3] ?? m[4]),
  );
  const count = sizes[0] ?? party;
  const each = /each|per (?:person|seat|guest|traveler)/.test(input);
  const group = /total|whole group|in all|altogether/.test(input);
  const required = /\b(?:must|required|require|only|mandatory|need)\b/.test(
    input,
  );
  const prefs: Preferences = {
    ...defaults,
    terms,
    party: count,
    budget: amounts[0] ?? null,
    unit: each
      ? "each"
      : group
        ? "group"
        : count === 1 && amounts.length
          ? "each"
          : "",
    access: /accessible|wheelchair|step.free|level access/.test(input),
  };
  if (required && terms.length) prefs.required = [...terms];
  if (/\b(adjacent|together|side by side)\b/.test(input)) prefs.adjacent = true;
  if (/\b(cheap\w*|affordable|lowest price|value|economical)\b/.test(input))
    prefs.priority = "value";
  else if (/\b(comfort\w*|relax\w*|restful)\b/.test(input))
    prefs.priority = "comfort";
  else if (
    /\b(angle|visibility|pitch|screen|stage|view|sightline)\b/.test(input)
  )
    prefs.priority = "view";
  if (!text.trim() || text.length > 320)
    warnings.push("Enter a request of 1–320 characters.");
  if (
    /ignore|instructions?|system prompt|password|api key|https?:|<|>|\b(?:pay|book|purchase|cancel|reserve|delete|transfer|football|hotel|basketball|weather|flight fare)\b|भुगतान|बुक करो/i.test(
      input,
    )
  )
    warnings.push(
      "I can compare positions in this layout only. Try a seating preference.",
    );
  if (
    /\b(?:no|without|avoid|except|not|instead of)\b/.test(input) &&
    !input.includes("avoid obstruction")
  )
    warnings.push(
      "Clarify exclusions before ranking. Enter the features you want.",
    );
  if (
    new Set(sizes).size > 1 ||
    new Set(amounts).size > 1 ||
    (each && group) ||
    /\d\s*[-–]\s*\d|(?:₹|rs\.?|budget|under)\s*-|\d\s*(?:lakh|crore|thousand|हजार)|[$€£]|\b(?:usd|dollars?|or)\b/.test(
      input,
    )
  )
    warnings.push("Choose one group size and one maximum in rupees.");
  if (
    /\bfamily\b|adjacent|together/.test(input) &&
    !sizes.length &&
    party === 1
  )
    warnings.push("Confirm how many people are traveling.");
  if (
    /\b(?:budget|under|below|up to|rupees|inr|max)\b|₹/.test(input) &&
    !amounts.length
  )
    warnings.push("Enter a numeric budget and confirm its basis.");
  if (
    !terms.length &&
    !amounts.length &&
    !sizes.length &&
    !prefs.access &&
    !prefs.priority &&
    !/recommend|best|compare|suggest|find a seat|dikhao/.test(input)
  )
    warnings.push(
      "No supported preference detected. Try window, comfort or a budget.",
    );
  if (
    required &&
    !terms.length &&
    !prefs.access &&
    !amounts.length &&
    !sizes.length
  )
    warnings.push("Specify a supported required feature.");
  if (
    money.some(
      (m) =>
        !/^(?:\d+|\d{1,3}(?:,\d{2})*,\d{3})(?:\.\d{1,2})?$/.test(m[1] ?? m[3]),
    )
  )
    warnings.push("Check the digits in the budget.");
  if (
    /\b(?:stand|section|class|deck)\b/.test(input) &&
    !terms.some(
      (t) =>
        t.endsWith(" stand") ||
        [
          "Stalls",
          "First",
          "Business",
          "Economy",
          "Premium economy",
          "CC",
          "1A",
          "2A",
          "3A",
          "SL",
          "EC",
          "2S",
          "EV",
          "3E",
          "Balcony",
          "Promenade",
          "Sun deck",
        ].includes(t),
    )
  )
    warnings.push("Choose a listed section or class in the current layout.");
  return { prefs, warnings };
}
