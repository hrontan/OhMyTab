#!/bin/sh
# Usage: prepare.sh <builtExtDir> <outDir> [firefox]
# Copies a built extension and loads the test helpers before the real background bundle.
set -e
src=$1; out=$2; dir=$(dirname "$0")
rm -rf "$out"; cp -r "$src" "$out"
cp "$dir/shim.mjs" "$dir/runner.mjs" "$out/"
if [ "$3" = firefox ]; then cp "$dir/autorun.mjs" "$out/"; fi
printf 'import "./shim.mjs";\nimport "./runner.mjs";\nimport "./background.mjs";\n' > "$out/test-background.mjs"
if [ "$3" = firefox ]; then echo 'import "./autorun.mjs";' >> "$out/test-background.mjs"; fi
node -e 'const f=process.argv[1],m=JSON.parse(require("fs").readFileSync(f));if(m.background.service_worker)m.background.service_worker="test-background.mjs";else m.background.scripts=["test-background.mjs"];require("fs").writeFileSync(f,JSON.stringify(m,null,2))' "$out/manifest.json"
