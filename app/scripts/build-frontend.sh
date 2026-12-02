#!/usr/bin/env bash

set -euo pipefail

echo "Gerando build estático do frontend..."
npm run build

if [[ ! -f "out/index.html" ]]; then
  echo "Build concluído, mas out/index.html não foi encontrado." >&2
  exit 1
fi

echo "Build disponível em: out/"
