#!/usr/bin/env bash

echo "Environment: production"

PROJECT_NAME=$1
LOBBYGOW_API_KEY=$2
CURRENT_TIME=$(date +%F-%H-%M-%S)

BACKUPS_PATH="/var/backups/$PROJECT_NAME"

DATABASE_PATH="/var/www/$PROJECT_NAME/sqlite.db"
DATABASE_BACKUP_PATH="$BACKUPS_PATH/$CURRENT_TIME.sqlite.backup"

JOBS_PATH="/var/www/$PROJECT_NAME/jobs.db"
JOBS_BACKUP_PATH="$BACKUPS_PATH/$CURRENT_TIME.jobs.backup"

INTEREST_MODEL_PATH="/var/www/$PROJECT_NAME/interest-model.db"
INTEREST_MODEL_BACKUP_PATH="$BACKUPS_PATH/$CURRENT_TIME.interest-model.backup"

trap 'catch $? $LINENO' ERR

catch() {
  http --ignore-stdin POST https://lobbygow.bgord.space/api/notification-send \
    kind="error" \
    subject="[$PROJECT_NAME] production server backup error" \
    content="Error occurred on $2 with status code $1" \
    api-key:"$LOBBYGOW_API_KEY"
  exit 1
}

echo "Creating a database backup: $DATABASE_PATH"
sqlite3 "$DATABASE_PATH" ".backup $DATABASE_BACKUP_PATH"
echo "Database backup created to: $DATABASE_BACKUP_PATH"

tar -czf "$DATABASE_BACKUP_PATH.tar.gz" "$DATABASE_BACKUP_PATH"
echo "Database backup compressed"
rm "$DATABASE_BACKUP_PATH"

echo "Creating a jobs backup: $JOBS_PATH"
sqlite3 "$JOBS_PATH" ".backup $JOBS_BACKUP_PATH"
echo "Jobs backup created to: $JOBS_BACKUP_PATH"

tar -czf "$JOBS_BACKUP_PATH.tar.gz" "$JOBS_BACKUP_PATH"
echo "Jobs backup compressed"
rm "$JOBS_BACKUP_PATH"

echo "Creating an interest model backup: $INTEREST_MODEL_PATH"
sqlite3 "$INTEREST_MODEL_PATH" ".backup $INTEREST_MODEL_BACKUP_PATH"
echo "Interest model backup created to: $INTEREST_MODEL_BACKUP_PATH"

tar -czf "$INTEREST_MODEL_BACKUP_PATH.tar.gz" "$INTEREST_MODEL_BACKUP_PATH"
echo "Interest model backup compressed"
rm "$INTEREST_MODEL_BACKUP_PATH"

find "$BACKUPS_PATH" -mtime +7 -exec rm {} \;
echo "Backups older than 7 days deleted"

touch "$BACKUPS_PATH/last-success.stamp"
