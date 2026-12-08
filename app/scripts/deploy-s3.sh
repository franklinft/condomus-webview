#!/usr/bin/env bash

set -euo pipefail

BUCKET_NAME="${1:-${S3_BUCKET:-condomus-s3-dev}}"
AWS_PROFILE="${AWS_PROFILE:-condomus-dev}"
AWS_REGION="${AWS_REGION:-us-east-1}"
CLOUDFRONT_DISTRIBUTION_ID="${CLOUDFRONT_DISTRIBUTION_ID:-EDCLT1M8N6N03}"

if [[ -z "$BUCKET_NAME" ]]; then
  echo "Uso: npm run deploy:s3 -- NOME_DO_BUCKET" >&2
  echo "Ou defina S3_BUCKET antes de executar." >&2
  exit 1
fi

if ! command -v aws >/dev/null 2>&1; then
  echo "AWS CLI não encontrada." >&2
  exit 1
fi

echo "Validando credenciais AWS..."
aws sts get-caller-identity \
  --profile "$AWS_PROFILE" \
  --region "$AWS_REGION" \
  >/dev/null

echo "Gerando build estático..."
NEXT_PUBLIC_API_URL="${NEXT_PUBLIC_API_URL:-https://api.condommus.com.br}" \
NEXT_PUBLIC_USE_MOCKS=false \
npm run build:frontend

echo "Publicando out/ em s3://$BUCKET_NAME..."
aws s3 sync out/ "s3://$BUCKET_NAME/" \
  --delete \
  --profile "$AWS_PROFILE" \
  --region "$AWS_REGION"

echo "Invalidando cache do CloudFront ($CLOUDFRONT_DISTRIBUTION_ID)..."
INVALIDATION_ID="$(
  aws cloudfront create-invalidation \
    --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
    --paths "/*" \
    --profile "$AWS_PROFILE" \
    --query 'Invalidation.Id' \
    --output text
)"

echo "Frontend publicado com sucesso."
echo "Website: http://$BUCKET_NAME.s3-website-$AWS_REGION.amazonaws.com"
echo "Invalidação CloudFront criada: $INVALIDATION_ID"
