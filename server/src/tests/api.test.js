const { app, request, connect, disconnect, clear, makeUser, authed } = require('./setup');

beforeAll(connect);
afterAll(disconnect);
beforeEach(clear);

const validResource = { name: 'web-01', type: 'Virtual Machine', provider: 'AWS', region: 'ap-south-1', environment: 'Production', cpuUsage: 40, memoryUsage: 50 };
const validIncident = { title: 'DB latency', description: 'Slow queries', severity: 'High', category: 'Database' };

describe('Authentication', () => {
  const body = { name: 'Ana', email: 'ana@test.com', password: 'Password123' };

  test('registers a valid user as viewer and hides the password', async () => {
    const res = await request(app).post('/api/auth/register').send(body);
    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.role).toBe('viewer');
    expect(res.body.data.user.password).toBeUndefined();
  });
  test('never lets public registration create an admin', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...body, role: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('viewer');
  });
  test('rejects duplicate email (409)', async () => {
    await request(app).post('/api/auth/register').send(body);
    expect((await request(app).post('/api/auth/register').send(body)).status).toBe(409);
  });
  test('rejects invalid email and short password (422)', async () => {
    expect((await request(app).post('/api/auth/register').send({ ...body, email: 'nope' })).status).toBe(422);
    expect((await request(app).post('/api/auth/register').send({ ...body, password: 'short' })).status).toBe(422);
  });
  test('logs in with valid credentials, rejects a wrong password', async () => {
    await request(app).post('/api/auth/register').send(body);
    expect((await request(app).post('/api/auth/login').send({ email: body.email, password: body.password })).status).toBe(200);
    expect((await request(app).post('/api/auth/login').send({ email: body.email, password: 'WrongPass1' })).status).toBe(401);
  });
  test('blocks protected routes without a token or with a bad one', async () => {
    expect((await request(app).get('/api/resources')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set('Authorization', 'Bearer bad.token')).status).toBe(401);
  });
  test('GET /auth/me returns the current user', async () => {
    const { token } = await makeUser('engineer');
    const res = await request(app).get('/api/auth/me').set(authed(token));
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('engineer@test.com');
  });
  test('ignores NoSQL operator injection in login', async () => {
    await makeUser('viewer');
    const res = await request(app).post('/api/auth/login').send({ email: { $gt: '' }, password: 'Password123' });
    expect(res.status).toBe(422);
  });
});

describe('Resources and role permissions', () => {
  test('engineer can create, read, update; invalid ID gives 422', async () => {
    const { token } = await makeUser('engineer');
    const created = await request(app).post('/api/resources').set(authed(token)).send(validResource);
    expect(created.status).toBe(201);
    const id = created.body.data._id;

    const list = await request(app).get('/api/resources?search=web').set(authed(token));
    expect(list.body.data).toHaveLength(1);
    expect(list.body.meta.total).toBe(1);

    const upd = await request(app).patch(`/api/resources/${id}`).set(authed(token)).send({ status: 'Stopped' });
    expect(upd.body.data.status).toBe('Stopped');

    const detail = await request(app).get(`/api/resources/${id}`).set(authed(token));
    expect(detail.body.data.recommendations.length).toBeGreaterThan(0); // stopped resource

    expect((await request(app).get('/api/resources/not-an-id').set(authed(token))).status).toBe(422);
  });
  test('filters by provider and rejects invalid enum values', async () => {
    const { token } = await makeUser('engineer');
    await request(app).post('/api/resources').set(authed(token)).send(validResource);
    await request(app).post('/api/resources').set(authed(token)).send({ ...validResource, name: 'az-db', provider: 'Azure', type: 'Database' });
    expect((await request(app).get('/api/resources?provider=Azure').set(authed(token))).body.data).toHaveLength(1);
    expect((await request(app).post('/api/resources').set(authed(token)).send({ ...validResource, provider: 'Nope' })).status).toBe(422);
    expect((await request(app).post('/api/resources').set(authed(token)).send({ ...validResource, cpuUsage: 500 })).status).toBe(422);
  });
  test('viewer is read-only; only admin can delete', async () => {
    const eng = await makeUser('engineer');
    const viewer = await makeUser('viewer');
    const admin = await makeUser('admin');
    const { body } = await request(app).post('/api/resources').set(authed(eng.token)).send(validResource);
    const id = body.data._id;

    expect((await request(app).get('/api/resources').set(authed(viewer.token))).status).toBe(200);
    expect((await request(app).post('/api/resources').set(authed(viewer.token)).send(validResource)).status).toBe(403);
    expect((await request(app).patch(`/api/resources/${id}`).set(authed(viewer.token)).send({ status: 'Stopped' })).status).toBe(403);
    expect((await request(app).delete(`/api/resources/${id}`).set(authed(eng.token))).status).toBe(403);
    expect((await request(app).delete(`/api/resources/${id}`).set(authed(admin.token))).status).toBe(200);
    expect((await request(app).get(`/api/resources/${id}`).set(authed(admin.token))).status).toBe(404);
  });
});

