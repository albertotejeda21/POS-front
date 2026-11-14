import { useState } from "react";
import { Login } from "./Login";
import { Pos } from "./pos";
import type { LoginResponse } from "./types";

function App() {
  const [session, setSession] = useState<LoginResponse | null>(null);
  return session === null ? <Login onLogin={setSession} /> : <Pos />;
}

export default App;