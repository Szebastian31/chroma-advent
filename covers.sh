#!/bin/bash
# Add the closed-door slides as door covers.
# Usage:  bash covers.sh          (asks for doors 1 to 26)
#         bash covers.sh 5        (just door 5)
#         bash covers.sh 1 8      (doors 1 to 8)
# Each slide is resized to 720 × 900 JPEG (about 100–200 KB) so the page stays fast on phones.
set -e
cd "$(dirname "$0")"
FROM=${1:-1}; TO=${2:-${1:-26}}
mkdir -p covers
echo ""
echo "Drag each door's closed-door slide into this window, then press Enter."
echo "Press Enter on an empty line to skip a door."
echo ""
added=0
for ((d=10#$FROM; d<=10#$TO; d++)); do
  N=$(printf "%02d" $d)
  printf "  Door %s  ← " "$N"
  read src
  src="${src%\"}"; src="${src#\"}"; src="${src%\'}"; src="${src#\'}"
  if [ -z "$src" ]; then echo "    skipped"; continue; fi
  if [ ! -f "$src" ]; then echo "    ✗ can't find that file, skipped"; continue; fi
  sips -s format jpeg -s formatOptions 82 -Z 900 "$src" --out "covers/$N.jpg" >/dev/null
  echo "    ✓ covers/$N.jpg · $(du -h "covers/$N.jpg" | cut -f1)"
  added=$((added+1))
done
[ $added -eq 0 ] && { echo ""; echo "No covers added."; exit 0; }

# new number so phones fetch the new covers instead of an old cached copy
sed -i '' "s/covers: \"[^\"]*\"/covers: \"$(date +%s)\"/" doors.js
git add covers doors.js
git commit -q -m "Covers: doors $FROM–$TO"
git push -q
echo ""
echo "✓ $added cover(s) uploaded. Live in about a minute:"
echo "  https://szebastian31.github.io/chroma-advent/"
