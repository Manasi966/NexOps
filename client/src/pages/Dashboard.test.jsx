import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import Dashboard from './Dashboard';

vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../hooks/useFetch', () => ({ default: vi.fn() }));

const summary = {
  totalResources: 9,
  runningResources: 6,
  stoppedResources: 1,
  infrastructureHealth: 92,
  activeDeployments: 2,
  failedDeployments: 1,
  openIncidents: 3,
  criticalIncidents: 1,
  resolvedIncidents: 4,
  recentIncidents: [
    {
      _id: 'incident-1',
      title: 'Checkout latency',
      severity: 'High',
      status: 'Investigating',
      createdAt: '2026-01-02T00:00:00.000Z',
    },
  ],
  recentActivities: [
    {
      _id: 'activity-1',
      description: 'Deployment created',
      createdAt: '2026-01-02T00:00:00.000Z',
    },
  ],
};

const analytics = {
  usageByType: [{ type: 'Virtual Machine', avgCpu: 40, avgMemory: 55, count: 2 }],
  deploymentActivity: [],
  incidentsBySeverity: [{ severity: 'High', count: 1 }],
};

const renderDashboard = () => render(
  <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <Dashboard />
  </MemoryRouter>
);

describe('Dashboard', () => {
  beforeEach(() => {
    useAuth.mockReturnValue({ user: { name: 'Maya Engineer' } });
  });

  it('renders operational statistics, charts, and recent records', () => {
    useFetch.mockImplementation((endpoint) => ({
      data: endpoint === '/dashboard/summary' ? summary : analytics,
      loading: false,
      error: null,
      reload: vi.fn(),
    }));

    renderDashboard();

    expect(screen.getByRole('heading', { name: 'Welcome back, Maya' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /9 Total resources/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /92% Infrastructure health/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'CPU and memory by resource type' })).toBeInTheDocument();
    expect(screen.getByText('Checkout latency')).toBeInTheDocument();
    expect(screen.getByText('Deployment created')).toBeInTheDocument();
  });

  it('renders empty states when the database has no operational records', () => {
    useFetch.mockImplementation((endpoint) => ({
      data: endpoint === '/dashboard/summary'
        ? {
          ...summary,
          totalResources: 0,
          runningResources: 0,
          stoppedResources: 0,
          infrastructureHealth: null,
          activeDeployments: 0,
          failedDeployments: 0,
          openIncidents: 0,
          criticalIncidents: 0,
          resolvedIncidents: 0,
          recentIncidents: [],
          recentActivities: [],
        }
        : { usageByType: [], deploymentActivity: [], incidentsBySeverity: [] },
      loading: false,
      error: null,
      reload: vi.fn(),
    }));

    renderDashboard();

    expect(screen.getAllByText('N/A')).toHaveLength(1);
    expect(screen.getByText('No resources yet')).toBeInTheDocument();
    expect(screen.getByText('No incidents recorded')).toBeInTheDocument();
    expect(screen.getByText('No incidents')).toBeInTheDocument();
    expect(screen.getByText('No activity yet')).toBeInTheDocument();
  });
});
