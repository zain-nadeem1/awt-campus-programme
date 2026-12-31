import { Brush, Headphones, Laptop, MapPin } from "lucide-react";
export const series = [
  {
    key: "campus",
    label: "Campus life",
    icon: MapPin,
    query: "orientation",
    alt: "Students walking through a tree-lined campus courtyard",
  },
  {
    key: "workshop",
    label: "Workshops",
    icon: Laptop,
    query: "workshop",
    alt: "A student working on a laptop in a sunlit computer lab",
  },
  {
    key: "studio",
    label: "Open studio",
    icon: Brush,
    query: "studio",
    alt: "Hands pulling vermilion ink across a screen print",
  },
  {
    key: "listening",
    label: "Listening room",
    icon: Headphones,
    query: "listening",
    alt: "A vinyl record on a courtyard turntable",
  },
] as const;
export function Art({
  id,
  name = "",
  imageKey,
}: {
  id: string;
  name?: string;
  imageKey?: string;
}) {
  const subject = (name + " " + id).toLowerCase();
  const index = /print|studio|art class/.test(subject)
    ? 2
    : /workshop|tech|code|lab/.test(subject)
      ? 1
      : /listen|music|concert/.test(subject)
        ? 3
        : 0;
  const item = series.find((s) => s.key === imageKey) || series[index],
    Icon = item.icon;
  return (
    <div className="event-photo">
      <img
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
        alt=""
        loading="lazy"
        width="768"
        height="512"
      />
      <span>
        <Icon size={15} aria-hidden /> {item.label}
      </span>
    </div>
  );
}
