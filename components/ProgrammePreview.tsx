"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { series } from "./Art";
export function ProgrammePreview() {
  const [active, setActive] = useState(0),
    item = series[active];
  return (
    <div className="preview luxury-preview">
      <div className="preview-photo">
        <img
          key={item.key}
          src={
            "/programme/" +
            (item.key === "campus"
              ? "hero-campus"
              : item.key === "workshop"
                ? "workshop-lux"
                : item.key === "studio"
                  ? "studio-lux"
                  : item.key) +
            ".webp"
          }
          alt={item.alt}
          width="768"
          height="512"
        />
        <span className="preview-index">
          FEATURED SERIES · 0{active + 1} / 0{series.length}
        </span>
        <Link href={"/resources?q=" + item.query}>
          {item.label}
          <ArrowUpRight size={20} />
        </Link>
      </div>
      <div className="carousel-controls">
        <div
          className="preview-switch"
          role="group"
          aria-label="Preview an event series"
        >
          {series.map((s, i) => (
            <button
              key={s.key}
              aria-label={s.label}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              <s.icon size={18} />
              <span>{s.label}</span>
            </button>
          ))}
        </div>
        <div className="carousel-arrows">
          <button
            className="outline"
            aria-label="Previous series"
            onClick={() =>
              setActive((active + series.length - 1) % series.length)
            }
          >
            <ChevronLeft size={16} />
          </button>
          <button
            className="outline"
            aria-label="Next series"
            onClick={() => setActive((active + 1) % series.length)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
