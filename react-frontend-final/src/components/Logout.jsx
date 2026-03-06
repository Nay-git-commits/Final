//You can modify this component.

import { useEffect, useState } from "react";
import { useUser } from "../contexts/UserProvider";
import { Navigate } from "react-router-dom";

export default function Logout() {

  const [isLoading, setIsLoading] = useState(true);
  const { logout } = useUser();

  useEffect(() => {
    const onLogout = async () => {
      await logout();
      setIsLoading(false);
    };
    onLogout();
  }, [logout]);

  if (isLoading) {
    return (<><h3>Loging out...</h3></>);
  }
  else {
    return (<Navigate to="/login" replace/>)
  }
}