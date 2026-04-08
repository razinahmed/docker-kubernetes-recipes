<div align="center">

<img src="https://placehold.co/900x250/0d1117/58a6ff?text=Docker+%26+Kubernetes+Recipes&font=montserrat" alt="Docker & Kubernetes Recipes Banner" width="100%" />

# Docker & Kubernetes Recipes

**Production-ready Docker Compose stacks and Kubernetes manifests — CI/CD pipelines, Helm charts, multi-stage builds, health checks, and deployment patterns for modern cloud-native applications**

[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)](https://kubernetes.io/)
[![Helm](https://img.shields.io/badge/Helm-0F1689?style=for-the-badge&logo=helm&logoColor=white)](https://helm.sh/)
[![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=github-actions&logoColor=white)](https://github.com/features/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

[Features](#-features) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started) · [Project Structure](#-project-structure) · [Usage](#-usage) · [Contributing](#-contributing) · [License](#-license)

</div>

---

## Overview

A curated collection of production-tested Docker and Kubernetes recipes designed for real-world cloud-native deployments. Each recipe follows industry best practices for security, performance, and maintainability — ready to plug into your DevOps pipeline.

## Features

| Feature | Description |
|---------|-------------|
| **Multi-stage Dockerfiles** | Optimized, minimal images with build and runtime separation |
| **K8s Deployments & StatefulSets** | Battle-tested manifests for stateless and stateful workloads |
| **MySQL/Nginx Manifests** | Ready-to-deploy configurations for common infrastructure services |
| **CI/CD Pipeline** | GitHub Actions workflows for automated build, test, and deploy |
| **Distroless Containers** | Ultra-secure base images with minimal attack surface |
| **Health Checks** | Liveness, readiness, and startup probes for reliable orchestration |

## Tech Stack

<div align="center">

| Technology | Purpose |
|:----------:|:-------:|
| ![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white) | Containerization |
| ![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=flat-square&logo=kubernetes&logoColor=white) | Orchestration |
| ![Helm](https://img.shields.io/badge/Helm-0F1689?style=flat-square&logo=helm&logoColor=white) | Package Management |
| ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=github-actions&logoColor=white) | CI/CD |
| ![Make](https://img.shields.io/badge/Make-427819?style=flat-square&logo=gnu&logoColor=white) | Build Automation |

</div>

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) >= 20.10
- [kubectl](https://kubernetes.io/docs/tasks/tools/) >= 1.25
- [Helm](https://helm.sh/docs/intro/install/) >= 3.10
- [Make](https://www.gnu.org/software/make/) >= 4.0

### Installation

```bash
# Clone the repository
git clone https://github.com/razinahmed/docker-kubernetes-recipes.git
cd docker-kubernetes-recipes

# Build all Docker images
make build

# Deploy to local Kubernetes cluster
make deploy
```

### Quickstart

```bash
# Run a specific Docker Compose stack
docker compose -f stacks/nginx/docker-compose.yml up -d

# Apply Kubernetes manifests
kubectl apply -f k8s/deployments/

# Install a Helm chart
helm install my-app charts/app/ --values charts/app/values.yaml
```

## Project Structure

```
docker-kubernetes-recipes/
├── dockerfiles/
│   ├── multi-stage/          # Multi-stage build examples
│   ├── distroless/           # Distroless container images
│   └── healthcheck/          # Health check patterns
├── k8s/
│   ├── deployments/          # Deployment manifests
│   ├── statefulsets/         # StatefulSet manifests
│   ├── services/             # Service definitions
│   └── configmaps/           # ConfigMaps and Secrets
├── charts/
│   └── app/                  # Helm chart templates
├── stacks/
│   ├── nginx/                # Nginx reverse proxy stack
│   └── mysql/                # MySQL database stack
├── .github/
│   └── workflows/            # CI/CD pipeline definitions
├── Makefile                  # Build and deploy automation
└── README.md
```

## Usage

### Building Multi-stage Images

```bash
# Build an optimized production image
docker build -f dockerfiles/multi-stage/Dockerfile -t app:prod .

# Build with distroless base
docker build -f dockerfiles/distroless/Dockerfile -t app:secure .
```

### Deploying to Kubernetes

```bash
# Create namespace
kubectl create namespace production

# Deploy with health checks
kubectl apply -f k8s/deployments/app-deployment.yaml -n production

# Verify rollout status
kubectl rollout status deployment/app -n production
```

### Helm Chart Deployment

```bash
# Lint the chart
helm lint charts/app/

# Dry run
helm install my-app charts/app/ --dry-run --debug

# Install with custom values
helm install my-app charts/app/ --set replicaCount=3
```

### CI/CD Pipeline

The included GitHub Actions workflow automates:

1. **Build** — Multi-stage Docker image build
2. **Test** — Container structure tests
3. **Scan** — Security vulnerability scanning
4. **Push** — Push to container registry
5. **Deploy** — Rolling update to Kubernetes cluster

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-recipe`)
3. Commit your changes (`git commit -m 'feat: add new recipe'`)
4. Push to the branch (`git push origin feature/new-recipe`)
5. Open a Pull Request

Please ensure your recipes follow the existing patterns and include appropriate documentation.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with passion by [Razin Ahmed](https://github.com/razinahmed)**

`Docker` · `Kubernetes` · `DevOps` · `Cloud Native` · `Containerization` · `CI/CD` · `Helm Charts` · `K8s Manifests`

</div>
