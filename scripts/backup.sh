#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

STAMP=$(date +%F-%H%M)
BACKUP_DIR=${BACKUP_DIR:-./backups}
KEEP_DAYS=${KEEP_DAYS:-7}
mkdir -p "$BACKUP_DIR"

FILE="$BACKUP_DIR/tui-bong-$STAMP.sql.gz"

echo "[1/4] Dump MariaDB..."
docker compose exec -T db sh -c 'exec mariadb-dump -uroot -p"$MARIADB_ROOT_PASSWORD" \
  --single-transaction --quick --routines --triggers --events "$MARIADB_DATABASE"' \
  | gzip > "$FILE"

if [ -n "${AGE_RECIPIENT:-}" ]; then
  echo "[2/4] Mã hoá bằng age..."
  age -r "$AGE_RECIPIENT" -o "$FILE.age" "$FILE"
  rm -f "$FILE"
  FILE="$FILE.age"
else
  echo "[2/4] Bỏ qua mã hoá (chưa đặt AGE_RECIPIENT)"
fi

if [ -n "${RCLONE_REMOTE:-}" ]; then
  echo "[3/4] Upload lên $RCLONE_REMOTE ..."
  rclone copy "$FILE" "$RCLONE_REMOTE"
else
  echo "[3/4] Bỏ qua upload (chưa đặt RCLONE_REMOTE)"
fi

echo "[4/4] Dọn bản cũ hơn $KEEP_DAYS ngày..."
find "$BACKUP_DIR" -name 'tui-bong-*.sql.gz*' -mtime +"$KEEP_DAYS" -delete

SIZE=$(du -h "$FILE" | cut -f1)
echo "Xong: $FILE ($SIZE)"

if [ -n "${BACKUP_PING_URL:-}" ]; then
  curl -fsS -m 10 "$BACKUP_PING_URL" > /dev/null || true
fi
