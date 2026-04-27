import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCurrencyStore = create(
    persist(
        (set) => ({
            currency: 'INR', // Default
            symbol: '₹',
            setCurrency: (newCurrency) => {
                const symbols = { INR: '₹', USD: '$', EUR: '€', GBP: '£' };
                set({ currency: newCurrency, symbol: symbols[newCurrency] || '₹' });
            },
        }),
        {
            name: 'currency-storage',
        }
    )
);

export default useCurrencyStore;
