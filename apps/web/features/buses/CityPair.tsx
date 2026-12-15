"use client";
import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { cities } from "../../../../packages/buses/titles";
export function CityPair({ from, to }: { from: string; to: string }) {
  const [pair, set] = useState([from, to]);
  return (
    <>
      <label>
        From city
        <input
          list="bus-cities"
          name="from"
          required
          value={pair[0]}
          onChange={(e) => set([e.target.value, pair[1]])}
        />
      </label>
      <button
        type="button"
        aria-label="Swap cities"
        onClick={() => set([pair[1], pair[0]])}
      >
        <ArrowLeftRight size={18} />
      </button>
      <label>
        To city
        <input
          list="bus-cities"
          name="to"
          required
          value={pair[1]}
          onChange={(e) => set([pair[0], e.target.value])}
        />
      </label>
      <datalist id="bus-cities">
        {cities.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </datalist>
    </>
  );
}
