#!/usr/bin/env sh
set -eu

# Seeds local/CI configuration secrets into HashiCorp Vault KV v2.
# Usage:
#   VAULT_ADDR=http://localhost:8200 VAULT_TOKEN=<token> ./infra/vault/seed-secrets.sh

VAULT_ADDR="${VAULT_ADDR:-http://127.0.0.1:8200}"
VAULT_TOKEN="${VAULT_TOKEN:?VAULT_TOKEN environment variable is required}"

echo "Seeding Trycore EVM secrets into Vault at ${VAULT_ADDR}..."

curl -sSf -X POST \
  -H "X-Vault-Token: ${VAULT_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "MONGODB_URI": "mongodb://mongodb:27017/trycore_evm",
      "EVM_SERVICE_HOST": "evm-service",
      "EVM_SERVICE_PORT": "4001",
      "CORS_ORIGIN": "http://localhost:8081"
    }
  }' \
  "${VAULT_ADDR}/v1/secret/data/trycore-evm" > /dev/null

echo "Secrets successfully stored under secret/trycore-evm."
