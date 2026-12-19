import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import useFetch from '../../hooks/useFetch';
import { formatDate } from '../../utils/format';
import DeploymentDetail from './DeploymentDetail';

vi.mock('../../hooks/useFetch', () => ({ default: vi.fn() }));

const deployment = {
  applicationName: 'billing-api',
  environment: 'Production',
  status: 'Failed',
  version: 'v2.4.1',
  branch: 'release/2.4',
  deployedAt: '2026-11-18T10:00:00.000Z',
  createdAt: '2026-11-18T09:55:00.000Z',
  updatedAt: '2026-11-18T10:05:00.000Z',
  initiatedBy: { name: 'Taylor Engineer' },
  description: 'Release for billing updates.',
  history: [
    {
      status: 'Pending',
      note: 'Deployment created',
      changedAt: '2026-11-18T09:55:00.000Z',
      changedBy: { name: 'Taylor Engineer' },
    },
    {
      status: 'Failed',
      note: 'Container image failed to start',
      changedAt: '2026-11-18T10:05:00.000Z',
      changedBy: { name: 'Taylor Engineer' },
    },
  ],
};

const renderDetail = () => render(<DeploymentDetail id="deployment-1" />);

describe('DeploymentDetail', () => {
  it('shows deployment metadata, timestamps, status history, and recorded failure details', () => {
    useFetch.mockReturnValue({
      data: { deployment, recommendations: [] },
      loading: false,
      error: null,
      reload: vi.fn(),
    });

    renderDetail();

    expect(screen.getByText('billing-api')).toBeInTheDocument();
    expect(screen.getByText('Production')).toBeInTheDocument();
    expect(screen.getByText('v2.4.1')).toBeInTheDocument();
    expect(screen.getByText('release/2.4')).toBeInTheDocument();
    expect(screen.getByText('Taylor Engineer')).toBeInTheDocument();
    expect(screen.getAllByText(/by Taylor Engineer/)).toHaveLength(2);
    expect(screen.getByText('Created')).toBeInTheDocument();
    expect(screen.getByText('Updated')).toBeInTheDocument();
    expect(screen.getByText(formatDate(deployment.deployedAt))).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Deployment history' })).toBeInTheDocument();
    expect(screen.getByText('Failed - Container image failed to start')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Failure details' })).toHaveTextContent('Container image failed to start');
  });

  it('shows an empty history state without fabricating records or failure details', () => {
    useFetch.mockReturnValue({
      data: { deployment: { ...deployment, status: 'Pending', history: [] }, recommendations: [] },
      loading: false,
      error: null,
      reload: vi.fn(),
    });

    renderDetail();

    expect(screen.getByText('No deployment history recorded')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Failure details' })).not.toBeInTheDocument();
  });

  it('preserves loading and retryable error states', () => {
    const reload = vi.fn();
    useFetch.mockReturnValue({ data: null, loading: true, error: null, reload });
    const { rerender } = renderDetail();

    expect(screen.getByText('Loading...')).toBeInTheDocument();

    useFetch.mockReturnValue({ data: null, loading: false, error: 'Could not load deployment', reload });
    rerender(<DeploymentDetail id="deployment-1" />);

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load deployment');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reload).toHaveBeenCalledOnce();
  });
});
