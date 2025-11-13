# Deployment Guide

## Prerequisites

- AWS Account with appropriate permissions
- Terraform >= 1.0
- kubectl configured for EKS (if using Kubernetes)
- Docker installed
- Node.js 18+ and npm

## Infrastructure Setup (AWS)

### 1. Initialize Terraform

```bash
cd infra/terraform
terraform init
```

### 2. Create terraform.tfvars

```hcl
aws_region = "us-east-1"
db_instance_class = "db.t3.small"
db_username = "postgres"
db_password = "your-secure-password"
redis_node_type = "cache.t3.small"
s3_bucket_name = "littlebigstore-media-prod"
```

### 3. Plan and Apply

```bash
terraform plan
terraform apply
```

This will create:
- VPC with public/private subnets
- RDS PostgreSQL instance
- ElastiCache Redis cluster
- S3 bucket for media
- CloudFront distribution
- ECS cluster (or EKS if configured)

### 4. Get Outputs

```bash
terraform output
```

Note down:
- RDS endpoint
- Redis endpoint
- S3 bucket name
- CloudFront domain

## Database Setup

### 1. Connect to RDS

```bash
psql -h <rds-endpoint> -U postgres -d littlebigstore
```

### 2. Run Migrations

```bash
cd services/api-gateway
DATABASE_URL="postgresql://postgres:password@<rds-endpoint>:5432/littlebigstore" npm run migrate
```

### 3. Seed Data

```bash
cd tools/scripts
DATABASE_URL="postgresql://postgres:password@<rds-endpoint>:5432/littlebigstore" npm run seed
```

## Backend API Deployment

### Option 1: ECS (Recommended for simplicity)

#### 1. Build and Push Docker Image

```bash
cd services/api-gateway
docker build -t littlebigstore-api:latest .
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
docker tag littlebigstore-api:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/littlebigstore-api:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/littlebigstore-api:latest
```

#### 2. Create ECS Task Definition

Create `infra/ecs/task-definition.json`:

```json
{
  "family": "littlebigstore-api",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "containerDefinitions": [
    {
      "name": "api-gateway",
      "image": "<account-id>.dkr.ecr.us-east-1.amazonaws.com/littlebigstore-api:latest",
      "portMappings": [
        {
          "containerPort": 3001,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "secrets": [
        {
          "name": "DATABASE_URL",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:<account-id>:secret:littlebigstore/db-url"
        }
      ]
    }
  ]
}
```

#### 3. Create ECS Service

```bash
aws ecs create-service \
  --cluster littlebigstore-cluster \
  --service-name api-gateway \
  --task-definition littlebigstore-api \
  --desired-count 3 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=ENABLED}"
```

### Option 2: Kubernetes (EKS)

#### 1. Create EKS Cluster

```bash
eksctl create cluster \
  --name littlebigstore-cluster \
  --region us-east-1 \
  --node-type t3.medium \
  --nodes 3
```

#### 2. Apply Kubernetes Manifests

```bash
kubectl apply -f infra/k8s/
```

#### 3. Create Secrets

```bash
kubectl create secret generic db-credentials \
  --from-literal=url="postgresql://postgres:password@<rds-endpoint>:5432/littlebigstore"

kubectl create secret generic redis-credentials \
  --from-literal=url="redis://<redis-endpoint>:6379"

kubectl create secret generic app-secrets \
  --from-literal=jwt-secret="your-jwt-secret"
```

## Frontend Deployment

### 1. Build Next.js App

```bash
cd apps/web-next
npm run build
```

### 2. Deploy to Vercel (Recommended)

```bash
npm i -g vercel
vercel --prod
```

Or connect your GitHub repo to Vercel for automatic deployments.

### 3. Deploy to AWS (Alternative)

#### Using S3 + CloudFront

```bash
cd apps/web-next
npm run build
aws s3 sync .next/static s3://<bucket-name>/static
aws s3 sync public s3://<bucket-name>/public
aws cloudfront create-invalidation --distribution-id <distribution-id> --paths "/*"
```

## Environment Variables

Set these in your deployment platform:

**Backend:**
```
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=your-secret
RAZORPAY_KEY_ID=your-key
RAZORPAY_KEY_SECRET=your-secret
NEXT_PUBLIC_API_URL=https://api.littlebigstore.com
```

**Frontend:**
```
NEXT_PUBLIC_API_URL=https://api.littlebigstore.com
```

## CI/CD Setup

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-api:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build and push Docker image
        run: |
          docker build -t littlebigstore-api:${{ github.sha }} .
          # Push to ECR
      - name: Deploy to ECS
        run: |
          aws ecs update-service --cluster littlebigstore-cluster --service api-gateway --force-new-deployment

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

## Monitoring Setup

### 1. CloudWatch Logs

ECS/Kubernetes automatically sends logs to CloudWatch.

### 2. Prometheus + Grafana

Deploy Prometheus and Grafana:

```bash
kubectl apply -f infra/monitoring/prometheus.yaml
kubectl apply -f infra/monitoring/grafana.yaml
```

### 3. Sentry

Add Sentry DSN to environment variables:

```
SENTRY_DSN=https://xxx@sentry.io/xxx
```

## Health Checks

- API Health: `GET /health`
- Database: Check RDS status in AWS Console
- Redis: Check ElastiCache status in AWS Console

## Scaling

### Auto Scaling (ECS)

```bash
aws application-autoscaling register-scalable-target \
  --service-namespace ecs \
  --resource-id service/littlebigstore-cluster/api-gateway \
  --scalable-dimension ecs:service:DesiredCount \
  --min-capacity 3 \
  --max-capacity 10
```

### Auto Scaling (Kubernetes)

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-gateway-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-gateway
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

## Backup Strategy

### Database Backups

RDS automated backups are enabled (7-day retention). For manual backups:

```bash
aws rds create-db-snapshot \
  --db-instance-identifier littlebigstore-db \
  --db-snapshot-identifier littlebigstore-manual-$(date +%Y%m%d)
```

### S3 Backups

Enable versioning (already configured in Terraform).

## Security Checklist

- [ ] Use AWS Secrets Manager for sensitive data
- [ ] Enable WAF on CloudFront
- [ ] Use HTTPS everywhere
- [ ] Enable RDS encryption at rest
- [ ] Configure security groups properly
- [ ] Use IAM roles (not access keys)
- [ ] Enable CloudTrail
- [ ] Regular security audits

## Troubleshooting

### API not responding

1. Check ECS/Kubernetes service status
2. Check CloudWatch logs
3. Verify environment variables
4. Check security group rules

### Database connection issues

1. Verify RDS is in same VPC
2. Check security group allows connections
3. Verify DATABASE_URL is correct

### High latency

1. Check CloudWatch metrics
2. Enable CloudFront caching
3. Optimize database queries
4. Scale up instances if needed

