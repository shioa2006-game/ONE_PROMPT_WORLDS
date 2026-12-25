#!/bin/sh
# 方針ごとに並べて走らせる
cd "$(dirname "$0")/.." || exit 1
for b in random passive honest alwaysHide alwaysShow casual schemer expert; do node tools/sim.js "${1:-1000}" $b & done; wait
