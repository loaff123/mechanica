#!/bin/bash
set -eu
node tests/check.cjs
timeout 140 node campaign.cjs "${1:-}"
node tests/verify.cjs
python3 build.py
if [ "${1:-}" = "--browser" ]; then bash tests/webcheck.sh; fi
