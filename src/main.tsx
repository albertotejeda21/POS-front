import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BridgeClient } from './bridge/bridgeClient.ts'

const client = new BridgeClient(import.meta.env.VITE_BRIDGE_URL, import.meta.env.VITE_BRIDGE_TOKEN);
client.subscribe((s) => console.log("bridge:", s));
client.connect();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
