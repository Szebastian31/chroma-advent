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
  1) SLOTS="calendar:Calendar wallpapers:Wallpapers" ;;
  3|6|8|10|12|14|17|20) SLOTS="village-lineart:VillageLineArt wallpapers:Wallpapers" ;;
  7|13) SLOTS="textures:Textures wallpapers:Wallpapers" ;;
  22) SLOTS="wrapping-paper:WrappingPapers wallpapers:Wallpapers" ;;
  23) SLOTS="gift-tags:GiftTags wallpapers:Wallpapers" ;;
  26) SLOTS="" ;;   # wallpapers: device folders, handled below · palette: made by the page
  *) SLOTS="wallpapers:Wallpapers" ;;
esac

gh release view "$TAG" >/dev/null 2>&1 || gh release create "$TAG" --title "Door $N" --notes "Chroma Advent · Door $N" --latest=false >/dev/null
TMP=$(mktemp -d)

echo ""
[ -n "$SLOTS" ] && echo "Door $N · drag each file from Finder into this window, then press Enter."
[ -n "$SLOTS" ] && echo "Press Enter on an empty line to skip a file."
echo ""
# Door 26: wallpapers come as one folder per device (ChromaAdvent_Door26_LavenderOil_<Device>), zipped here
if [ "$((10#$N))" = 26 ]; then
  echo "Door 26 · drag the folder that holds your device folders (or a single device folder) into this window, then press Enter."
  printf "  folder ← "
  read src
  src="${src%\"}"; src="${src#\"}"; src="${src%\'}"; src="${src#\'}"; src="${src% }"; src="${src%/}"
  if [ ! -d "$src" ]; then echo "  ✗ that's not a folder"; exit 1; fi
  case "$(basename "$src")" in ChromaAdvent_Door26_LavenderOil_*) DIRS="$src" ;; *) DIRS=$(find "$src" -maxdepth 1 -type d -name 'ChromaAdvent_Door26_LavenderOil_*' | sort) ;; esac
  [ -z "$DIRS" ] && { echo "  ✗ no folders named ChromaAdvent_Door26_LavenderOil_… in there"; exit 1; }
  echo "$DIRS" | while IFS= read -r d; do
    name=$(basename "$d"); dev="${name#ChromaAdvent_Door26_LavenderOil_}"
    case "$dev" in iPhone18Pro|iPhone18ProMax|iPhoneDuo-inner|iPhoneDuo-outer|OPPO-FindX10ProMax|Android|Desktop-4K) ;; *) echo "  ! $name: the page doesn't know the device \"$dev\", so it won't get a button. Rename the folder to one of: iPhone18Pro iPhone18ProMax iPhoneDuo-inner iPhoneDuo-outer OPPO-FindX10ProMax Android Desktop-4K" ;; esac
    ( cd "$(dirname "$d")" && zip -r -X -q "$TMP/$name.zip" "$name" -x '*.DS_Store' )
    gh release delete-asset "$TAG" "$name.zip" -y >/dev/null 2>&1 || true
    echo "  uploading $name.zip ($(du -h "$TMP/$name.zip" | cut -f1))…"
    gh release upload "$TAG" "$TMP/$name.zip" --clobber
    echo "  ✓ $name.zip"
  done
fi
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
  {"Calendar":"calendar","VillageLineArt":"village-lineart","VillagePainted":"village-painted","Wallpapers":"wallpapers","Palette":"palette","Textures":"textures","WrappingPapers":"wrapping-paper","GiftTags":"gift-tags","LavenderOil_iPhone18Pro":"wp26-iphone18pro","LavenderOil_iPhone18ProMax":"wp26-iphone18promax","LavenderOil_iPhoneDuo-inner":"wp26-duo-inner","LavenderOil_iPhoneDuo-outer":"wp26-duo-outer","LavenderOil_OPPO-FindX10ProMax":"wp26-oppo","LavenderOil_Android":"wp26-android","LavenderOil_Desktop-4K":"wp26-desktop"} as $k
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
