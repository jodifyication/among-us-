# Deploy on Render
1. Unzip, then upload the CONTENTS of the space-deception folder (package.json must be at the repo root) to a GitHub repo.
2. render.com > New + > Web Service > connect the repo.
3. Runtime: Node | Build command: npm install | Start command: npm start | Health check path: /healthz
4. Create. Share the https://....onrender.com link. Updating = commit new files to the repo; Render redeploys automatically.
Free plan sleeps after ~15 min idle: ping /healthz every 5 min (UptimeRobot) to keep it awake.
