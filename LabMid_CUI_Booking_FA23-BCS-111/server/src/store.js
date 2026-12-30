import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";

export const users = [];
export const events = [];
export const reservations = [];
export const id = () => randomUUID();
export const publicUser = (u) =>
  u
    ? { _id: u._id, id: u._id, name: u.name, email: u.email, role: u.role }
    : null;
export const eventView = (e) =>
  e ? { ...e, availableSeats: e.totalSeats - e.reservedSeats } : null;
export const reservationView = (r) => {
  const e = events.find((x) => x._id === r.event),
    u = users.find((x) => x._id === r.student);
  return { ...r, event: eventView(e), student: publicUser(u) };
};
export async function initializeStore() {
  if (users.length) return;
  const accounts = [
    ["Programme Student", "student1@cui.edu.pk", "pass1234", "student"],
    ["Programme Staff", "staff1@cui.edu.pk", "pass1234", "staff"],
    ["System Administrator", "admin@cui.edu.pk", "ChangeMe123!", "admin"],
    ["Demo Staff", "staff@cui.edu.pk", "Staff123!", "staff"],
    ["Demo Student", "student@cui.edu.pk", "Student123!", "student"],
  ];
  for (const [name, email, password, role] of accounts)
    users.push({
      _id: id(),
      name,
      email,
      username: email.split("@")[0],
      passwordHash: await bcrypt.hash(password, 10),
      role,
      createdAt: new Date().toISOString(),
    });
  const staff = users.find((x) => x.role === "staff");
  const samples = [
    [
      "Campus Print Studio",
      "Make a two-colour poster with the campus design society.",
      "Design Studio",
      new Date(Date.now() + 3 * 86400000).toISOString(),
      24,
    ],
    [
      "Courtyard Listening Session",
      "An open-air listening and discussion session.",
      "Arts Courtyard",
      new Date(Date.now() + 4 * 86400000).toISOString(),
      60,
    ],
    [
      "Welcome to CUI",
      "Orientation and campus introduction",
      "Main Auditorium",
      new Date(Date.now() + 86400000).toISOString(),
      120,
      "Introductory campus event",
    ],
    [
      "Web Technologies Workshop",
      "Hands-on workshop for web development",
      "Computer Lab 2",
      new Date(Date.now() + 2 * 86400000).toISOString(),
      35,
      "Practical workshop and demonstrations",
    ],
  ];
  for (const [eventName, description, venue, startsAt, totalSeats] of samples)
    events.push({
      _id: eventName.toLowerCase().replaceAll(" ", "-"),
      eventName,
      description,
      venue,
      startsAt,
      totalSeats,
      reservedSeats: 0,
      createdBy: staff._id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
}
