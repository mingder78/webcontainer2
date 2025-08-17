import { serve } from "bun";

serve({
  port: 8080,
  fetch(req, server) {
    if (server.upgrade(req)) {
      return; // Handled by upgrade
    }
    return new Response("Upgrade required", { status: 426 });
  },
  websocket: {
    open(ws) {
      ws.send("Hello from Bun server!");
    },
    message(ws, message) {
      ws.send(`Echo: ${message}`);
    },
    close(ws) {
      console.log("WebSocket closed 😋");
    },
  },
});

const ws = new WebSocket("ws://localhost:8080");

ws.onopen = () => {
  console.log("Connected to server");
  ws.send("Hello Server!");
};

ws.onmessage = (event) => {
  console.log("Message from server", event.data);
};

ws.onclose = () => {
  console.log("WebSocket connection closed");
};

ws.onerror = (event) => {
  console.error("WebSocket error observed:", event);
};

// Function to send a message
function sendMessage(message: string) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(message);
  } else {
    console.error("WebSocket is not open. Ready state:", ws.readyState);
  }
}

// Example usage
setTimeout(() => sendMessage("Another message to the server"), 1000);
setTimeout(() => ws.close(), 5000);