import { useUser } from "../contexts/UserProvider";

export default function Profile() {
  const { user } = useUser();

  return (
    <div style={{ maxWidth: "500px", margin: "20px auto", padding: "20px", border: "1px solid #ccc", borderRadius: "5px" }}>
      <h2>User Profile</h2>
      <div style={{ marginTop: "15px" }}>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Role:</strong> {user.role}</p>
        <p><strong>Status:</strong> {user.isLoggedIn ? "Logged In" : "Not Logged In"}</p>
      </div>
    </div>
  );
}
