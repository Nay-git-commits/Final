import { Route, Routes, Link } from 'react-router-dom';
import './App.css';
import { useUser } from './contexts/UserProvider';
import RequireAuth from './middleware/RequireAuth';
import Login from './components/Login';
import Logout from './components/Logout';
import Profile from './components/Profile';
import Books from './components/Books';
import { BookDetail } from './components/BookDetail';
import BookBorrow from './components/BookBorrow';

function App() {
  const { user } = useUser();

  return (
    <>
      {/* Requirement 12: Navigation Bar */}
      <nav style={{ padding: "1rem", borderBottom: "1px solid #ccc", marginBottom: "20px" }}>
        <Link to="/" style={{ marginRight: "15px" }}>Home</Link>
        {user.isLoggedIn ? (
          <>
            <Link to="/books" style={{ marginRight: "15px" }}>Books</Link>
            {/* Requirement 11: Only show Borrow to USERS (students) */}
            {user.role === "USER" && (
              <Link to="/borrow" style={{ marginRight: "15px" }}>Request Borrow</Link>
            )}
            <Link to="/profile" style={{ marginRight: "15px" }}>Profile</Link>
            <Link to="/logout">Logout ({user.role})</Link>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </nav>

      <Routes>
        {/* Public Routes */}
        <Route path='/login' element={<Login />} />

        {/* Protected Routes (Requirement 1 & 5) */}
        <Route path="/" element={<div><h1>Welcome to Library System</h1><p>Please log in to manage books.</p></div>} />
        
        <Route path='/profile' element={
          <RequireAuth>
            <Profile />
          </RequireAuth>
        } />

        <Route path='/books' element={
          <RequireAuth>
            <Books />
          </RequireAuth>
        } />

        <Route path='/books/:id' element={
          <RequireAuth>
            <BookDetail />
          </RequireAuth>
        } />

        {/* Requirement 9: Borrowing Request */}
        <Route path='/borrow' element={
          <RequireAuth>
            <BookBorrow />
          </RequireAuth>
        } />

        <Route path='/logout' element={
          <RequireAuth>
            <Logout />
          </RequireAuth>
        } />

        {/* 404 Catch-all */}
        <Route path="*" element={<h2>404 Page Not Found</h2>} />
      </Routes>
    </>
  );
}

export default App;
