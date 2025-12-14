import React, { useEffect, useState, useRef } from "react";

const API = "http://localhost:3000/exercise";

export default function ExerciseApp() {
  const alarmRef = useRef(null);
  const intervals = useRef({});

  const [exercises, setExercises] = useState([]);
  const [timers, setTimers] = useState({});
  const [form, setForm] = useState({
    username: "",
    description: "",
    duration: "",
    date: "",
  });
  const [editId, setEditId] = useState(null);

  // ===== FETCH DATA =====
  const fetchExercises = async () => {
    const res = await fetch(API);
    const data = await res.json();
    setExercises(data);

    const initTimers = {};
    data.forEach(ex => {
      initTimers[ex._id] = ex.duration * 60;
    });
    setTimers(initTimers);
  };

  useEffect(() => {
    fetchExercises();

    // INIT ALARM
    alarmRef.current = new Audio("/alarm.mp3");
    alarmRef.current.preload = "auto";
  }, []);

  // ===== FORM =====
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const url = editId ? `${API}/update/${editId}` : `${API}/add`;
    const method = editId ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setForm({ username: "", description: "", duration: "", date: "" });
    setEditId(null);
    fetchExercises();
  };

  const handleDelete = async (id) => {
    await fetch(`${API}/delete/${id}`, { method: "DELETE" });
    fetchExercises();
  };

  const handleEdit = (ex) => {
    setForm({
      username: ex.username,
      description: ex.description,
      duration: ex.duration,
      date: ex.date.substring(0, 10),
    });
    setEditId(ex._id);
  };

  // ===== ALARM =====
  const ringAlarm = () => {
    if (!alarmRef.current) return;
    alarmRef.current.currentTime = 0;
    alarmRef.current.play().catch(() => {});
  };

  // ===== TIMER CONTROLS =====
  const playTimer = (id) => {
    if (intervals.current[id]) return;

    intervals.current[id] = setInterval(() => {
      setTimers(prev => {
        if (prev[id] <= 1) {
          clearInterval(intervals.current[id]);
          delete intervals.current[id];
          ringAlarm();
          return { ...prev, [id]: 0 };
        }
        return { ...prev, [id]: prev[id] - 1 };
      });
    }, 1000);
  };

  const pauseTimer = (id) => {
    clearInterval(intervals.current[id]);
    delete intervals.current[id];
  };

  const resetTimer = (id, duration) => {
    pauseTimer(id);
    setTimers(prev => ({ ...prev, [id]: duration * 60 }));
  };

  const formatTime = (sec = 0) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // ===== UI =====
  return (
    <div className="container">
      <h2>🏋️ Exercise Tracker</h2>

      <form onSubmit={handleSubmit} className="form">
        <input name="username" placeholder="Username" value={form.username} onChange={handleChange} required />
        <input name="description" placeholder="Description" value={form.description} onChange={handleChange} required />
        <input name="duration" type="number" placeholder="Duration (min)" value={form.duration} onChange={handleChange} required />
        <input name="date" type="date" value={form.date} onChange={handleChange} required />
        <button type="submit">{editId ? "Update" : "Add"} Exercise</button>
      </form>

      <div className="grid">
        {exercises.map(ex => (
          <div className="card" key={ex._id}>
            <h3>{ex.username}</h3>
            <p>{ex.description}</p>
            <p>⏱ {ex.duration} min</p>
            <p>📅 {new Date(ex.date).toDateString()}</p>

            <h3>⏳ {formatTime(timers[ex._id])}</h3>

            <div className="actions">
              <button onClick={() => playTimer(ex._id)}>▶ Play</button>
              <button onClick={() => pauseTimer(ex._id)}>⏸ Pause</button>
              <button onClick={() => resetTimer(ex._id, ex.duration)}>🔄 Reset</button>
            </div>

            <div className="actions">
              <button onClick={() => handleEdit(ex)}>Edit</button>
              <button className="danger" onClick={() => handleDelete(ex._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
