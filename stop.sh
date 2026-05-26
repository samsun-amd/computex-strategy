#!/usr/bin/env bash
set -euo pipefail

SERVICE_NAME="computex-strategy"

echo "=== COMPUTEX Strategy — Stop ==="
systemctl --user stop "$SERVICE_NAME" && echo "Service stopped." || echo "Service was not running."
systemctl --user disable "$SERVICE_NAME" 2>/dev/null || true
echo "Done."
