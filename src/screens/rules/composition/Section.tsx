import React from 'react';

export const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => {
  return (
    <section className="mt-5.5">
      <h2 className="mb-2 font-heading text-2xl leading-tight font-bold">{title}</h2>

      {children}
    </section>
  );
};

export const Bullets: React.FC<{ items: readonly string[] }> = ({ items }) => {
  return (
    <ul>
      {items.map((item) => {
        return (
          <li
            key={item}
            className="relative py-1.25 pl-4.5 before:absolute before:top-[calc(5px+0.55em)] before:left-1 before:size-1.5 before:rounded-full before:bg-primary"
          >
            {item}
          </li>
        );
      })}
    </ul>
  );
};
