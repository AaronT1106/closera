#!/bin/sh
set -eu

# Run from the project directory even when launched from another folder.
cd "$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Install Node.js (which includes npm), then run this script again."
  exit 1
fi

echo "Installing project dependencies..."
npm ci

echo "Starting the app. Open the local URL printed below."
exec npm run dev
