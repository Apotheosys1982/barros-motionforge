#!/bin/bash
# Run on a separate copy. Historical film and shoulder receipts remain scoped
# to the original build. This work order uses the short foot motion capture.
set -u
dir=proof/reconstruction
run(){
  local test=$1
  shift
  "$@" >"$dir/$test.log" 2>&1
  local result=$?
  echo "$test $result" | tee -a "$dir/$group.status"
  if (( result )); then tail -12 "$dir/$test.log"; fi
}
group=$1
: >"$dir/$group.status"
if [[ $group == ui ]]; then
 for task in check study-ui hand-ui plates-integrity; do run "$task" node "tools/$task.mjs"; done
else
 for task in test free-axes qualify-hands integrity contact pads; do run "$task" node "tools/$task.mjs"; done
 run schema python3 -B tools/schema.py
fi
