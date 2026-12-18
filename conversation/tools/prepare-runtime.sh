#!/usr/bin/env bash
set -eu
mkdir -p lib
for library in libgomp.so.1 libstdc++.so.6; do
  source_path=$(gcc -print-file-name="$library")
  test -f "$source_path"
  cp -L "$source_path" "lib/$library"
done
