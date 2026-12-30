"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { series } from "./Art";
export function ProgrammePreview() {
  const [active, setActive] = useState(0),
    item = series[active];
  return (
    <div className="preview">
      <div className="preview-photo">
        <img
          key={item.key}
          src={"/programme/" + item.key + ".webp"}
          alt={item.alt}
          width="768"
          height="512"
        />
        <Link href={"/resources?q=" + item.query}>
          {item.label}
          <ArrowUpRight size={21} aria-hidden />
        </Link>
      </div>
      <div
        className="preview-switch"
        role="group"
        aria-label="Preview an event series"
      >
        {series.map((s, i) => (
          <button
            key={s.key}
            title={s.label}
            aria-label={s.label}
            aria-pressed={i === active}
            onClick={() => setActive(i)}
          >
            <s.icon size={19} aria-hidden />
            <span>{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
