#!/bin/bash
# Upload one door's files and publish them.
# Usage:  bash door.sh 7
set -e
cd "$(dirname "$0")"
[ -z "$1" ] && { echo "Which door? Example: bash door.sh 7"; exit 1; }
N=$(printf "%02d" $((10#$1)))

case $((10#$N)) in
  1) NAMES="calendar.zip village.pdf wallpapers.zip" ;;
  3|6|8|10|12|14|17|20) NAMES="village.pdf wallpapers.zip" ;;
  7|13) NAMES="textures.zip wallpapers.zip" ;;
  22) NAMES="wrapping-paper.zip wallpapers.zip" ;;
  23) NAMES="gift-tags.pdf wallpapers.zip" ;;
  *) NAMES="wallpapers.zip" ;;
esac

mkdir -p "files/$N"
echo ""
echo "Door $N · drag each file from Finder into this window, then press Enter."
echo "Press Enter on an empty line to skip a file."
echo ""
for name in $NAMES; do
  printf "  %-20s ← " "$name"
  read src
  src="${src%\"}"; src="${src#\"}"; src="${src%\'}"; src="${src#\'}"
  if [ -z "$src" ]; then echo "    skipped"; continue; fi
  if [ ! -f "$src" ]; then echo "    ✗ can't find that file, skipped"; continue; fi
  cp "$src" "files/$N/$name"
  echo "    ✓ $(du -h "files/$N/$name" | cut -f1)"
done

echo ""
ls -lh "files/$N"
git add "files/$N"
if git diff --cached --quiet; then echo "Nothing new to upload for door $N."; exit 0; fi
git commit -q -m "Door $N"
git push -q
echo ""
echo "✓ Door $N uploaded. Live in about a minute:"
echo "  https://szebastian31.github.io/chroma-advent/#door-$N"
