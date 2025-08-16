// server.ts
const clients = new Set<WebSocket>();

Bun.serve({
  port: 3000,
  fetch(req, server) {
    const { pathname } = new URL(req.url);
    if (pathname === "/ws") {
      if (server.upgrade(req)) return;
      return new Response("WebSocket upgrade failed", { status: 500 });
    }

    return new Response(`
      <!DOCTYPE html>
      <html>
        <body>
          <h1>Server Output</h1>
          <pre id="terminal" style="background:black;color:lime;padding:1em;height:300px;overflow:auto"></pre>
          <script>
            const term = document.getElementById('terminal');
            const ws = new WebSocket('ws://' + location.host + '/ws');
            ws.onmessage = (event) => {
              term.textContent += event.data + "\\n";
              term.scrollTop = term.scrollHeight;
            };
          </script>
        </body>
      </html>
    `, { headers: { "Content-Type": "text/html" } });
  },
  websocket: {
    open(ws) {
      clients.add(ws);
      ws.send("Connected to Bun terminal output");
    },
    close(ws) {
      clients.delete(ws);
    }
  }
});

// Function to broadcast to all clients
function logToTerminal(message: string) {
  console.log(message); // still logs to server console
  for (const client of clients) {
    client.send(message);
  }
}

// Simulate server output
let counter = 0;
setInterval(() => {
  logToTerminal(`Server heartbeat ${++counter}`);
}, 1000);