describe('Deployments', () => {
  const dep = { applicationName: 'billing-api', environment: 'Production', version: 'v1.0.0', branch: 'main' };
  test('creates, updates status with history, rejects invalid status', async () => {
    const { token } = await makeUser('engineer');
    const created = await request(app).post('/api/deployments').set(authed(token)).send(dep);
    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe('Pending');
    const id = created.body.data._id;

    const upd = await request(app).patch(`/api/deployments/${id}`).set(authed(token)).send({ status: 'Failed' });
    expect(upd.body.data.history).toHaveLength(2);

    const detail = await request(app).get(`/api/deployments/${id}`).set(authed(token));
    expect(detail.body.data.recommendations[0].issue).toMatch(/failed/i);

    expect((await request(app).patch(`/api/deployments/${id}`).set(authed(token)).send({ status: 'Exploded' })).status).toBe(422);
    expect((await request(app).get('/api/deployments?status=Failed').set(authed(token))).body.data).toHaveLength(1);
  });
});

describe('Incidents', () => {
  test('searches title and description and combines status, severity, priority, and assignee-name filters', async () => {
    const engineer = await makeUser('engineer');
    const admin = await makeUser('admin');
    const viewer = await makeUser('viewer');
    await request(app).post('/api/incidents').set(authed(engineer.token)).send({
      ...validIncident,
      title: 'Payment API saturation',
      description: 'Latency on payment writes',
      category: 'Application',
      status: 'Investigating',
      assignedTo: engineer.user._id,
    });
    await request(app).post('/api/incidents').set(authed(engineer.token)).send({
      ...validIncident,
      title: 'Payment database outage',
      description: 'Connection pool exhausted',
      severity: 'Critical',
      priority: 'P1',
      assignedTo: admin.user._id,
    });

    const titleSearch = await request(app).get('/api/incidents?search=payment').set(authed(engineer.token));
    expect(titleSearch.body.meta.total).toBe(2);
    const descriptionSearch = await request(app).get('/api/incidents?search=payment%20writes').set(authed(engineer.token));
    expect(descriptionSearch.body.data).toHaveLength(1);

    const query = '/api/incidents?search=payment&status=Investigating&severity=High&priority=P2&assignee=engineer';
    const filtered = await request(app).get(query).set(authed(viewer.token));
    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0]).toMatchObject({
      title: 'Payment API saturation',
      status: 'Investigating',
      severity: 'High',
      priority: 'P2',
      assignedTo: { name: 'Test engineer' },
    });

    const noMatches = await request(app).get('/api/incidents?assignee=unknown-person').set(authed(viewer.token));
    expect(noMatches.status).toBe(200);
    expect(noMatches.body.data).toHaveLength(0);
    expect(noMatches.body.meta.total).toBe(0);
  });

  test('creates, assigns, changes priority, requires notes to resolve, then resolves', async () => {
    const eng = await makeUser('engineer');
    const created = await request(app).post('/api/incidents').set(authed(eng.token)).send(validIncident);
    expect(created.status).toBe(201);
    expect(created.body.data.priority).toBe('P2'); // derived from High
    const id = created.body.data._id;

    const assigned = await request(app).patch(`/api/incidents/${id}`).set(authed(eng.token)).send({ assignedTo: eng.user._id, priority: 'P1' });
    expect(assigned.status).toBe(200);
    expect(assigned.body.data.priority).toBe('P1');

    const noNotes = await request(app).patch(`/api/incidents/${id}`).set(authed(eng.token)).send({ status: 'Resolved' });
    expect(noNotes.status).toBe(400);

    const resolved = await request(app).patch(`/api/incidents/${id}`).set(authed(eng.token)).send({ status: 'Resolved', resolutionNotes: 'Added index' });
    expect(resolved.body.data.resolvedAt).toBeDefined();

    const detail = await request(app).get(`/api/incidents/${id}`).set(authed(eng.token));
    expect(detail.body.data.incident.history.length).toBeGreaterThanOrEqual(3);
  });
  test('derives priority when severity changes unless priority is explicitly supplied', async () => {
    const { token } = await makeUser('engineer');
    const created = await request(app).post('/api/incidents').set(authed(token)).send(validIncident);
    const id = created.body.data._id;

    const derived = await request(app).patch(`/api/incidents/${id}`).set(authed(token)).send({ severity: 'Critical' });
    expect(derived.body.data).toMatchObject({ severity: 'Critical', priority: 'P1' });

    const explicit = await request(app).patch(`/api/incidents/${id}`).set(authed(token)).send({ severity: 'Low', priority: 'P2' });
    expect(explicit.body.data).toMatchObject({ severity: 'Low', priority: 'P2' });
  });
  test('clears resolution details on reopen and requires fresh notes to resolve again', async () => {
    const { token } = await makeUser('engineer');
    const created = await request(app).post('/api/incidents').set(authed(token)).send(validIncident);
    const id = created.body.data._id;

    const firstResolution = await request(app).patch(`/api/incidents/${id}`).set(authed(token)).send({ status: 'Resolved', resolutionNotes: 'First fix' });
    const firstResolvedAt = firstResolution.body.data.resolvedAt;
    expect(firstResolvedAt).toBeDefined();

    const reopened = await request(app).patch(`/api/incidents/${id}`).set(authed(token)).send({ status: 'In Progress' });
    expect(reopened.body.data.resolvedAt).toBeUndefined();
    expect(reopened.body.data.resolutionNotes).toBeUndefined();
    expect(reopened.body.data.history.some((entry) => entry.action === 'Resolution notes cleared after reopening')).toBe(true);

    const missingFreshNotes = await request(app).patch(`/api/incidents/${id}`).set(authed(token)).send({ status: 'Resolved' });
    expect(missingFreshNotes.status).toBe(400);

    await new Promise((resolve) => setTimeout(resolve, 10));
    const resolvedAgain = await request(app).patch(`/api/incidents/${id}`).set(authed(token)).send({ status: 'Resolved', resolutionNotes: 'Second fix' });
    expect(resolvedAgain.body.data.resolutionNotes).toBe('Second fix');
    expect(new Date(resolvedAgain.body.data.resolvedAt).getTime()).toBeGreaterThan(new Date(firstResolvedAt).getTime());
  });
  test('blocks deletion of users and resources linked to incidents', async () => {
    const admin = await makeUser('admin');
    const engineer = await makeUser('engineer');
    const resourceRes = await request(app).post('/api/resources').set(authed(admin.token)).send(validResource);
    const resourceId = resourceRes.body.data._id;
    const incidentRes = await request(app).post('/api/incidents').set(authed(admin.token)).send({
      ...validIncident,
      assignedTo: engineer.user._id,
      relatedResource: resourceId,
    });
    const incidentId = incidentRes.body.data._id;

    expect((await request(app).delete(`/api/users/${engineer.user._id}`).set(authed(admin.token))).status).toBe(409);
    expect((await request(app).delete(`/api/resources/${resourceId}`).set(authed(admin.token))).status).toBe(409);
    expect((await request(app).delete(`/api/resources/${resourceId}`).set(authed(engineer.token))).status).toBe(403);
    expect((await request(app).delete(`/api/users/${admin.user._id}`).set(authed(engineer.token))).status).toBe(403);

    const linked = await request(app).get(`/api/incidents/${incidentId}`).set(authed(admin.token));
    expect(String(linked.body.data.incident.assignedTo._id)).toBe(String(engineer.user._id));
    expect(String(linked.body.data.incident.relatedResource._id)).toBe(String(resourceId));

    await request(app).patch(`/api/incidents/${incidentId}`).set(authed(admin.token)).send({ assignedTo: null, relatedResource: null });
    expect((await request(app).delete(`/api/users/${engineer.user._id}`).set(authed(admin.token))).status).toBe(200);
    expect((await request(app).delete(`/api/resources/${resourceId}`).set(authed(admin.token))).status).toBe(200);
  });
  test('blocks deletion of an incident creator to preserve provenance', async () => {
    const admin = await makeUser('admin');
    const engineer = await makeUser('engineer');
    await request(app).post('/api/incidents').set(authed(engineer.token)).send(validIncident);

    expect((await request(app).delete(`/api/users/${engineer.user._id}`).set(authed(admin.token))).status).toBe(409);
    expect((await request(app).get(`/api/users/${engineer.user._id}`).set(authed(admin.token))).status).toBe(200);
  });
  test('blocks deletion of users referenced by resource or deployment provenance', async () => {
    const admin = await makeUser('admin');
    const engineer = await makeUser('engineer');
    await request(app).post('/api/resources').set(authed(engineer.token)).send(validResource);
    await request(app).post('/api/deployments').set(authed(engineer.token)).send({
      applicationName: 'billing-api',
      environment: 'Production',
      version: 'v1.0.0',
      branch: 'main',
    });

    expect((await request(app).delete(`/api/users/${engineer.user._id}`).set(authed(admin.token))).status).toBe(409);
    expect((await request(app).get(`/api/users/${engineer.user._id}`).set(authed(admin.token))).status).toBe(200);
  });
  test('rejects invalid data and non-engineer assignees', async () => {
    const eng = await makeUser('engineer');
    const viewer = await makeUser('viewer');
    expect((await request(app).post('/api/incidents').set(authed(eng.token)).send({ title: 'x' })).status).toBe(422);
    expect((await request(app).post('/api/incidents').set(authed(eng.token)).send({ ...validIncident, assignedTo: viewer.user._id })).status).toBe(400);
  });
  test('filters by severity and searches by title', async () => {
    const eng = await makeUser('engineer');
    await request(app).post('/api/incidents').set(authed(eng.token)).send(validIncident);
    await request(app).post('/api/incidents').set(authed(eng.token)).send({ ...validIncident, title: 'Disk full', severity: 'Low' });
    expect((await request(app).get('/api/incidents?severity=Low').set(authed(eng.token))).body.data).toHaveLength(1);
    expect((await request(app).get('/api/incidents?search=latency').set(authed(eng.token))).body.data).toHaveLength(1);
  });
});

