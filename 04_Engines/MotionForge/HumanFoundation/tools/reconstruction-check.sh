#!/bin/bash
# Run within the disposable lab created by fresh.py.
set -uo pipefail
dir=proof/reconstruction
mkdir -p "$dir" || exit 1
fail=0
run(){
  local test=$1 result
  shift
  "$@" >"$dir/$test.log" 2>&1
  result=$?
  printf "%s %d\n" "$test" "$result" | tee -a "$dir/$group.status" || exit 1
  if (( result )); then fail=1; tail -12 "$dir/$test.log"; fi
}
group=${1:-}
case "$group" in
 ui) tasks=(check study-ui hand-ui plates-integrity study-check study-surface);;
 numeric) tasks=(test free-axes qualify-hands integrity contact pads muscle-check);;
 *) echo 'Specify numeric or ui' >&2; exit 2;;
esac
: >"$dir/$group.status" || exit 1
for task in "${tasks[@]}"; do run "$task" node "tools/$task.mjs"; done
if [[ $group == numeric ]]; then run schema python3 -B tools/schema.py; fi
exit "$fail"
