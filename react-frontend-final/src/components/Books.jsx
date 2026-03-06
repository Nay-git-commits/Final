import { useState, useEffect } from "react";
import { useUser } from "../contexts/UserProvider";
import { Link } from "react-router-dom";

export default function Books() {
  const { user } = useUser();
  const API_URL = import.meta.env.VITE_API_URL || "";
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState({ title: "", author: "" });
  const [newBook, setNewBook] = useState({ title: "", author: "", quantity: 0, location: "" });

  // Requirement 4: Search/Filter logic
  const fetchBooks = async () => {
    const query = new URLSearchParams(search).toString();
    const res = await fetch(`${API_URL}/api/books?${query}`, {
      credentials: "include"
    });
    const data = await res.json();
    setBooks(data);
  };

  useEffect(() => { fetchBooks(); }, [search]);

  // Requirement 2: Admin only Create
  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/books`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBook),
      credentials: "include"
    });
    if (res.ok) {
      fetchBooks();
      setNewBook({ title: "", author: "", quantity: 0, location: "" });
    }
  };

  return (
    <div>
      <h2>Book Collection</h2>

      {/* Search Section */}
      <div style={{ marginBottom: "20px", border: "1px solid #ccc", padding: "10px" }}>
        <input type="text" placeholder="Search Title..." onChange={(e) => setSearch({...search, title: e.target.value})} />
        <input type="text" placeholder="Search Author..." onChange={(e) => setSearch({...search, author: e.target.value})} />
      </div>

      {/* Requirement 11: Admin-only Create Form */}
      {user.role === "ADMIN" && (
        <form onSubmit={handleCreate} style={{ marginBottom: "20px" }}>
          <h3>Add New Book (Admin Only)</h3>
          <input placeholder="Title" required onChange={e => setNewBook({...newBook, title: e.target.value})} />
          <input placeholder="Author" required onChange={e => setNewBook({...newBook, author: e.target.value})} />
          <input type="number" placeholder="Qty" onChange={e => setNewBook({...newBook, quantity: Number(e.target.value)})} />
          <input placeholder="Location" onChange={e => setNewBook({...newBook, location: e.target.value})} />
          <button type="submit">Create Book</button>
        </form>
      )}

      <table>
        <thead>
          <tr><th>Title</th><th>Author</th><th>Status</th><th>Action</th></tr>
        </thead>
        <tbody>
          {books.map(book => (
            <tr key={book._id}>
              <td>{book.title}</td>
              <td>{book.author}</td>
              <td>{book.status}</td>
              <td><Link to={`/books/${book._id}`}>View Details</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}