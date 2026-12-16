"use client";
import { useState } from "react";
import { airports } from "../../../../packages/airlines/model";
export function AirportPair({ from, to }: { from: string; to: string }) {
  const [origin, setOrigin] = useState(from),
    [destination, setDestination] = useState(to);
  return (
    <>
      <label>
        From
        <input
          list="airport-options"
          name="from"
          required
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
        />
      </label>
      <button
        type="button"
        className="swap"
        aria-label="Swap origin and destination"
        onClick={() => {
          setOrigin(destination);
          setDestination(origin);
        }}
      >
        ⇄
      </button>
      <label>
        To
        <input
          list="airport-options"
          name="to"
          required
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
        />
      </label>
      <datalist id="airport-options">
        {airports.map((a) => (
          <option key={a.code} value={a.code}>
            {a.city} · {a.name}
          </option>
        ))}
      </datalist>
    </>
  );
}
