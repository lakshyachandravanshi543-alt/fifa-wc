#!/usr/bin/env bash
# =============================================================================
# deploy.sh – One-shot Google Cloud Run deployment script for OmniSphere
#
# Usage:
#   chmod +x deploy.sh
#   ./deploy.sh [PROJECT_ID] [REGION] [SERVICE_NAME]
#
# Examples:
#   ./deploy.sh my-gcp-project us-central1 omnisphere-fifa-wc
#   ./deploy.sh my-gcp-project asia-south1 omnisphere-fifa-wc
#
# Prerequisites:
#   - gcloud CLI installed and authenticated (gcloud auth login)
#   - Docker installed and running
#   - Artifact Registry API enabled
#   - Cloud Run API enabled
# =============================================================================

set -euo pipefail

# ── Configuration ─────────────────────────────────────────────────────────────
PROJECT_ID="${1:-$(gcloud config get-value project 2>/dev/null)}"
REGION="${2:-us-central1}"
SERVICE_NAME="${3:-omnisphere-fifa-wc}"
REPO_NAME="omnisphere"
IMAGE_NAME="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO_NAME}/${SERVICE_NAME}"
PORT=8080

# ── Colors ────────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'

log_info()    { echo -e "${CYAN}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[✓]${NC} $1"; }
log_warn()    { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error()   { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# ── Validation ────────────────────────────────────────────────────────────────
[[ -z "$PROJECT_ID" ]] && log_error "PROJECT_ID is required. Pass as first argument or set gcloud default project."

echo ""
echo "=========================================="
echo "  OmniSphere – Cloud Run Deployment"
echo "=========================================="
echo "  Project:  $PROJECT_ID"
echo "  Region:   $REGION"
echo "  Service:  $SERVICE_NAME"
echo "  Image:    $IMAGE_NAME"
echo "  Port:     $PORT"
echo "=========================================="
echo ""

# ── Step 1: Set GCP project ───────────────────────────────────────────────────
log_info "Setting GCP project to: $PROJECT_ID"
gcloud config set project "$PROJECT_ID"

# ── Step 2: Enable required APIs ─────────────────────────────────────────────
log_info "Enabling required GCP APIs..."
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  --quiet
log_success "APIs enabled."

# ── Step 3: Create Artifact Registry repository (idempotent) ─────────────────
log_info "Creating Artifact Registry repository: ${REPO_NAME}..."
gcloud artifacts repositories create "$REPO_NAME" \
  --repository-format=docker \
  --location="$REGION" \
  --description="OmniSphere FIFA WC 2026 container images" \
  --quiet 2>/dev/null || log_warn "Repository '$REPO_NAME' already exists – skipping."

# ── Step 4: Configure Docker for Artifact Registry ────────────────────────────
log_info "Configuring Docker for Artifact Registry..."
gcloud auth configure-docker "${REGION}-docker.pkg.dev" --quiet
log_success "Docker configured."

# ── Step 5: Run tests before building ────────────────────────────────────────
log_info "Running unit tests (69 tests required to pass)..."
npm test
log_success "All tests passed."

# ── Step 6: Build Docker image ────────────────────────────────────────────────
SHORT_SHA=$(git rev-parse --short HEAD 2>/dev/null || echo "local-$(date +%s)")
log_info "Building Docker image (tag: ${SHORT_SHA})..."
docker build \
  --tag "${IMAGE_NAME}:${SHORT_SHA}" \
  --tag "${IMAGE_NAME}:latest" \
  --platform linux/amd64 \
  .
log_success "Docker image built."

# ── Step 7: Push image to Artifact Registry ───────────────────────────────────
log_info "Pushing image to Artifact Registry..."
docker push "${IMAGE_NAME}:${SHORT_SHA}"
docker push "${IMAGE_NAME}:latest"
log_success "Image pushed: ${IMAGE_NAME}:${SHORT_SHA}"

# ── Step 8: Deploy to Cloud Run ───────────────────────────────────────────────
log_info "Deploying to Cloud Run..."
gcloud run deploy "$SERVICE_NAME" \
  --image="${IMAGE_NAME}:${SHORT_SHA}" \
  --region="$REGION" \
  --platform=managed \
  --allow-unauthenticated \
  --port="$PORT" \
  --min-instances=0 \
  --max-instances=10 \
  --cpu=1 \
  --memory=512Mi \
  --timeout=30s \
  --concurrency=100 \
  --set-env-vars="NODE_ENV=production" \
  --labels="app=${SERVICE_NAME},env=production,team=fifa-wc-2026" \
  --quiet

# ── Step 9: Get service URL ────────────────────────────────────────────────────
SERVICE_URL=$(gcloud run services describe "$SERVICE_NAME" \
  --region="$REGION" \
  --format="value(status.url)")

echo ""
echo "=========================================="
echo -e "  ${GREEN}✓ Deployment Successful!${NC}"
echo "=========================================="
echo "  Service URL: ${SERVICE_URL}"
echo "  Health:      ${SERVICE_URL}/healthz"
echo "=========================================="
echo ""

log_success "OmniSphere is live at: ${SERVICE_URL}"
