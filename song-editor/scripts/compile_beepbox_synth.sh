#!/bin/bash
set -e

# Compile synth/synth.ts into build/synth/synth.js and dependencies
pnpm exec tsc -p tsconfig_synth_only.json --diagnostics --listEmittedFiles

# Combine build/synth/synth.js and dependencies into website/beepbox_synth.js
pnpm exec rollup build/synth/synth.js \
	--file ./website/beepbox_synth.js \
	--format iife \
	--output.name beepbox \
	--context exports \
	--sourcemap \
	--plugin @rollup/plugin-node-resolve \
	--logLevel debug \
	--perf
	

# Minify website/beepbox_synth.js into website/beepbox_synth.min.js
pnpm exec terser \
	./website/beepbox_synth.js \
	--source-map "content='./website/beepbox_synth.js.map',url=beepbox_synth.min.js.map" \
	-o ./website/beepbox_synth.min.js \
	--compress \
	--timings \
	--define OFFLINE=false \
	--mangle \
	--mangle-props regex="/^_.+/;"
