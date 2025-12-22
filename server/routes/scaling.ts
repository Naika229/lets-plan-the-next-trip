/**
 * Scaling & Load Balancing Routes
 * 
 * Provides endpoints for monitoring app instance health, load balancing status,
 * and performance metrics for the admin panel.
 * 
 * =============================================================================
 * LOAD BALANCER INTEGRATION
 * =============================================================================
 * 
 * In a production environment with multiple app instances behind a load balancer,
 * these endpoints would aggregate data from all nodes.
 * 
 * KUBERNETES / DOCKER SWARM:
 * ```typescript
 * // Fetch pod/container metrics from Kubernetes API
 * const k8s = require('@kubernetes/client-node');
 * const kc = new k8s.KubeConfig();
 * kc.loadFromDefault();
 * const k8sApi = kc.makeApiClient(k8s.CoreV1Api);
 * 
 * async function getNodeMetrics() {
 *   const pods = await k8sApi.listNamespacedPod('default', undefined, undefined, undefined, undefined, 'app=tripplanner');
 *   return pods.body.items.map(pod => ({
 *     name: pod.metadata.name,
 *     status: pod.status.phase,
 *     ip: pod.status.podIP,
 *     startTime: pod.status.startTime,
 *   }));
 * }
 * ```
 * 
 * AWS ELB / CLOUDFLARE:
 * ```typescript
 * // Fetch metrics from CloudWatch or Cloudflare Analytics
 * const AWS = require('aws-sdk');
 * const cloudwatch = new AWS.CloudWatch();
 * 
 * async function getLoadBalancerMetrics() {
 *   const params = {
 *     MetricName: 'RequestCount',
 *     Namespace: 'AWS/ApplicationELB',
 *     Period: 60,
 *     Statistics: ['Sum'],
 *     Dimensions: [{ Name: 'LoadBalancer', Value: 'app/my-alb/xxx' }],
 *   };
 *   return cloudwatch.getMetricStatistics(params).promise();
 * }
 * ```
 * 
 * PROMETHEUS / GRAFANA:
 * ```typescript
 * // Query Prometheus for aggregated metrics
 * async function queryPrometheus(query: string) {
 *   const response = await fetch(`http://prometheus:9090/api/v1/query?query=${encodeURIComponent(query)}`);
 *   return response.json();
 * }
 * 
 * // Example queries:
 * // - sum(rate(http_requests_total[5m])) - Request rate
 * // - histogram_quantile(0.95, http_request_duration_seconds_bucket) - P95 latency
 * // - count(up{job="tripplanner"}) - Active instances
 * ```
 * 
 * =============================================================================
 */

import { Router, Request, Response, NextFunction } from "express";
import os from "os";
import jwt from "jsonwebtoken";
import { getCacheStats } from "../services/cacheService";

const router = Router();

// Admin authentication for scaling routes
const ADMIN_SECRET = process.env.SESSION_SECRET;

/**
 * Admin authentication middleware for scaling endpoints
 * Requires valid admin JWT token to access metrics
 */
function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    console.warn(`[SECURITY] Scaling endpoint accessed without auth from ${req.ip}`);
    return res.status(401).json({ 
      error: "Unauthorized", 
      message: "Admin authentication required" 
    });
  }
  
  const token = authHeader.split(" ")[1];
  
  try {
    if (!ADMIN_SECRET) {
      console.error("[SECURITY] SESSION_SECRET not configured - admin auth will fail");
      return res.status(500).json({
        error: "Server configuration error",
        message: "Authentication service unavailable"
      });
    }
    
    const decoded = jwt.verify(token, ADMIN_SECRET) as any;
    
    // SECURITY: Only allow admin role to access platform-wide scaling metrics
    // Partners should not be able to see global instance data
    if (!decoded.role || decoded.role !== "admin") {
      console.warn(`[SECURITY] Non-admin attempted scaling access: ${decoded.email || decoded.partnerId || 'unknown'}`);
      return res.status(403).json({ 
        error: "Forbidden", 
        message: "Admin access required for scaling metrics" 
      });
    }
    
    // Log successful admin access
    console.log(`[ADMIN] Scaling metrics accessed by: ${decoded.email || 'admin'}`);
    
    next();
  } catch (error) {
    console.warn(`[SECURITY] Invalid token on scaling endpoint from ${req.ip}`);
    return res.status(401).json({ 
      error: "Unauthorized", 
      message: "Invalid or expired token" 
    });
  }
}

// Track request metrics (in-memory for single instance)
interface RequestMetrics {
  totalRequests: number;
  requestsPerMinute: number[];
  avgResponseTime: number;
  responseTimes: number[];
  errors: number;
  lastReset: Date;
}

const metrics: RequestMetrics = {
  totalRequests: 0,
  requestsPerMinute: [],
  avgResponseTime: 0,
  responseTimes: [],
  errors: 0,
  lastReset: new Date(),
};

// Instance info
const instanceInfo = {
  id: `node-${process.pid}-${Date.now().toString(36)}`,
  startTime: new Date(),
  hostname: os.hostname(),
  platform: os.platform(),
  nodeVersion: process.version,
};

/**
 * Middleware to track request metrics
 * Apply this to routes you want to measure
 */
