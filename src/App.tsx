import { useState } from "react";
import { Login } from "./Login";
import { Pos } from "./pos";
import type { LoginResponse } from "./types";
import { restoreSession, clearSession } from "./api";

function App() {
  const [session, setSession] = useState<LoginResponse | null>(() => restoreSession());

  function logout() {
    clearSession();
    setSession(null);
  }

  if (session === null) {
    return <Login onLogin={setSession} />;
  }

  return (
    <div>
      <button onClick={logout}>Cerrar sesión</button>
      <Pos />
    </div>
  );
}

export default App;