#!/bin/bash
set -e

# Compile player/main.ts into build/player/main.js and dependencies
pnpm exec tsc -p tsconfig_player.json --diagnostics --listEmittedFiles

# Combine build/player/main.js and dependencies into website/player/beepbox_player.js
pnpm exec rollup build/player/main.js \
	--file ./website/player/beepbox_player.js \
	--format iife \
	--output.name beepbox \
	--context exports \
	--sourcemap \
	--plugin @rollup/plugin-node-resolve \
	--logLevel debug \
	--perf

# Minify website/player/beepbox_player.js into website/player/beepbox_player.min.js
pnpm exec terser \
	./website/player/beepbox_player.js \
	--source-map "content='./website/player/beepbox_player.js.map',url=beepbox_player.min.js.map" \
	-o ./website/player/beepbox_player.min.js \
	--compress \
	--timings \
	--define OFFLINE=false \
	--mangle \
	--mangle-props regex="/^_.+/;"