export function trackRequestMetrics(req: Request, res: Response, next: Function) {
  const start = Date.now();
  
  res.on("finish", () => {
    const duration = Date.now() - start;
    metrics.totalRequests++;
    metrics.responseTimes.push(duration);
    
    // Keep only last 1000 response times for memory efficiency
    if (metrics.responseTimes.length > 1000) {
      metrics.responseTimes.shift();
    }
    
    // Calculate rolling average
    metrics.avgResponseTime = Math.round(
      metrics.responseTimes.reduce((a, b) => a + b, 0) / metrics.responseTimes.length
    );
    
    // Track errors
    if (res.statusCode >= 400) {
      metrics.errors++;
    }
  });
  
  next();
}

/**
 * GET /api/scaling/status
 * Get current instance and scaling status
 * Protected: Requires admin authentication
 */
router.get("/status", requireAdminAuth, (req: Request, res: Response) => {
  // ==========================================================================
  // PRODUCTION INTEGRATION POINT
  // ==========================================================================
  // In production, aggregate data from all instances:
  // - Query load balancer for active targets
  // - Query Kubernetes for pod status
  // - Query service discovery for registered instances
  // ==========================================================================
  
  const uptime = Math.floor((Date.now() - instanceInfo.startTime.getTime()) / 1000);
  const memUsage = process.memoryUsage();
  const cpuUsage = os.loadavg();
  
  res.json({
    instance: {
      id: instanceInfo.id,
      hostname: instanceInfo.hostname,
      platform: instanceInfo.platform,
      nodeVersion: instanceInfo.nodeVersion,
      uptime: uptime,
      uptimeFormatted: formatUptime(uptime),
      startTime: instanceInfo.startTime.toISOString(),
    },
    resources: {
      memory: {
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        rss: Math.round(memUsage.rss / 1024 / 1024),
        external: Math.round(memUsage.external / 1024 / 1024),
      },
      cpu: {
        loadAverage: cpuUsage,
        cores: os.cpus().length,
      },
    },
    scaling: {
      // Placeholder values for multi-instance deployment
      totalInstances: 1,
      activeInstances: 1,
      instances: [
        {
          id: instanceInfo.id,
          status: "healthy",
          region: "us-east-1", // Placeholder
          lastHealthCheck: new Date().toISOString(),
        },
      ],
    },
  });
});

/**
 * GET /api/scaling/metrics
 * Get request and performance metrics
 * Protected: Requires admin authentication
 */
router.get("/metrics", requireAdminAuth, (req: Request, res: Response) => {
  // ==========================================================================
  // PRODUCTION INTEGRATION POINT
  // ==========================================================================
  // In production, aggregate metrics from all instances:
  // - Query Prometheus for aggregated metrics
  // - Query CloudWatch for ALB metrics
  // - Query Datadog/New Relic for APM data
  // ==========================================================================
  
  const cacheStats = getCacheStats();
  
  res.json({
    requests: {
      total: metrics.totalRequests,
      errors: metrics.errors,
      errorRate: metrics.totalRequests > 0 
        ? ((metrics.errors / metrics.totalRequests) * 100).toFixed(2) + "%" 
        : "0%",
    },
    performance: {
      avgResponseTime: metrics.avgResponseTime,
      avgResponseTimeFormatted: `${metrics.avgResponseTime}ms`,
      p95ResponseTime: calculatePercentile(metrics.responseTimes, 95),
      p99ResponseTime: calculatePercentile(metrics.responseTimes, 99),
    },
    throughput: {
      requestsPerMinute: calculateRequestsPerMinute(),
      requestsPerHour: metrics.totalRequests, // Simplified
    },
    cache: {
      size: cacheStats.size,
      memoryUsage: cacheStats.memoryUsage,
    },
    timestamps: {
      metricsStarted: metrics.lastReset.toISOString(),
      currentTime: new Date().toISOString(),
    },
  });
});

/**
 * GET /api/scaling/health
 * Health check endpoint for load balancers
 */
router.get("/health", (req: Request, res: Response) => {
  // Basic health check
  const isHealthy = true; // Add your health check logic here
  
  if (isHealthy) {
    res.json({
      status: "healthy",
      instance: instanceInfo.id,
      uptime: Math.floor((Date.now() - instanceInfo.startTime.getTime()) / 1000),
      timestamp: new Date().toISOString(),
    });
  } else {
    res.status(503).json({
      status: "unhealthy",
      instance: instanceInfo.id,
      timestamp: new Date().toISOString(),
    });
  }
});

/**
 * POST /api/scaling/reset-metrics
 * Reset metrics (admin only)
 * Protected: Requires admin authentication
 */
router.post("/reset-metrics", requireAdminAuth, (req: Request, res: Response) => {
  metrics.totalRequests = 0;
  metrics.requestsPerMinute = [];
  metrics.avgResponseTime = 0;
  metrics.responseTimes = [];
  metrics.errors = 0;
  metrics.lastReset = new Date();
  
  res.json({
    success: true,
    message: "Metrics reset successfully",
    resetAt: metrics.lastReset.toISOString(),
  });
});

// Helper functions

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  parts.push(`${secs}s`);
  
  return parts.join(" ");
}

function calculatePercentile(values: number[], percentile: number): number {
  if (values.length === 0) return 0;
  
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.ceil((percentile / 100) * sorted.length) - 1;
  return sorted[Math.max(0, index)];
}

function calculateRequestsPerMinute(): number {
  // Simplified calculation based on recent metrics
  const oneMinuteAgo = Date.now() - 60000;
  // In production, you'd track timestamps per request
  // For now, return an estimate
  return Math.round(metrics.totalRequests / Math.max(1, (Date.now() - metrics.lastReset.getTime()) / 60000));
}

export default router;
