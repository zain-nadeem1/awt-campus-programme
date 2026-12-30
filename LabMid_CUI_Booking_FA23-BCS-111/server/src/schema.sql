CREATE TABLE IF NOT EXISTS campus_setup (version integer PRIMARY KEY);
CREATE TABLE IF NOT EXISTS campus_events (
  _id text PRIMARY KEY,
  "eventName" text NOT NULL CHECK (length(trim("eventName"))>0),
  venue text NOT NULL CHECK (length(trim(venue))>0),
  description text NOT NULL DEFAULT '',
  "startsAt" timestamptz NOT NULL,
  "totalSeats" integer NOT NULL CHECK ("totalSeats">0),
  "reservedSeats" integer NOT NULL DEFAULT 0 CHECK ("reservedSeats" BETWEEN 0 AND "totalSeats"),
  "availableSeats" integer GENERATED ALWAYS AS ("totalSeats"-"reservedSeats") STORED,
  "createdBy" text NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  archived boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS campus_reservations (
  _id text PRIMARY KEY,
  event text REFERENCES campus_events(_id),
  student text NOT NULL CHECK (student='student1'),
  quantity integer NOT NULL CHECK (quantity>0),
  status text NOT NULL CHECK (status IN ('pending','confirmed','completed','cancelled')),
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS campus_reservations_event ON campus_reservations(event);

ALTER TABLE campus_events ADD COLUMN IF NOT EXISTS "imageKey" text NOT NULL DEFAULT 'auto' CHECK ("imageKey" IN ('auto','campus','workshop','studio','listening'));
