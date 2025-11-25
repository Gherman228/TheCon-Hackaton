import AsyncStorage from '@react-native-async-storage/async-storage';
import { Clock, MapPin, Search, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
    Image,
    Keyboard,
    StyleSheet,
    Text,
    TextInput,
    TextInputSubmitEditingEvent,
    TouchableOpacity,
    View
} from 'react-native';

// IMPORTURI LOCALE
// FIX: Adăugăm importul useTheme
import { useTheme } from '../../app/context/ThemeContext';
interface LocationType {
    id: string;
    name: string;
    address?: string;
    category?: string;
    rating?: number;
    image_url?: string;
}

interface SearchBarProps {
    value: string;
    onChange: (text: string) => void;
    placeholder?: string;
    locations: LocationType[];
}

// --- Componenta Principală ---

export default function SearchBar({ value, onChange, placeholder = "Caută locații...", locations = [] }: SearchBarProps) {
    // FIX: Consumăm theme hook-ul
    const { colors, isDark } = useTheme(); 
    const [isFocused, setIsFocused] = useState(false);
    const [searchHistory, setSearchHistory] = useState<string[]>([]);
    const [suggestions, setSuggestions] = useState<LocationType[]>([]);
    const inputRef = useRef<TextInput>(null);

    // 1. Încărcarea Istoricului de Căutări
    useEffect(() => {
        const loadHistory = async () => {
            const history = await AsyncStorage.getItem('vibefinder_search_history');
            setSearchHistory(history ? JSON.parse(history) : []);
        };
        loadHistory();
    }, []);

    // 2. Logica Sugestiilor de Locații
    useEffect(() => {
        if (value.length >= 2 && locations.length > 0) {
            const query = value.toLowerCase();
            const matches = locations
                .filter(loc => 
                    loc.name?.toLowerCase().includes(query) ||
                    loc.category?.toLowerCase().includes(query) ||
                    loc.address?.toLowerCase().includes(query)
                )
                .slice(0, 4);
            setSuggestions(matches);
        } else {
            setSuggestions([]);
        }
    }, [value, locations]);

    // 3. Salvarea în Istoric
    const saveToHistory = async (term: string) => {
        if (!term.trim()) return;
        const history = await AsyncStorage.getItem('vibefinder_search_history');
        const parsedHistory: string[] = history ? JSON.parse(history) : [];
        
        const newHistory = [term, ...parsedHistory.filter(h => h !== term)].slice(0, 5);
        
        await AsyncStorage.setItem('vibefinder_search_history', JSON.stringify(newHistory));
        setSearchHistory(newHistory);
    };

    const handleSelect = (term: string) => {
        onChange(term);
        saveToHistory(term);
        setIsFocused(false);
        Keyboard.dismiss(); // Închide tastatura pe mobil
    };

    // Funcție wrapper pentru trimiterea din tastatură sau buton
    const handleEnterPress = (e?: TextInputSubmitEditingEvent) => {
        if (value.trim()) {
            saveToHistory(value);
        }
        setIsFocused(false);
        Keyboard.dismiss();
    };

    // Vizibilitatea Dropdown-ului
    const showDropdown = isFocused && (searchHistory.length > 0 || suggestions.length > 0);

    return (
        <View style={styles.container}>
            <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {/* Search Icon */}
                <Search color={colors.icon} size={20} style={styles.searchIcon} />

                {/* TextInput */}
                <TextInput
                    ref={inputRef}
                    value={value}
                    onChangeText={onChange}
                    onFocus={() => setIsFocused(true)}
                    // Adăugăm un delay pentru a permite click-ul pe sugestii înainte de blur
                    onBlur={() => setTimeout(() => setIsFocused(false), 200)} 
                    onSubmitEditing={handleEnterPress} // Trimite la apăsarea Enter
                    placeholder={placeholder}
                    placeholderTextColor={colors.icon}
                    style={[styles.textInput, { color: colors.text }]}
                />

                {/* Clear Button */}
                {value.length > 0 && (
                    <TouchableOpacity
                        onPress={() => onChange('')}
                        style={styles.clearButton}
                        activeOpacity={0.7}
                    >
                        <X color={colors.icon} size={16} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Dropdown Suggestions/History */}
            {showDropdown && (
                <View style={[styles.dropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    {/* Sugestii de Locații (Search Results) */}
                    {suggestions.length > 0 && (
                        <View style={styles.suggestionsSection}>
                            {suggestions.map((loc) => (
                                <TouchableOpacity
                                    key={loc.id}
                                    onPress={() => handleSelect(loc.name)}
                                    style={[styles.suggestionItem, { borderBottomColor: colors.border }]}
                                >
                                    {/* Image */}
                                    <Image 
                                        source={{ uri: loc.image_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=100' }} 
                                        style={styles.suggestionImage}
                                    />
                                    {/* Text Info */}
                                    <View style={styles.suggestionTextContainer}>
                                        <Text style={[styles.suggestionTitle, { color: colors.text }]} numberOfLines={1}>
                                            {loc.name}
                                        </Text>
                                        <View style={styles.suggestionSubtitleRow}>
                                            <MapPin color={colors.icon} size={12} />
                                            <Text style={[styles.suggestionSubtitle, { color: colors.textSecondary }]}>
                                                {loc.category} • ⭐ {loc.rating?.toFixed(1)}
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    {/* Istoric Căutări (Doar dacă nu sunt sugestii vizibile) */}
                    {searchHistory.length > 0 && suggestions.length === 0 && (
                        <View style={styles.historySection}>
                            <Text style={[styles.historyHeader, { color: colors.textSecondary }]}>
                                Căutări recente
                            </Text>
                            {searchHistory.slice(0, 4).map((term, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => handleSelect(term)}
                                    style={styles.historyItem}
                                >
                                    <Clock color={colors.icon} size={18} />
                                    <Text style={[styles.historyText, { color: colors.text }]}>{term}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>
            )}
        </View>
    );
}

// --- StyleSheet Adaptat ---

const styles = StyleSheet.create({
    container: {
        width: '100%',
        zIndex: 20, // Asigură că dropdown-ul apare deasupra altor elemente
        marginBottom: 8,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 56,
        borderRadius: 16,
        paddingHorizontal: 16,
        borderWidth: 1,
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 5,
    },
    searchIcon: {
        marginRight: 10,
    },
    textInput: {
        flex: 1,
        height: '100%',
        fontSize: 16,
    },
    clearButton: {
        padding: 8,
        borderRadius: 20,
    },

    // --- Dropdown Styles ---
    dropdown: {
        position: 'absolute',
        top: 64, // Sub input
        left: 0,
        right: 0,
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 8,
    },

    // Suggestions
    suggestionsSection: {
        padding: 8,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 8,
        paddingHorizontal: 8,
        borderRadius: 12,
    },
    suggestionImage: {
        width: 48,
        height: 48,
        borderRadius: 8,
        resizeMode: 'cover',
    },
    suggestionTextContainer: {
        flex: 1,
    },
    suggestionTitle: {
        fontWeight: '600',
        fontSize: 15,
    },
    suggestionSubtitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
    },
    suggestionSubtitle: {
        fontSize: 12,
    },

    // History
    historySection: {
        padding: 8,
        paddingTop: 0,
    },
    historyHeader: {
        paddingHorizontal: 8,
        paddingVertical: 6,
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 10,
        paddingHorizontal: 8,
        borderRadius: 12,
    },
    historyText: {
        fontSize: 15,
    },
});