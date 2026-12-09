import { useState } from "react";
import { Login } from "./Login";
import { Pos } from "./pos";
import type { LoginResponse } from "./types";
import { restoreSession, clearSession } from "./api";

import { useEffect } from "react";
import { bridge } from "./bridge";
import { useBridgeStatus } from "./bridge/useBridgeStatus";



function App() {


  const [session, setSession] = useState<LoginResponse | null>(() => restoreSession());

  useEffect(() => {
    bridge.connect();
    return () => bridge.close();
  }, []);

  function logout() {
    clearSession();
    setSession(null);
  }

  function BridgeIndicator() {
  const status = useBridgeStatus();
  return <small>Impresora: {status}</small>;
}
if (session === null) {
  return (
    <div>
      <Login onLogin={setSession} />
      <BridgeIndicator />
    </div>
  );
}

return (
  <div>
    <BridgeIndicator />
    <button onClick={logout}>Cerrar sesión</button>
    <Pos />
  </div>
);
}
export default App;