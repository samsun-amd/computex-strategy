#!/usr/bin/env bash
set -euo pipefail

# Resolve this script's directory — no hardcoded paths
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVICE_NAME="computex-strategy"
SERVICE_DIR="$HOME/.config/systemd/user"
SERVICE_FILE="$SERVICE_DIR/${SERVICE_NAME}.service"
PORT="${PORT:-3000}"

echo "=== COMPUTEX Strategy — Start ==="
echo "Directory : $SCRIPT_DIR"
echo "Port      : $PORT"
echo ""

# 1. npm install if needed
if [ ! -d "$SCRIPT_DIR/node_modules" ]; then
  echo "[1/3] Installing npm dependencies (puppeteer will download Chromium ~300MB) ..."
  npm --prefix "$SCRIPT_DIR" install
else
  echo "[1/3] node_modules already present, skipping npm install."
fi

# 2. Write systemd user service
echo "[2/3] Writing systemd user service ..."
mkdir -p "$SERVICE_DIR"
cat > "$SERVICE_FILE" << EOF
[Unit]
Description=COMPUTEX Strategy Website
After=network.target

[Service]
Type=simple
WorkingDirectory=${SCRIPT_DIR}
ExecStart=$(command -v node) ${SCRIPT_DIR}/server.js
Restart=on-failure
RestartSec=5
Environment=PORT=${PORT}
Environment=NODE_ENV=production

[Install]
WantedBy=default.target
EOF

# 3. Enable and start
echo "[3/3] Enabling and starting service ..."
systemctl --user daemon-reload
systemctl --user enable "$SERVICE_NAME"
systemctl --user start "$SERVICE_NAME"

# Allow service to survive without active login session
loginctl enable-linger "$USER" 2>/dev/null && echo "Linger enabled for $USER." || true

echo ""
echo "✅ Service started!"
echo ""
echo "Access URL : http://$(hostname -I | awk '{print $1}'):${PORT}"
echo "Status     : systemctl --user status ${SERVICE_NAME}"
echo "Logs       : journalctl --user -u ${SERVICE_NAME} -f"
echo "Stop       : ./stop.sh"
