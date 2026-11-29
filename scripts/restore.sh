#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if [ $# -lt 1 ]; then
  echo "Cách dùng: ./scripts/restore.sh <file-backup.sql.gz|file-backup.sql.gz.age>"
  exit 1
fi

INPUT="$1"
if [ ! -f "$INPUT" ]; then
  echo "Không thấy file $INPUT"
  exit 1
fi

TMP=$(mktemp)
trap 'rm -f "$TMP"' EXIT

case "$INPUT" in
  *.age)
    echo "Giải mã $INPUT ..."
    age -d -o "$TMP" "$INPUT"
    ;;
  *)
    cp "$INPUT" "$TMP"
    ;;
esac

read -r -p "Gõ chính xác RESTORE để ghi đè dữ liệu hiện tại: " CONFIRM
if [ "$CONFIRM" != "RESTORE" ]; then
  echo "Đã huỷ."
  exit 1
fi

gunzip -c "$TMP" | docker compose exec -T db sh -c \
  'exec mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" "$MARIADB_DATABASE"'

echo "Restore xong."
