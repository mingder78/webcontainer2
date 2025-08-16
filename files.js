export const files = {
  "index.ts": {
    file: {
      contents: `import { serve } from "bun";

serve({
  fetch(req) {
    return new Response("Hello from Bun in WebContainer!");
  },
  port: 3000,
});

console.log("Bun server running at http://localhost:3000");`
    }
  },
  "bunfig.toml": {
    file: {
      contents: `# minimal bun config
[install]
cache = true
`
    }
  },
  "package.json": {
    file: {
      contents: `{
  "name": "bun-webcontainer-demo",
  "type": "module"
}`
    }
  }
};

