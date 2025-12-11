#!/bin/bash

echo "Testing webhook endpoint..."
echo ""

curl -X POST http://localhost:3000/webhook \
  -H "Content-Type: application/json" \
  -d @examples/webhook-payload.json \
  -v

echo ""
echo ""
echo "Done! Check the server logs and GitHub Actions tab to verify the workflow was triggered."
