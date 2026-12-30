import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
const SOCKET = import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));
  const [email, setEmail] = useState("student@cui.edu.pk");
  const [password, setPassword] = useState("");
  const [events, setEvents] = useState([]);
  const [mine, setMine] = useState([]);
  const [allReservations, setAllReservations] = useState([]);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ eventName: "", venue: "", startsAt: "", totalSeats: 30, description: "" });

  const http = useMemo(() => axios.create({ baseURL: API, headers: token ? { Authorization: `Bearer ${token}` } : {} }), [token]);
  const staff = user && ["staff", "admin"].includes(user.role);

  async function loadEvents() {
    const { data } = await http.get("/events");
    setEvents(data.data || []);
  }
  async function loadReservations() {
    if (!user) return;
    if (user.role === "student") {
      const { data } = await http.get("/reservations/mine");
      setMine(data);
    } else {
      const { data } = await http.get("/reservations");
      setAllReservations(data);
    }
  }
  async function refresh() {
    try { await Promise.all([loadEvents(), loadReservations()]); }
    catch (e) { setNotice(e.response?.data?.message || "Could not load data"); }
  }
  useEffect(() => { if (token && user) refresh(); }, [token, user]);
  useEffect(() => {
    if (!token) return;
    const socket = io(SOCKET, { auth: { token } });
    socket.on("seats:changed", changed => {
      setEvents(prev => prev.map(e => String(e._id) === changed.eventId ? { ...e, ...changed } : e));
    });
    socket.on("reservation:updated", () => loadReservations().catch(() => {}));
    return () => socket.disconnect();
  }, [token, user]);

  async function login(e) {
    e.preventDefault();
    try {
      const { data } = await axios.post(`${API}/auth/login`, { email, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setToken(data.token); setUser(data.user); setNotice(`Signed in as ${data.user.role}`);
    } catch (e) { setNotice(e.response?.data?.message || "Login failed"); }
  }
  function logout() {
    localStorage.removeItem("token"); localStorage.removeItem("user");
    setToken(""); setUser(null); setEvents([]); setMine([]); setAllReservations([]);
  }
  async function reserve(id) {
    try {
      await http.post(`/events/${id}/reservations`, { quantity: 1 });
      setNotice("Reservation created (pending staff approval).");
      await refresh();
    } catch (e) { setNotice(e.response?.data?.message || "Reservation failed"); }
  }
  async function cancel(id) {
    try { await http.patch(`/reservations/${id}/cancel`); setNotice("Reservation cancelled."); await refresh(); }
    catch (e) { setNotice(e.response?.data?.message || "Cancellation failed"); }
  }
  async function setStatus(id, status) {
    try { await http.patch(`/reservations/${id}/status`, { status }); setNotice(`Reservation ${status}.`); await refresh(); }
    catch (e) { setNotice(e.response?.data?.message || "Status update failed"); }
  }
  async function createEvent(e) {
    e.preventDefault();
    try {
      await http.post("/events", { ...form, totalSeats: Number(form.totalSeats), startsAt: new Date(form.startsAt).toISOString() });
      setForm({ eventName: "", venue: "", startsAt: "", totalSeats: 30, description: "" });
      setNotice("Event published."); await refresh();
    } catch (e) { setNotice(e.response?.data?.message || "Could not create event"); }
  }
  async function editEvent(ev) {
    const eventName = window.prompt("Event name:", ev.eventName);
    if (eventName === null) return;
    const venue = window.prompt("Venue:", ev.venue);
    if (venue === null) return;
    const totalSeatsText = window.prompt("Total seats:", String(ev.totalSeats));
    if (totalSeatsText === null) return;
    const totalSeats = Number(totalSeatsText);
    if (!Number.isInteger(totalSeats) || totalSeats < 1) {
      setNotice("Total seats must be a positive whole number."); return;
    }
    try {
      await http.put(`/events/${ev._id}`, { eventName, venue, totalSeats });
      setNotice("Event updated."); await refresh();
    } catch (e) { setNotice(e.response?.data?.message || "Could not update event"); }
  }
  async function deleteEvent(id) {
    try { await http.delete(`/events/${id}`); setNotice("Event deleted."); await refresh(); }
    catch (e) { setNotice(e.response?.data?.message || "Could not delete event"); }
  }

  if (!token || !user) return <main className="login">
    <section className="panel login-panel">
      <p className="eyebrow">COMSATS UNIVERSITY ISLAMABAD</p><h1>Campus Resource Booking</h1>
      <p className="muted">Sign in to browse events and manage reservations.</p>
      <form onSubmit={login}>
        <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        <button>Sign in</button>
      </form>
      {notice && <p className="notice">{notice}</p>}
      <small>Accounts are provisioned by an administrator.</small>
    </section>
  </main>;

  return <main className="shell">
    <header><div><p className="eyebrow">CUI CAMPUS SERVICES</p><h1>Event reservations</h1><p className="muted">Live seat availability · Signed in as {user.name} ({user.role})</p></div><button className="secondary" onClick={logout}>Sign out</button></header>
    {notice && <div className="notice">{notice}</div>}
    {staff && <section className="panel">
      <h2>Publish an event</h2>
      <form className="event-form" onSubmit={createEvent}>
        <label>Event name<input value={form.eventName} onChange={e => setForm({...form,eventName:e.target.value})} required /></label>
        <label>Venue<input value={form.venue} onChange={e => setForm({...form,venue:e.target.value})} required /></label>
        <label>Start date/time<input type="datetime-local" value={form.startsAt} onChange={e => setForm({...form,startsAt:e.target.value})} required /></label>
        <label>Total seats<input type="number" min="1" value={form.totalSeats} onChange={e => setForm({...form,totalSeats:e.target.value})} required /></label>
        <label className="wide">Description<input value={form.description} onChange={e => setForm({...form,description:e.target.value})} /></label>
        <button>Publish event</button>
      </form>
    </section>}
    <section><div className="section-head"><h2>Event catalogue</h2><button className="secondary" onClick={refresh}>Refresh</button></div>
      <div className="cards">{events.map(ev => <article className="panel event" key={ev._id}>
        <div className="event-top"><span className="pill">EVENT</span>{staff && <div className="actions"><button className="secondary small" onClick={() => editEvent(ev)}>Edit</button><button className="danger small" onClick={() => deleteEvent(ev._id)}>Delete</button></div>}</div>
        <h3>{ev.eventName}</h3><p>{ev.description}</p><p className="muted">{ev.venue} · {new Date(ev.startsAt).toLocaleString()}</p>
        <div className="seats"><strong>{ev.availableSeats ?? (ev.totalSeats - ev.reservedSeats)}</strong><span> seats available</span></div>
        {!staff && <button disabled={(ev.availableSeats ?? ev.totalSeats - ev.reservedSeats) < 1} onClick={() => reserve(ev._id)}>Reserve one seat</button>}
      </article>)}</div>
    </section>
    <section className="panel"><h2>{staff ? "All reservations" : "My reservations"}</h2>
      {(staff ? allReservations : mine).length === 0 ? <p className="muted">No reservations yet.</p> :
      <div className="table-wrap"><table><thead><tr><th>Event</th>{staff && <th>Student</th>}<th>Seats</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>{(staff ? allReservations : mine).map(r => <tr key={r._id}>
        <td>{r.event?.eventName || "Event"}</td>{staff && <td>{r.student?.name || "Student"}</td>}<td>{r.quantity}</td><td><span className={`status ${r.status}`}>{r.status}</span></td>
        <td>{staff ? <div className="actions">
          {r.status === "pending" && <button className="small" onClick={() => setStatus(r._id,"confirmed")}>Approve</button>}
          {r.status === "confirmed" && <button className="small" onClick={() => setStatus(r._id,"completed")}>Complete</button>}
          {["pending","confirmed"].includes(r.status) && <button className="danger small" onClick={() => setStatus(r._id,"cancelled")}>Cancel</button>}
        </div> : ["pending","confirmed"].includes(r.status) && <button className="danger small" onClick={() => cancel(r._id)}>Cancel</button>}</td>
      </tr>)}</tbody></table></div>}
    </section>
    <footer>Variant 1 · Event (A) / Reservation (B) · Live event: seats:changed</footer>
  </main>;
}
