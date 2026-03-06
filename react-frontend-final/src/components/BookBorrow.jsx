import { useState, useEffect } from "react";
import { useUser } from "../contexts/UserProvider";

export default function BookBorrow() {
  const { user } = useUser();
  const API_URL = import.meta.env.VITE_API_URL || "";
  const [books, setBooks] = useState([]);
  const [bookId, setBookId] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [msg, setMsg] = useState("");

  // Fetch available books
  useEffect(() => {
    const fetchBooks = async () => {
      const res = await fetch(`${API_URL}/api/books`, {
        credentials: "include"
      });
      const data = await res.json();
      setBooks(data);
    };
    fetchBooks();
  }, [API_URL]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bookId) {
      setMsg("Please select a book");
      return;
    }
    // Requirement 9: Create borrowing request [cite: 155]
    const res = await fetch(`${API_URL}/api/borrow`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId, targetDate }),
      credentials: "include"
    });

    if (res.ok) {
      setMsg("Request submitted successfully (Status: INIT)");
      setBookId("");
      setTargetDate("");
    } else {
      setMsg("Error submitting request.");
    }
  };

  // Requirement 11: Only Users should see the request form
  if (user.role !== "USER") return <div>Only students/users can request books.</div>;

  return (
    <div>
      <h3>Request a Book</h3>
      <form onSubmit={handleSubmit}>
        <label>Select Book:</label>
        <select value={bookId} onChange={e => setBookId(e.target.value)} required>
          <option value="">-- Choose a book --</option>
          {books.map(book => (
            <option key={book._id} value={book._id}>
              {book.title} by {book.author}
            </option>
          ))}
        </select>
        <br />
        <label>Pick-up Date:</label>
        <input type="date" required value={targetDate} onChange={e => setTargetDate(e.target.value)} />
        <button type="submit">Submit Request</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  );
}