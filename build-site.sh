#!/bin/sh
# Builds the live site (dist/) from the main page in concepts/.
# Only the main page and the files it uses are published; the concept pages are not.
set -e
rm -rf dist && mkdir -p dist/img
cp concepts/site.html dist/index.html
cp concepts/data.js concepts/common.js concepts/common.css dist/
for f in $(grep -o 'img/[a-z0-9-]*\.jpg' concepts/site.html | sort -u); do
  cp "concepts/$f" "dist/$f"
done
