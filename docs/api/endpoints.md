# Docker & Kubernetes Recipes API

## Container Management Endpoints

### `GET /api/v1/containers`
List all running containers managed by the recipes engine.

**Response 200:**
```json
{
  "containers": [
    { "id": "abc123", "image": "nginx:latest", "status": "running", "ports": ["80:80"] }
  ]
}
```

### `POST /api/v1/containers/build`
Trigger a Docker image build from a named recipe.

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `recipe` | string | yes | Recipe name from the catalog |
| `tag` | string | no | Custom image tag (default: `latest`) |
| `buildArgs` | object | no | Key-value build arguments |

**Response 202:** `{ "buildId": "b-9f3a", "status": "queued" }`

### `GET /api/v1/containers/build/:buildId`
Poll build status. Returns `queued`, `building`, `success`, or `failed`.

## Kubernetes Cluster Endpoints

### `POST /api/v1/k8s/deploy`
Apply a deployment manifest to the connected cluster.

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `manifest` | object | yes | Full Kubernetes Deployment spec |
| `namespace` | string | no | Target namespace (default: `default`) |
| `dryRun` | boolean | no | Validate without applying |

**Response 200:** `{ "deployment": "app", "replicas": 3, "status": "rolled-out" }`

### `GET /api/v1/k8s/services`
List all services and their cluster IPs in the target namespace.

### `GET /api/v1/k8s/pods`
Return pod status for a given label selector. Query params: `namespace`, `labelSelector`.

### `GET /api/v1/health`
Liveness probe. Returns `{ "status": "ok" }` with a 200 when the API server is healthy.

### `GET /api/v1/metrics`
Prometheus-compatible metrics scrape endpoint. Requires `Authorization: Bearer <admin-token>`.

## Authentication
All mutating endpoints require a valid JWT in the `Authorization` header. Read-only endpoints under `/health` and `/metrics` use token-based admin auth or are public.
