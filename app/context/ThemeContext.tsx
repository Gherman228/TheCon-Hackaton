import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

// --- Interface Definitions for TypeScript Safety ---
interface ThemeColors {
    background: string;
    card: string;
    text: string;
    textSecondary: string; // FIX: Added to resolve the TypeScript error
    icon: string;
    border: string;
    accent: string;
}

interface ThemeContextType {
    theme: 'light' | 'dark';
    toggleTheme: () => Promise<void>;
    isDark: boolean;
    colors: ThemeColors;
}
// ----------------------------------------------------

// Culorile globale
export const Colors: { light: ThemeColors; dark: ThemeColors } = {
    light: {
        background: '#f8fafc',
        card: '#ffffff',
        text: '#1e293b',
        textSecondary: '#475569', // FIX: Defined secondary text color (Gray-600)
        icon: '#475569',
        border: '#e2e8f0',
        accent: '#0d9488', // Teal-600
    },
    dark: {
        background: '#0f172a', // Dark Slate
        card: '#1e293b',
        text: '#f8fafc',
        textSecondary: '#cbd5e1', // FIX: Defined secondary text color (Gray-300)
        icon: '#cbd5e1',
        border: '#334155',
        accent: '#14b8aa', // Teal-400
    }
};

// Set context to undefined initially for hook error checking
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const ThemeProviderComponent = ({ children }: { children: React.ReactNode }) => {
    const systemScheme = useColorScheme();
    const [theme, setTheme] = useState<'light' | 'dark'>('light');

    // 1. Încărcăm tema la pornirea aplicației
    useEffect(() => {
        const loadTheme = async () => {
            const savedTheme = await AsyncStorage.getItem('vibefinder_theme');
            if (savedTheme) {
                setTheme(savedTheme as 'light' | 'dark');
            } else if (systemScheme) {
                setTheme(systemScheme);
            }
        };
        loadTheme();
    }, [systemScheme]); 

    // 2. Funcția pentru a schimba tema
    const toggleTheme = async () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        await AsyncStorage.setItem('vibefinder_theme', newTheme);
    };

    // 3. Starea curentă și culorile
    const isDark = theme === 'dark';
    const colors = Colors[theme];

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, isDark, colors }}> 
            {children}
        </ThemeContext.Provider>
    );
};

// Hook-ul custom cu verificare de eroare
export const useTheme = (): ThemeContextType => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

// Export-uri necesare
export const ThemeProvider = ThemeProviderComponent;
export default ThemeProviderComponent;