import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useFetch from '../hooks/useFetch';
import Incidents from './Incidents';

vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../context/ToastContext', () => ({ useToast: vi.fn() }));
vi.mock('../hooks/useFetch', () => ({ default: vi.fn() }));

const incident = {
  _id: 'incident-1',
  title: 'Payment API saturation',
  description: 'Latency on payment writes',
  severity: 'High',
  priority: 'P2',
  status: 'Investigating',
  assignedTo: { _id: 'user-1', name: 'Test engineer' },
  relatedResource: null,
  createdAt: '2026-01-02T00:00:00.000Z',
};

const renderIncidents = () => render(
  <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <Incidents />
  </MemoryRouter>
);

const latestQuery = () => useFetch.mock.calls
  .filter(([endpoint]) => endpoint === '/incidents')
  .slice(-1)[0]?.[1];

describe('Incidents search and filters', () => {
  beforeEach(() => {
    useAuth.mockReturnValue({ canWrite: false, isAdmin: false });
    useToast.mockReturnValue({ success: vi.fn(), error: vi.fn() });
    useFetch.mockReturnValue({
      data: [incident],
      meta: { page: 1, pages: 1, total: 1 },
      loading: false,
      error: null,
      reload: vi.fn(),
    });
  });

  it('combines title/description search with status, severity, priority, and assignee filters', async () => {
    const user = userEvent.setup();
    renderIncidents();

    await user.selectOptions(screen.getByLabelText('All severities'), 'High');
    await user.selectOptions(screen.getByLabelText('All statuses'), 'Investigating');
    await user.selectOptions(screen.getByLabelText('All priorities'), 'P2');
    await user.type(screen.getByLabelText('Search'), 'payment writes');
    await user.type(screen.getByLabelText('Filter by assignee name'), 'Test engineer');

    await waitFor(() => {
      expect(latestQuery()).toMatchObject({
        search: 'payment writes',
        severity: 'High',
        status: 'Investigating',
        priority: 'P2',
        assignee: 'Test engineer',
      });
    });
  });

  it('clears every incident filter and keeps Viewer actions read-only', async () => {
    const user = userEvent.setup();
    renderIncidents();

    await user.selectOptions(screen.getByLabelText('All severities'), 'High');
    await user.selectOptions(screen.getByLabelText('All priorities'), 'P2');
    await user.type(screen.getByLabelText('Filter by assignee name'), 'Test');
    await waitFor(() => expect(latestQuery()).toMatchObject({ severity: 'High', priority: 'P2', assignee: 'Test' }));

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));

    await waitFor(() => expect(latestQuery()).toEqual({ page: 1, limit: 10 }));
    expect(screen.getByLabelText('All severities')).toHaveValue('');
    expect(screen.getByLabelText('All statuses')).toHaveValue('');
    expect(screen.getByLabelText('All priorities')).toHaveValue('');
    expect(screen.getByLabelText('All categories')).toHaveValue('');
    expect(screen.getByLabelText('Filter by assignee name')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'View Payment API saturation' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'New incident' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit Payment API saturation' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Resolve Payment API saturation' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete Payment API saturation' })).not.toBeInTheDocument();
  });

  it('keeps the existing loading, empty, and error states', () => {
    useFetch.mockReturnValue({
      data: null,
      meta: null,
      loading: true,
      error: null,
      reload: vi.fn(),
    });
    const { rerender } = renderIncidents();
    expect(screen.getByText('Loading...')).toBeInTheDocument();

    useFetch.mockReturnValue({
      data: [],
      meta: { page: 1, pages: 1, total: 0 },
      loading: false,
      error: null,
      reload: vi.fn(),
    });
    rerender(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Incidents />
      </MemoryRouter>
    );
    expect(screen.getByText('No incidents found')).toBeInTheDocument();

    useFetch.mockReturnValue({
      data: [],
      meta: null,
      loading: false,
      error: 'Could not load incidents',
      reload: vi.fn(),
    });
    rerender(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Incidents />
      </MemoryRouter>
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load incidents');
  });
});
