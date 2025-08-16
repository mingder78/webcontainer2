Bun.serve({
  port: 3000,
  fetch() {
    return new Response(`
      <!DOCTYPE html>
      <html>
        <body>
          <h1>WebContainer in Browser</h1>
          <script type="module">
            import { WebContainer } from 'https://cdn.jsdelivr.net/npm/@webcontainer/api/+esm';

            const wc = await WebContainer.boot();
            console.log('WebContainer ready:', wc);

            const files = {
              'index.js': {
                file: { contents: "console.log('Hello from WebContainer!')" }
              }
            };

            await wc.mount(files);
            const proc = await wc.spawn('node', ['index.js']);
            proc.output.pipeTo(new WritableStream({
              write(data) {
                console.log('OUTPUT:', data);
              }
            }));
          </script>
        </body>
      </html>
    `, { headers: { "Content-Type": "text/html" } });
  }
});