describe('Users, activity, dashboard, monitoring', () => {
  test('only admin can list users or view activity; viewer cannot self-promote', async () => {
    const admin = await makeUser('admin');
    const viewer = await makeUser('viewer');
    expect((await request(app).get('/api/users').set(authed(viewer.token))).status).toBe(403);
    expect((await request(app).get('/api/activities').set(authed(viewer.token))).status).toBe(403);
    expect((await request(app).get('/api/users').set(authed(admin.token))).status).toBe(200);

    const self = await request(app).patch(`/api/users/${viewer.user._id}`).set(authed(viewer.token)).send({ role: 'admin' });
    expect(self.status).toBe(400); // role is not a permitted field for non-admins
    const promote = await request(app).patch(`/api/users/${viewer.user._id}`).set(authed(admin.token)).send({ role: 'engineer' });
    expect(promote.body.data.role).toBe('engineer');
  });
  test('activity log records actions', async () => {
    const admin = await makeUser('admin');
    await request(app).post('/api/resources').set(authed(admin.token)).send(validResource);
    const res = await request(app).get('/api/activities?type=RESOURCE_CREATED').set(authed(admin.token));
    expect(res.body.data).toHaveLength(1);
  });
  test('dashboard handles an empty database', async () => {
    const { token } = await makeUser('viewer');
    const res = await request(app).get('/api/dashboard/summary').set(authed(token));
    expect(res.status).toBe(200);
    expect(res.body.data.totalResources).toBe(0);
    expect(res.body.data.infrastructureHealth).toBeNull();
    const a = await request(app).get('/api/dashboard/analytics').set(authed(token));
    expect(a.body.data.deploymentActivity).toHaveLength(7);
  });
  test('dashboard counts match the data', async () => {
    const eng = await makeUser('engineer');
    await request(app).post('/api/resources').set(authed(eng.token)).send(validResource);
    await request(app).post('/api/resources').set(authed(eng.token)).send({ ...validResource, name: 'web-02', status: 'Stopped' });
    await request(app).post('/api/incidents').set(authed(eng.token)).send({ ...validIncident, severity: 'Critical' });
    const { body } = await request(app).get('/api/dashboard/summary').set(authed(eng.token));
    expect(body.data).toMatchObject({ totalResources: 2, runningResources: 1, stoppedResources: 1, openIncidents: 1, criticalIncidents: 1 });
  });
  test('monitoring flags data as simulated and reports health', async () => {
    const eng = await makeUser('engineer');
    await request(app).post('/api/resources').set(authed(eng.token)).send({ ...validResource, cpuUsage: 95 });
    const { body } = await request(app).get('/api/monitoring').set(authed(eng.token));
    expect(body.data.simulated).toBe(true);
    expect(body.data.resources[0].health).toBe('critical');
    expect(body.data.resources[0].history).toHaveLength(12);
  });
  test('unknown routes return a JSON 404', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
