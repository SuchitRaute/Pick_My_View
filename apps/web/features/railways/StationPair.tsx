"use client";
import { useState } from "react";
import { stations } from "../../../../packages/railways/titles";
export function StationPair({ from, to }: { from: string; to: string }) {
  const [pair, set] = useState([from, to]);
  return (
    <>
      {["From station", "To station"].map((label, i) => (
        <label key={label}>
          {label}
          <input
            list="rail-stations"
            required
            name={i ? "to" : "from"}
            value={pair[i]}
            onChange={(e) =>
              set(i ? [pair[0], e.target.value] : [e.target.value, pair[1]])
            }
          />
        </label>
      ))}
      <datalist id="rail-stations">
        {Object.entries(stations).map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </datalist>
      <button type="button" onClick={() => set([pair[1], pair[0]])}>
        Swap stations
      </button>
    </>
  );
}
