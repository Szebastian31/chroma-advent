#!/bin/bash
# Upload one door's files and publish them.
# Usage:  bash door.sh 7
# Files go to a GitHub release called door-07 (up to 2 GB per file, so big wallpaper zips are fine).
# The page reads files/07.json, which this script writes, to know what's been uploaded.
set -e
cd "$(dirname "$0")"
[ -z "$1" ] && { echo "Which door? Example: bash door.sh 7"; exit 1; }
N=$(printf "%02d" $((10#$1)))
TAG="door-$N"
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)

# slot:Name used in the file people download
case $((10#$N)) in
  1) SLOTS="calendar:Calendar wallpapers:Wallpapers palette:Palette" ;;
  3|6|8|10|12|14|17|20) SLOTS="village-lineart:VillageLineArt village-painted:VillagePainted wallpapers:Wallpapers palette:Palette" ;;
  7|13) SLOTS="textures:Textures wallpapers:Wallpapers" ;;
  22) SLOTS="wrapping-paper:WrappingPapers wallpapers:Wallpapers" ;;
  23) SLOTS="gift-tags:GiftTags wallpapers:Wallpapers palette:Palette" ;;
  *) SLOTS="wallpapers:Wallpapers palette:Palette" ;;
esac

gh release view "$TAG" >/dev/null 2>&1 || gh release create "$TAG" --title "Door $N" --notes "Chroma Advent · Door $N" --latest=false >/dev/null
TMP=$(mktemp -d)

echo ""
echo "Door $N · drag each file from Finder into this window, then press Enter."
echo "Press Enter on an empty line to skip a file."
echo ""
for pair in $SLOTS; do
  slot="${pair%%:*}"; name="${pair##*:}"
  printf "  %-16s ← " "$slot"
  read src
  src="${src%\"}"; src="${src#\"}"; src="${src%\'}"; src="${src#\'}"
  if [ -z "$src" ]; then echo "    skipped"; continue; fi
  if [ ! -f "$src" ]; then echo "    ✗ can't find that file, skipped"; continue; fi
  ext=$(echo "${src##*.}" | tr 'A-Z' 'a-z')
  out="ChromaAdvent_Door${N}_${name}.${ext}"
  cp "$src" "$TMP/$out"
  # remove an earlier upload for this slot, even if it had a different file type
  for old in $(gh release view "$TAG" --json assets -q '.assets[].name' | grep "^ChromaAdvent_Door${N}_${name}\." || true); do
    gh release delete-asset "$TAG" "$old" -y >/dev/null
  done
  echo "    uploading $(du -h "$TMP/$out" | cut -f1)…"
  gh release upload "$TAG" "$TMP/$out" --clobber
  echo "    ✓ $out"
done
rm -rf "$TMP"

# write the list the page reads
mkdir -p files
gh release view "$TAG" --json assets --jq '
  {"Calendar":"calendar","VillageLineArt":"village-lineart","VillagePainted":"village-painted","Wallpapers":"wallpapers","Palette":"palette","Textures":"textures","WrappingPapers":"wrapping-paper","GiftTags":"gift-tags"} as $k
  | [.assets[] | {n:(.name | sub("^ChromaAdvent_Door[0-9]+_";"") | sub("\\.[^.]+$";"")), name, size}
     | select($k[.n]) | {key:$k[.n], value:{url:("https://github.com/'"$REPO"'/releases/download/'"$TAG"'/" + .name), size}}]
  | from_entries' > "files/$N.json"

echo ""
echo "Uploaded for door $N:"
gh release view "$TAG" --json assets -q '.assets[] | "  \(.name)  (\(.size/1048576*10|floor/10) MB)"'
git add "files/$N.json"
if git diff --cached --quiet; then echo ""; echo "Nothing changed for door $N."; exit 0; fi
git commit -q -m "Door $N"
git push -q
echo ""
echo "✓ Door $N is up. Buttons go live in about a minute:"
echo "  https://szebastian31.github.io/chroma-advent/#door-$N"
