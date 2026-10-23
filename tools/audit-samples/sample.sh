#!/bin/bash
export PATH="$HOME/bin:$PATH"
for f in *.txt; do
  grep -rn --color=auto "TODO" "$f" | sort -u > out.log
done
if [[ -z "$NAME" ]]; then echo "Hello ${USER}"; fi
git commit -m "fix" && rm -rf ./build
