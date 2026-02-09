# PowerShell script to deploy the Todo Chatbot application locally using Minikube and Helm

Write-Host "🚀 Starting local deployment of Todo Chatbot..." -ForegroundColor Green

# Check if minikube is running
try {
    minikube status *>$null
    Write-Host "✅ Minikube is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Minikube is not running. Please start minikube first:" -ForegroundColor Red
    Write-Host "   minikube start" -ForegroundColor Yellow
    exit 1
}

# Check if helm is installed
try {
    helm version *>$null
    Write-Host "✅ Helm is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Helm is not installed. Please install Helm 3.x first." -ForegroundColor Red
    exit 1
}

# Check if kubectl is installed
try {
    kubectl version --client *>$null
    Write-Host "✅ kubectl is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ kubectl is not installed. Please install kubectl first." -ForegroundColor Red
    exit 1
}

# Set Docker environment to use minikube's Docker daemon
Write-Host "🐳 Setting Docker environment to use minikube..." -ForegroundColor Cyan
& minikube docker-env | Invoke-Expression

# Build frontend image
Write-Host "🏗️  Building frontend Docker image..." -ForegroundColor Cyan
docker build -t todo-frontend ..\..\frontend\ --no-cache

# Build backend image
Write-Host "🏗️  Building backend Docker image..." -ForegroundColor Cyan
docker build -t todo-backend ..\..\backend\ --no-cache

# Add Bitnami repository
Write-Host "📦 Adding Bitnami repository..." -ForegroundColor Cyan
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update

# Install the chart
Write-Host "🚢 Installing Todo Chatbot Helm chart..." -ForegroundColor Cyan
helm upgrade --install todo-chatbot . -f values-local.yaml

Write-Host "✅ Todo Chatbot installation completed!" -ForegroundColor Green

Write-Host "`n📋 To access the services, run:" -ForegroundColor Yellow
Write-Host "   Frontend: minikube service todo-chatbot-frontend-service --url"
Write-Host "   Backend:  minikube service todo-chatbot-backend-service --url"
Write-Host "   DB:       minikube service todo-chatbot-postgresql --url"
Write-Host ""
Write-Host "🔍 To check the status of your deployment:" -ForegroundColor Yellow
Write-Host "   kubectl get pods"
Write-Host "   kubectl get services"
Write-Host "   helm status todo-chatbot"
Write-Host ""
Write-Host "🧹 To clean up when done:" -ForegroundColor Yellow
Write-Host "   helm uninstall todo-chatbot"