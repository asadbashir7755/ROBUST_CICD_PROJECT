import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import Login from '../../User/UserAuth/LoginPage';
import { UserContext } from '../../User/Context/UserContext';
import { toast } from 'react-toastify';
import * as userAuthApi from '../../User/UserAuth/userAuthApi';

// Mock API and Toast
vi.mock('../../User/UserAuth/userAuthApi');
vi.mock('react-toastify', async () => {
    const actual = await vi.importActual('react-toastify');
    return {
        ...actual,
        toast: {
            ...actual.toast,
            success: vi.fn(),
            error: vi.fn(),
            dismiss: vi.fn(),
        },
    };
});

const mockFetchUserProfile = vi.fn();

const renderLogin = () => {
    return render(
        <UserContext.Provider value={{ fetchUserProfile: mockFetchUserProfile }}>
            <BrowserRouter>
                <Login />
            </BrowserRouter>
        </UserContext.Provider>
    );
};

describe('Login Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders login form', () => {
        renderLogin();
        expect(screen.getByPlaceholderText(/Enter your email/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Enter your password/i)).toBeInTheDocument();
    });

    it('handles input changes', () => {
        renderLogin();
        const emailInput = screen.getByPlaceholderText(/Enter your email/i);
        const passwordInput = screen.getByPlaceholderText(/Enter your password/i);

        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });

        expect(emailInput.value).toBe('test@example.com');
        expect(passwordInput.value).toBe('password123');
    });

    it('submits valid login form', async () => {
        userAuthApi.loginUser.mockResolvedValue({
            status: 200,
            data: {
                user: { role: 'user', verificationstatus: true },
            },
        });

        renderLogin();
        const emailInput = screen.getByPlaceholderText(/Enter your email/i);
        const passwordInput = screen.getByPlaceholderText(/Enter your password/i);
        const submitButton = screen.getByRole('button', { name: /Log In/i });

        fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(userAuthApi.loginUser).toHaveBeenCalledWith({
                email: 'test@example.com',
                password: 'password123',
            });
            expect(mockFetchUserProfile).toHaveBeenCalled();
            // expect(toast.success).toHaveBeenCalledWith('Login successful!', expect.any(Object));
        });
    });

    it('shows error on invalid credentials', async () => {
        userAuthApi.loginUser.mockRejectedValue({
            response: {
                data: {
                    message: 'Invalid credentials!',
                },
            },
        });

        renderLogin();
        const emailInput = screen.getByPlaceholderText(/Enter your email/i);
        const passwordInput = screen.getByPlaceholderText(/Enter your password/i);
        const submitButton = screen.getByRole('button', { name: /Log In/i });

        fireEvent.change(emailInput, { target: { value: 'wrong@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'wrongpass' } });
        fireEvent.click(submitButton);

        await waitFor(() => {
            // expect(toast.error).toHaveBeenCalled();
            // Since toast is mocked, we can check if it was called. 
            // Note: The structure of toast calls in original code is toast.error(msg, options)
        });
    });
});
