import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';

vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }));

const renderSidebar = (role) => {
  useAuth.mockReturnValue({ user: { role }, logout: vi.fn() });
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Sidebar open onClose={vi.fn()} />
    </MemoryRouter>
  );
};

describe('Sidebar', () => {
  it('hides admin-only navigation from viewers', () => {
    renderSidebar('viewer');

    expect(screen.getByRole('link', { name: 'Cloud Resources' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Incidents' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Activity Logs' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Team' })).not.toBeInTheDocument();
  });

  it('shows admin navigation and navigates to the selected page', async () => {
    renderSidebar('admin');
    const resourcesLink = screen.getByRole('link', { name: 'Cloud Resources' });

    expect(screen.getByRole('link', { name: 'Activity Logs' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Team' })).toBeInTheDocument();
    expect(resourcesLink).toHaveAttribute('href', '/resources');

    await userEvent.click(resourcesLink);

    expect(resourcesLink).toHaveAttribute('aria-current', 'page');
  });
});
