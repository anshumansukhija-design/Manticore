#!/usr/bin/env bash

set -euo pipefail

SOURCE="${1:-HEAD}"

git rev-parse --verify "$SOURCE^{tree}" >/dev/null

test -z "$(git ls-tree -r --name-only "$SOURCE" -- .env)"

SUFFIX="$(date +%s)-$$-$RANDOM"
WORKSPACE="manticore-verify-source-$SUFFIX"
MONGO="manticore-verify-mongo-$SUFFIX"
NODE_IMAGE="node:24-bookworm"
MONGO_IMAGE="mongo:8.0"

URI='mongodb://127.0.0.1:27017/manticore_test?directConnection=true'

cleanup() {
  docker rm -f "$MONGO" >/dev/null 2>&1 || true
  docker volume rm "$WORKSPACE" >/dev/null 2>&1 || true
}

trap cleanup EXIT

echo "===== VERIFY CONTAINER RUNTIME ====="

docker image inspect "$NODE_IMAGE" >/dev/null 2>&1 ||
  docker pull "$NODE_IMAGE"

docker image inspect "$MONGO_IMAGE" >/dev/null 2>&1 ||
  docker pull "$MONGO_IMAGE"

docker run --rm --network none "$NODE_IMAGE" node --version

echo "===== PREPARE TEMPORARY SOURCE VOLUME ====="

docker volume create "$WORKSPACE"

git archive "$SOURCE" |
  docker run --rm -i \
    --mount "type=volume,source=$WORKSPACE,target=/app" \
    --workdir /app \
    "$NODE_IMAGE" \
    bash -euc '
      tar -xf - -C /app
      test ! -e /app/.env
      npm ci --include=dev
    '

start_mongo() {
  docker run -d \
    --name "$MONGO" \
    --network none \
    --tmpfs /data/db \
    "$MONGO_IMAGE" \
    mongod \
    --bind_ip 127.0.0.1 \
    --port 27017 \
    --replSet rs0 \
    --oplogSize 32

  ready() {
    local query="$1"

    for attempt in $(seq 1 40); do
      if docker exec "$MONGO" \
        mongosh --quiet \
        --host 127.0.0.1 \
        --eval "$query" >/dev/null 2>&1; then
        return 0
      fi
      sleep 2
    done

    docker logs "$MONGO"
    return 1
  }

  ready 'quit(db.adminCommand({ping:1}).ok === 1 ? 0 : 1)'

  docker exec "$MONGO" \
    mongosh --quiet \
    --host 127.0.0.1 \
    --eval 'if (!rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27017"}]}).ok) quit(1)'

  ready 'quit(db.hello().isWritablePrimary ? 0 : 1)'
}

echo "===== STANDARD ISOLATED MONGODB TESTS ====="

start_mongo

docker run --rm \
  --network "container:$MONGO" \
  --mount "type=volume,source=$WORKSPACE,target=/app" \
  --workdir /app \
  -e NODE_ENV=test \
  -e MANTICORE_SELLER_APPLICATION_TEST_UI=0 \
  -e "MONGODB_URI=$URI" \
  "$NODE_IMAGE" \
  npm run test:integration

docker rm -f "$MONGO"

echo "===== POSITIVE SELLER WORKSPACE TESTS ====="

start_mongo

docker run --rm \
  --network "container:$MONGO" \
  --mount "type=volume,source=$WORKSPACE,target=/app" \
  --workdir /app \
  -e NODE_ENV=development \
  -e MANTICORE_SELLER_APPLICATION_TEST_UI=1 \
  -e MANTICORE_REQUIRE_POSITIVE_SELLER_WORKSPACE=1 \
  -e "MONGODB_URI=$URI" \
  "$NODE_IMAGE" \
  node \
  --conditions=react-server \
  --env-file=.env.example \
  --import=tsx \
  --test \
  --test-concurrency=1 \
  --test-name-pattern='isolated workspace binds synthetic fixtures|governed authority orders persisted|private seller workspace preserves ownership' \
  src/lib/server/services/seller-verification-workflow.integration.test.ts \
  src/lib/server/services/governed-authority-service.integration.test.ts \
  src/lib/server/services/seller-draft-workspace.integration.test.ts

echo "===== ALL ISOLATED DATABASE TESTS PASSED ====="
