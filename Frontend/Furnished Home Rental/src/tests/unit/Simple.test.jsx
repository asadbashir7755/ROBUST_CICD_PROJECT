import { render, screen } from '@testing-library/react';
import React from 'react';

const TestComponent = () => <div>Hello World</div>;

test('renders hello world', () => {
    render(<TestComponent />);
    expect(screen.getByText('Hello World')).toBeInTheDocument();
});
