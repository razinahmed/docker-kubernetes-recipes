const { parseDockerfile, validateComposeConfig } = require('../../src/docker-utils');
const { buildDeploymentManifest, mergeEnvVars } = require('../../src/k8s-helpers');

describe('Dockerfile Parsing', () => {
  it('should extract the base image from a valid Dockerfile', () => {
    const content = 'FROM node:20-alpine\nWORKDIR /app\nCOPY . .\nRUN npm ci';
    const result = parseDockerfile(content);
    expect(result.baseImage).toBe('node:20-alpine');
  });

  it('should detect multi-stage builds', () => {
    const content = 'FROM node:20 AS builder\nRUN npm run build\nFROM nginx:alpine\nCOPY --from=builder /app/dist /usr/share/nginx/html';
    const result = parseDockerfile(content);
    expect(result.stages).toHaveLength(2);
    expect(result.stages[1].baseImage).toBe('nginx:alpine');
  });

  it('should extract exposed ports', () => {
    const content = 'FROM node:20\nEXPOSE 3000\nEXPOSE 8080';
    const result = parseDockerfile(content);
    expect(result.exposedPorts).toEqual([3000, 8080]);
  });

  it('should return an error for missing FROM instruction', () => {
    const content = 'RUN echo hello';
    expect(() => parseDockerfile(content)).toThrow('Dockerfile must begin with a FROM instruction');
  });
});

describe('Docker Compose Validation', () => {
  it('should validate a minimal compose config', () => {
    const config = { version: '3.8', services: { web: { image: 'nginx' } } };
    expect(validateComposeConfig(config).valid).toBe(true);
  });

  it('should reject services without image or build', () => {
    const config = { version: '3.8', services: { web: {} } };
    const result = validateComposeConfig(config);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Service "web" must specify image or build');
  });
});

describe('Kubernetes Manifest Builder', () => {
  it('should build a deployment manifest with correct metadata', () => {
    const manifest = buildDeploymentManifest({ name: 'api', image: 'api:v1', replicas: 2 });
    expect(manifest.kind).toBe('Deployment');
    expect(manifest.metadata.name).toBe('api');
    expect(manifest.spec.replicas).toBe(2);
    expect(manifest.spec.template.spec.containers[0].image).toBe('api:v1');
  });

  it('should include resource limits when provided', () => {
    const manifest = buildDeploymentManifest({
      name: 'api', image: 'api:v1', replicas: 1,
      resources: { limits: { cpu: '500m', memory: '256Mi' } }
    });
    const container = manifest.spec.template.spec.containers[0];
    expect(container.resources.limits.cpu).toBe('500m');
  });

  it('should add liveness and readiness probes', () => {
    const manifest = buildDeploymentManifest({
      name: 'api', image: 'api:v1', replicas: 1,
      healthPath: '/health', healthPort: 3000
    });
    const container = manifest.spec.template.spec.containers[0];
    expect(container.livenessProbe.httpGet.path).toBe('/health');
    expect(container.readinessProbe.httpGet.port).toBe(3000);
  });
});

describe('Environment Variable Merging', () => {
  it('should merge base and override env vars', () => {
    const base = { NODE_ENV: 'production', PORT: '3000' };
    const override = { PORT: '8080', LOG_LEVEL: 'debug' };
    const result = mergeEnvVars(base, override);
    expect(result).toEqual({ NODE_ENV: 'production', PORT: '8080', LOG_LEVEL: 'debug' });
  });

  it('should strip empty values', () => {
    const result = mergeEnvVars({ A: 'val', B: '' }, {});
    expect(result).toEqual({ A: 'val' });
  });
});
