#!/bin/bash
set -eu
python3 build.py
for pair in "1310 flow" "390 flow" "1310 plain"; do
 log=experiments/web-${pair/ /-}.log
 timeout 50 bash tests/qt.sh tests/browser.py $pair > "$log" 2>&1 || { tail -10 "$log"; exit 1; }
 if grep -i '^js:' "$log";then exit 1;fi
 tail -1 "$log"
done
