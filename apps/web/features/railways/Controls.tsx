"use client";
export function Controls({ children }: { children: React.ReactNode }) {
  return (
    <form
      className="rail-form"
      onChange={(e) => {
        if (e.target instanceof HTMLSelectElement)
          e.currentTarget.requestSubmit();
      }}
    >
      {children}
      <button>Update preferences</button>
    </form>
  );
}
