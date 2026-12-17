#!/usr/bin/env bash
# Run from a clean checkout on the coursework Ubuntu server.
set -euo pipefail
source_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
target_dir=/var/www/fog-portfolio
test "$(id -u)" -eq 0 || { echo "Run as root or with sudo." >&2; exit 1; }
test -f "$source_dir/index.html"
test -f "$source_dir/README.md"
for directory in assets arcade archive; do
    test -d "$source_dir/$directory"
    test ! -L "$source_dir/$directory"
done
test -d "$target_dir"
test ! -L "$target_dir"
test "$(realpath -- "$target_dir")" = /var/www/fog-portfolio
nginx -t
# No --delete: unrelated files are never silently removed.
# Repository metadata and deployment/test files stay outside the public root.
rsync -rlt --chmod=D755,F644 "$source_dir/index.html" "$source_dir/README.md" "$target_dir/"
rsync -rlt --chmod=D755,F644 "$source_dir/assets" "$source_dir/arcade" "$source_dir/archive" "$target_dir/"
systemctl reload nginx
curl --fail --silent --show-error --head -H 'Host: 8.217.206.70' http://127.0.0.1/
sha256sum "$source_dir/index.html" "$target_dir/index.html"
