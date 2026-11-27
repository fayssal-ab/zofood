#!/usr/bin/env bash
# Recreate each menu product photo in high quality, then upscale x4.
set -u
cd "$(dirname "$0")/.."
set -a; . ./.env.local; set +a
PY=.venv/bin/python
mkdir -p assets/generated assets/hq
declare -A WHAT=(
  [hiroshima]="Hiroshima tacos: a rectangular grilled tortilla parcel with orange crosshatch panini grill marks, cut open showing ground beef, french fries and white melted cheese"
  [tacos]="French tacos: a flat rectangular grilled tortilla parcel with orange crosshatch panini grill marks, cut in half with the two halves stacked on top of each other, filled with ground beef, french fries and melted cheese"
  [pizza]="whole round pizza seen from slightly above with tomato sauce, melted mozzarella, black olives, green peppers and onions, golden crust, one slice slightly pulled with stretchy cheese"
  [sandwich]="long sub sandwich: soft golden bread roll filled with ground beef, lettuce, cheese sauce and pickles, with a small basket of french fries behind it"
)
for k in hiroshima tacos pizza sandwich; do
  echo "== $k: restore"
  timeout 600 $PY pipeline/restore_image.py "photos/menu_crops/$k.png" "assets/generated/$k.png" "${WHAT[$k]}" 2>&1 | tail -1
  echo "== $k: upscale"
  timeout 600 $PY pipeline/upscale.py "assets/generated/$k.png" "assets/hq/$k.png" 2>&1 | tail -1
done
echo DONE
