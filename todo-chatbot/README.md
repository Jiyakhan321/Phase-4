# Todo Chatbot Helm Chart

This Helm chart deploys the full-stack Todo Chatbot application with frontend, backend, and PostgreSQL database.

## Prerequisites

- Kubernetes cluster (Minikube, Kind, or cloud-based)
- Helm 3.x
- kubectl

## Quick Start

### 1. Add the Bitnami repository (required for PostgreSQL dependency):

```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
```

### 2. Install the chart:

```bash
# From the todo-chatbot directory
helm install todo-chatbot .
```

### 3. Or install with custom values:

```bash
helm install todo-chatbot . -f values.yaml
```

### 4. Check the status:

```bash
helm status todo-chatbot
```

### 5. Access the services:

```bash
# Get frontend service URL
minikube service todo-chatbot-frontend-service --url

# Get backend service URL
minikube service todo-chatbot-backend-service --url
```

## Configuration

The following table lists the configurable parameters of the todo-chatbot chart and their default values.

| Parameter | Description | Default |
|-----------|-------------|---------|
| `frontend.replicaCount` | Number of frontend pods | `1` |
| `frontend.image.repository` | Frontend image repository | `"todo-frontend"` |
| `frontend.image.tag` | Frontend image tag | `"latest"` |
| `frontend.service.port` | Frontend service port | `3000` |
| `backend.replicaCount` | Number of backend pods | `1` |
| `backend.image.repository` | Backend image repository | `"todo-backend"` |
| `backend.image.tag` | Backend image tag | `"latest"` |
| `backend.service.port` | Backend service port | `8000` |
| `postgresql.enabled` | Enable PostgreSQL dependency | `true` |

## Values File Example

Create a custom `values.yaml` file to override default values:

```yaml
frontend:
  image:
    repository: your-registry/todo-frontend
    tag: v1.0.0
  service:
    port: 3000

backend:
  image:
    repository: your-registry/todo-backend
    tag: v1.0.0
  service:
    port: 8000
  env:
    JWT_SECRET_KEY: "your-secure-jwt-key"
    DATABASE_URL: "postgresql://postgres:password@todo-chatbot-postgresql:5432/todo_db"

postgresql:
  auth:
    postgresPassword: "your-secure-password"
    database: "todo_db"
```

## Alternative: Direct Kubernetes Manifests

If you prefer to deploy without Helm, you can generate the Kubernetes manifests:

```bash
helm template todo-chatbot . > todo-chatbot-manifests.yaml
kubectl apply -f todo-chatbot-manifests.yaml
```

## Uninstalling the Chart

To uninstall/delete the `todo-chatbot` release:

```bash
helm delete todo-chatbot
```

This removes all the Kubernetes components associated with the chart and deletes the release.

## Local Development Notes

For local development with Minikube:

1. Make sure Minikube is running:
   ```bash
   minikube start
   ```

2. Build your frontend and backend Docker images and load them into Minikube:
   ```bash
   eval $(minikube docker-env)
   docker build -t todo-frontend ../frontend/ .
   docker build -t todo-backend ../backend/ .
   ```

3. Install the chart with imagePullPolicy=Never:
   ```bash
   helm install todo-chatbot . --set frontend.image.pullPolicy=Never --set backend.image.pullPolicy=Never
   ```