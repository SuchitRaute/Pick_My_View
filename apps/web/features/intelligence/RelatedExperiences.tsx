"use client";

import { useDemo } from "../platform/session";
import { experience, type Experience } from "../platform/catalogue";

export function RelatedExperiences({
  items,
}: {
  items: readonly Experience[];
}) {
  const { saved } = useDemo();
  const favorites = saved.map(experience).filter((item) => item !== undefined);
  const suggestions = items
    .flatMap((item) => {
      if (saved.includes(item.id)) return [];
      const related = favorites.find(
        (favorite) => favorite?.domain === item.domain,
      );
      return related ? [{ item, related }] : [];
    })
    .slice(0, 3);
  if (!suggestions.length) return null;
  return (
    <section aria-label="Based on your favorites">
      <h2>Based on your favorites</h2>
      <ul>
        {suggestions.map(({ item, related }) => (
          <li key={item.id}>
            <a href={"/experiences/" + item.id}>{item.title}</a> · Shares a
            category with {related.title}.
          </li>
        ))}
      </ul>
      <a href="/favorites">Manage favorites</a>
    </section>
  );
}
