# Inkrun
Self-hosted typing test. Develop: `npm ci && npm run dev`. Check: `npm test && npm run build && npm start`.

## Build and publish
    docker build -t ghcr.io/USER/inkrun:latest .
    echo TOKEN | docker login ghcr.io -u USER --password-stdin   # token needs write:packages
    docker push ghcr.io/USER/inkrun:latest
Use lowercase names. Or push to GitHub and the workflow publishes it (tag `v1.0.0` for a release).
Make the package public, or give Wings registry credentials.

## Pterodactyl
1. Admin > Nests > create an egg. Docker image: `ghcr.io/USER/inkrun:latest`.
2. Startup command: `node /app/server.mjs`
3. Start configuration: `{"done": "Listening on"}`. Stop command: `^C`. Config files: `{}`. Install script: a no-op (`exit 0`).
4. Create a server with one port allocation. No variables are required: the app reads `PORT`, then Pterodactyl's `SERVER_PORT`, then 8080.
5. Open `http://NODE-IP:PORT`.

## Update
Push to main, wait for the workflow, then restart the server (Wings pulls the image).

## Troubleshooting
- Image pull denied: package is private or the name is not lowercase.
- Page unreachable: check the allocation and the node firewall.
- Exits at once: check the startup command is exactly as above.

Statistics are stored in each visitor's browser, not on the server.
