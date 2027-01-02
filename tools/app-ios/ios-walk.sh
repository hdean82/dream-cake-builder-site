#!/bin/bash
# On the cloud Mac: opens the demo build on a pretend iPhone or iPad and takes a picture at every step.  ios-walk.sh "<device name>" <short name>
set -u; N="$1"; K="$2"; O="$PWD/out/$K"; mkdir -p "$O"
U=$(xcrun simctl list devices available -j | python3 -c "import json,sys;n=sys.argv[1];d=json.load(sys.stdin)['devices'];c=[x['udid'] for k in sorted(d) for x in d[k] if x['name']==n];print(c[-1] if c else '')" "$N")
if [ -z "$U" ]; then R=$(xcrun simctl list runtimes -j | python3 -c "import json,sys;print([r['identifier'] for r in json.load(sys.stdin)['runtimes'] if r['isAvailable'] and 'iOS' in r['identifier']][-1])"); U=$(xcrun simctl create "$N" "$N" "$R") || { echo "no $N" > "$O/log.txt"; exit 0; }; fi
xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b >/dev/null
xcrun simctl status_bar "$U" override --time "9:41" --batteryState charged --batteryLevel 100 --wifiBars 3 || true
xcrun simctl install "$U" "$APP"
xcrun simctl launch --console-pty --terminate-running-process "$U" com.dreamcakebuilder.studio > "$O/log.txt" 2>&1 &
for i in $(seq 1 900); do
  while read -r s; do [ -f "$O/$s.png" ] || { sleep 1; xcrun simctl io "$U" screenshot "$O/$s.png" >/dev/null 2>&1; }; done < <(grep -o 'DCS-STEP [0-9a-z-]*' "$O/log.txt" | cut -d' ' -f2)
  grep -q 'DCS-DONE' "$O/log.txt" && break; sleep 1
done
xcrun simctl io "$U" screenshot "$O/zz-last.png" >/dev/null 2>&1
xcrun simctl shutdown "$U"; grep -E 'DCS-' "$O/log.txt" | cut -c1-240
