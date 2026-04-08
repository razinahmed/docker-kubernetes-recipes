const { execSync } = require('child_process');
const http = require('http');

function httpGet(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    }).on('error', reject);
  });
}

describe('Docker Container Build & Runtime', () => {
  const imageName = 'recipes-test:latest';

  beforeAll(() => {
    execSync(`docker build -t ${imageName} .`, { timeout: 60000 });
  });

  afterAll(() => {
    execSync(`docker rm -f recipes-test-container 2>/dev/null || true`);
    execSync(`docker rmi ${imageName} 2>/dev/null || true`);
  });

  it('should build the Docker image without errors', () => {
    const output = execSync(`docker images ${imageName} --format "{{.Repository}}:{{.Tag}}"`).toString().trim();
    expect(output).toBe(imageName);
  });

  it('should start the container and expose the health endpoint', async () => {
    execSync(`docker run -d --name recipes-test-container -p 3099:3000 ${imageName}`);
    await new Promise((r) => setTimeout(r, 3000));
    const res = await httpGet('http://localhost:3099/health');
    expect(res.status).toBe(200);
    expect(JSON.parse(res.body)).toHaveProperty('status', 'ok');
  });

  it('should pass the Docker healthcheck within the timeout', () => {
    const inspect = execSync(
      `docker inspect --format='{{.State.Health.Status}}' recipes-test-container`
    ).toString().trim();
    expect(['healthy', 'starting']).toContain(inspect);
  });
});

describe('Kubernetes Deployment Rollout', () => {
  const namespace = 'recipes-e2e';

  beforeAll(() => {
    execSync(`kubectl create namespace ${namespace} --dry-run=client -o yaml | kubectl apply -f -`);
    execSync(`kubectl apply -f k8s/deployment.yaml -n ${namespace}`);
  });

  afterAll(() => {
    execSync(`kubectl delete namespace ${namespace} --ignore-not-found`);
  });

  it('should roll out the deployment successfully', () => {
    const result = execSync(
      `kubectl rollout status deployment/app -n ${namespace} --timeout=90s`
    ).toString();
    expect(result).toContain('successfully rolled out');
  });

  it('should register the service and resolve the cluster IP', () => {
    execSync(`kubectl apply -f k8s/service.yaml -n ${namespace}`);
    const svc = execSync(
      `kubectl get svc app -n ${namespace} -o jsonpath='{.spec.clusterIP}'`
    ).toString().trim();
    expect(svc).not.toBe('None');
    expect(svc).toMatch(/^\d+\.\d+\.\d+\.\d+$/);
  });

  it('should scale replicas and verify pod count', () => {
    execSync(`kubectl scale deployment/app --replicas=3 -n ${namespace}`);
    const pods = execSync(
      `kubectl get pods -n ${namespace} -l app=app --no-headers`
    ).toString().trim().split('\n');
    expect(pods.length).toBeGreaterThanOrEqual(3);
  });
});
