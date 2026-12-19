import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../context/AuthContext';
import Login from './Login';

vi.mock('../context/AuthContext', () => ({ useAuth: vi.fn() }));

const renderLogin = (login, entry = '/login') => {
  useAuth.mockReturnValue({ user: null, login });
  return render(
    <MemoryRouter
      initialEntries={[entry]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/incidents" element={<p>Incidents page</p>} />
        <Route path="/" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>
  );
};

describe('Login', () => {
  let login;

  beforeEach(() => {
    login = vi.fn();
  });

  it('marks email and password as required and uses an email input', () => {
    renderLogin(login);

    expect(screen.getByLabelText('Email')).toBeRequired();
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('Password')).toBeRequired();
  });

  it('submits credentials and returns to the page that required authentication', async () => {
    login.mockResolvedValue(undefined);
    renderLogin(login, {
      pathname: '/login',
      state: { from: { pathname: '/incidents' } },
    });
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Email'), 'ops@example.com');
    await user.type(screen.getByLabelText('Password'), 'secure-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(login).toHaveBeenCalledWith('ops@example.com', 'secure-password');
    expect(await screen.findByText('Incidents page')).toBeInTheDocument();
  });

  it('shows a readable error when login fails', async () => {
    login.mockRejectedValue({
      response: { data: { message: 'Invalid email or password' } },
    });
    renderLogin(login);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Email'), 'ops@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });
});
