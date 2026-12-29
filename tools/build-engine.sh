#!/bin/sh
# Run from project root after installing three@0.180.0 and esbuild@0.28.2.
set -eu
cd "${1:-.}"
root="$PWD"
cd "${2:-$PWD}"
cp node_modules/three/LICENSE "$root/src/THREE-LICENSE.txt"
node_modules/.bin/esbuild --bundle --format=esm --minify --target=es2020 --outfile="$root/src/engine.js" <<'JS'
export * as THREE from 'three'
export { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export { Reflector } from 'three/addons/objects/Reflector.js'
JS
