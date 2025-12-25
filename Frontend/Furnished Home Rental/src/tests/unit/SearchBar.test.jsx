import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import SearchBar from '../../User/Components/SearchBar';
import { PropertyContext } from '../../User/Context/HomeCardDataContext';

// Mock dependencies
vi.mock('axios'); // For geolocation reverse geocode
vi.mock('../../User/Components/API/HomeCardData', () => ({
    fetchPropertiesBySearch: vi.fn(),
}));

const mockSetProperties = vi.fn();

const renderSearchBar = () => {
    return render(
        <PropertyContext.Provider value={{ setProperties: mockSetProperties }}>
            <SearchBar />
        </PropertyContext.Provider>
    );
};

describe('SearchBar Component', () => {
    it('renders search inputs', () => {
        renderSearchBar();
        // Use getAllByPlaceholderText and take the first one if multiple are found, though specific selector is better.
        // The "Where are you going?" input.
        expect(screen.getByPlaceholderText(/Where are you going\?/i)).toBeInTheDocument();

        // Ant Design RangePicker usually renders inputs with placeholders like "Check-in" / "Check-out"
        expect(screen.getByPlaceholderText(/Check-in/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Check-out/i)).toBeInTheDocument();
    });

    it('updates location input', () => {
        renderSearchBar();
        const locationInput = screen.getByPlaceholderText(/Where are you going\?/i);
        fireEvent.change(locationInput, { target: { value: 'Paris' } });
        expect(locationInput.value).toBe('Paris');
    });
});
