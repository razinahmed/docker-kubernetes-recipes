# System Architecture -- Docker & Kubernetes Recipes

## Overview
This project provides a catalog-driven engine for building Docker images and deploying them to Kubernetes clusters. An API server exposes endpoints for container management, while a background worker handles image builds and deployment rollouts.

## High-Level Components

### 1. API Server (Node.js / Express)
- Receives HTTP requests for builds, deployments, and status queries.
- Validates input against JSON schemas before dispatching work.
- Serves the health and Prometheus metrics endpoints.

### 2. Build Worker
- Pulls recipe definitions (Dockerfiles plus config) from the catalog directory.
- Invokes `docker buildx` to produce multi-platform images.
- Pushes built images to the configured container registry (Docker Hub, GHCR, or ECR).
- Reports build status back through a shared Redis pub/sub channel.

### 3. Kubernetes Deployer
- Connects to the target cluster using a kubeconfig or in-cluster service account.
- Applies Deployment, Service, and ConfigMap manifests generated from recipe templates.
- Watches rollout status and performs automatic rollback on failure via `kubectl rollout undo`.

### 4. Recipe Catalog
- Each recipe is a directory containing a `Dockerfile`, `compose.yaml`, and `k8s/` manifests.
- A `recipe.json` metadata file declares build args, default replicas, resource limits, and health-check paths.

## Data Flow
1. Client sends `POST /api/v1/containers/build` with a recipe name.
2. API server enqueues a build job in Redis.
3. Build Worker dequeues the job, runs `docker buildx build`, and pushes the image.
4. On success, the Deployer applies the corresponding Kubernetes manifests.
5. The Deployer watches pod readiness and updates the job status to `deployed`.

## Infrastructure Diagram
```
Client --> [API Server :3000]
               |
          [Redis Queue]
               |
        [Build Worker] --> [Container Registry]
               |
        [K8s Deployer] --> [Kubernetes Cluster]
                              |-- Deployment
                              |-- Service (ClusterIP / LoadBalancer)
                              |-- ConfigMap
```

## Scaling Strategy
- The API server runs behind an Nginx ingress with horizontal pod autoscaling (HPA) based on CPU utilization.
- Build Workers scale independently; each worker claims jobs from Redis using `BRPOP`, so adding workers increases throughput linearly.
- Kubernetes Deployments created by the engine use HPA by default, with configurable min/max replicas per recipe.

## Configuration
| Variable | Default | Description |
|----------|---------|-------------|
| `REGISTRY_URL` | `ghcr.io` | Target container registry |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection string |
| `KUBECONFIG` | `~/.kube/config` | Path to kubeconfig file |
| `BUILD_TIMEOUT` | `300` | Max build duration in seconds |
| `DEFAULT_REPLICAS` | `2` | Default pod replicas per deployment |

## Failure Handling
- Build failures are retried up to 3 times with exponential backoff.
- Deployment rollouts that exceed the progress deadline trigger an automatic `rollout undo`.
- The health endpoint returns 503 when Redis is unreachable, allowing load balancers to reroute traffic.
