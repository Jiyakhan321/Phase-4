#!/bin/bash

# Script to deploy the Todo Chatbot application locally using Minikube and Helm

set -e  # Exit on any error

echo "🚀 Starting local deployment of Todo Chatbot..."

# Check if minikube is running
if ! minikube status &>/dev/null; then
    echo "❌ Minikube is not running. Please start minikube first:"
    echo "   minikube start"
    exit 1
fi

# Check if helm is installed
if ! command -v helm &>/dev/null; then
    echo "❌ Helm is not installed. Please install Helm 3.x first."
    exit 1
fi

# Check if kubectl is installed
if ! command -v kubectl &>/dev/null; then
    echo "❌ kubectl is not installed. Please install kubectl first."
    exit 1
fi

# Set Docker environment to use minikube's Docker daemon
echo "🐳 Setting Docker environment to use minikube..."
eval $(minikube docker-env)

# Build frontend image
echo "🏗️  Building frontend Docker image..."
docker build -t todo-frontend ../../frontend/ --no-cache

# Build backend image
echo "🏗️  Building backend Docker image..."
docker build -t todo-backend ../../backend/ --no-cache

# Add Bitnami repository
echo "📦 Adding Bitnami repository..."
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update

# Install the chart
echo "🚢 Installing Todo Chatbot Helm chart..."
helm upgrade --install todo-chatbot . -f values-local.yaml

echo "✅ Todo Chatbot installation completed!"

echo ""
echo "📋 To access the services, run:"
echo "   Frontend: minikube service todo-chatbot-frontend-service --url"
echo "   Backend:  minikube service todo-chatbot-backend-service --url"
echo "   DB:       minikube service todo-chatbot-postgresql --url"
echo ""
echo "🔍 To check the status of your deployment:"
echo "   kubectl get pods"
echo "   kubectl get services"
echo "   helm status todo-chatbot"
echo ""
echo "🧹 To clean up when done:"
echo "   helm uninstall todo-chatbot"