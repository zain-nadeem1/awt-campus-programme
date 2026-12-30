export type CampusEvent = {
  _id: string;
  eventName: string;
  venue: string;
  description: string;
  startsAt: string;
  availableSeats: number;
  totalSeats: number;
  imageKey?: string;
};
export type Reservation = {
  _id: string;
  event: CampusEvent | null;
  student?: { name: string };
  quantity: number;
  status: string;
};
export type Catalogue = {
  data: CampusEvent[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};
export function eventDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Karachi",
  }).format(new Date(date));
}
