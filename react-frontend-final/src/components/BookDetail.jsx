import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

export function BookDetail() {
  const { id } = useParams();
  const { user } = useUser();
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || "";
  const [book, setBook] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/api/books/${id}`, {
      credentials: "include"
    }).then(res => res.json()).then(data => setBook(data));
  }, [id, API_URL]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    await fetch(`${API_URL}/api/books/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(book),
      credentials: "include"
    });
    alert("Updated!");
  };

  // Requirement 3: Soft Delete
  const handleDelete = async () => {
    if (window.confirm("Soft delete this book?")) {
      await fetch(`${API_URL}/api/books/${id}`, {
        method: "DELETE",
        credentials: "include"
      });
      navigate("/books");
    }
  };

  if (!book) return <div>Loading...</div>;

  return (
    <div>
      <h2>Book Details</h2>
      {user.role === "ADMIN" ? (
        <form onSubmit={handleUpdate}>
          <label>Title:</label>
          <input value={book.title} onChange={e => setBook({...book, title: e.target.value})} />
          <label>Author:</label>
          <input value={book.author} onChange={e => setBook({...book, author: e.target.value})} />
          <button type="submit">Update Book</button>
          <button type="button" onClick={handleDelete} style={{ color: "red" }}>Soft Delete</button>
        </form>
      ) : (
        <div>
          <p><strong>Title:</strong> {book.title}</p>
          <p><strong>Author:</strong> {book.author}</p>
          <p><strong>Location:</strong> {book.location}</p>
        </div>
      )}
    </div>
  );
}