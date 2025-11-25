import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { List, Map as MapIcon, SlidersHorizontal } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// IMPORTURI LOCALE
import LocationCard from '../../components/explore/LocationCard';
import MapView from '../../components/explore/MapView';
import SearchBar from '../../components/explore/SearchBar';
import localLocations from '../../locatii.json';
import { useTheme } from '../context/ThemeContext';

// --- TIPIZARE (Interfețe pentru compatibilitate cu MapView.tsx) ---

// Tipul de bază al unui obiect din localLocations.json
interface LocationBase {
    name: string;
    address: string;
    coordinates: { lat: number; long: number; };
    image_url: string;
    short_description: string;
    rating: number; 
    category?: string; 
    description?: string;
}

// Tipul final, după maparea și adăugarea coordonatelor de top-level
interface LocationType {
    id: string;
    description: string;
    rating: number;
    category: string;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    image_url: string;
    short_description: string;
}

// Interfață pentru Culorile Tematice
interface ThemeColors {
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    icon: string;
    border: string;
    accent: string;
}

// --- SIMULARE FETCH/QUERY CU DEDUCERE CATEGORIE ---
const useLocations = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [locations, setLocations] = useState<LocationType[]>([]);

    useFocusEffect(
        React.useCallback(() => {
            const initialLocations = localLocations.map((loc: LocationBase, index) => {
                const name = loc.name ? loc.name.toLowerCase() : '';
                const desc = loc.short_description ? loc.short_description.toLowerCase() : '';

                // 🛑 LOGICA DE DEDUCERE A CATEGORIEI (Fix pentru filtrare și chatbot)
                let deducedCategory = 'diverse';
                if (name.includes('cafe') || desc.includes('cafea') || name.includes('coffee') || name.includes('bread and coffee')) {
                    deducedCategory = 'cafenea';
                } else if (name.includes('restaurant') || desc.includes('tradițional') || name.includes('trattoria') || name.includes('pizzeria')) {
                    deducedCategory = 'restaurant';
                } else if (name.includes('bistro') || name.includes('food')) {
                    deducedCategory = 'bistro';
                } else if (name.includes('bar') || name.includes('pub') || name.includes('tea house')) {
                    deducedCategory = 'bar'; 
                } else if (name.includes('smoothie')) {
                    deducedCategory = 'diverse';
                }
                
                return {
                    id: index.toString(),
                    description: loc.short_description || '',
                    rating: loc.rating || 4.0, 
                    category: deducedCategory, // <-- Category este acum definit și mapat
                    name: loc.name,
                    address: loc.address,
                    image_url: loc.image_url,
                    short_description: loc.short_description,
                    // Mapează coordonatele imbricate
                    latitude: loc.coordinates?.lat || 0, 
                    longitude: loc.coordinates?.long || 0,
                } as LocationType;
            });

            setLocations(initialLocations);
            return () => { };
        }, [])
    );

    return { locations, isLoading };
};


// --- Componente Noi Adaptate (cu Tipizare Props) ---

interface CategoryFilterProps {
    selected: string;
    onChange: (value: string) => void;
    categories: { label: string; value: string }[];
    colors: ThemeColors;
}

const CategoryFilter = ({ selected, onChange, categories, colors }: CategoryFilterProps) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryFilterContainer}>
        {categories.map(cat => (
            <TouchableOpacity 
                key={cat.value}
                onPress={() => onChange(cat.value)}
                style={[
                    styles.categoryButton,
                    { backgroundColor: selected === cat.value ? colors.accent : colors.card, borderColor: colors.border },
                    selected !== cat.value && { borderColor: colors.border }
                ]}
            >
                <Text style={[
                    styles.categoryButtonText, 
                    { color: selected === cat.value ? '#fff' : colors.text }
                ]}>
                    {cat.label}
                </Text>
            </TouchableOpacity>
        ))}
    </ScrollView>
);

interface WelcomeHeaderProps {
    locationCount: number;
    colors: ThemeColors;
}

const WelcomeHeader = ({ locationCount, colors }: WelcomeHeaderProps) => (
    <LinearGradient 
        colors={['#0d9488', '#14b8a6']}
        style={styles.headerContainer}
    >
        <SafeAreaView edges={['top']}>
            <View style={styles.headerContent}>
                <Text style={styles.headerTitle}>Salut, Explorer!</Text>
                <Text style={styles.headerSubtitle}>
                    {locationCount} locații așteaptă să fie descoperite.
                </Text>
            </View>
        </SafeAreaView>
    </LinearGradient>
);


// --- Pagina Principală ---

export default function ExploreScreen() {
    const { colors, isDark } = useTheme(); 
    const { locations, isLoading } = useLocations();

    const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    // Categorii statice
    const availableCategories = [
        { label: 'Toate', value: 'all' },
        { label: 'Cafenele', value: 'cafenea' }, 
        { label: 'Restaurante', value: 'restaurant' },
        { label: 'Bar & Pub', value: 'bar' }, // Inclus pub și bar
        { label: 'Bistro', value: 'bistro' },
        { label: 'Altele', value: 'diverse' },
    ];


    // Logica de Filtrare 
    const filteredLocations = useMemo(() => {
        let result = locations;
        
        // Filter by category
        if (selectedCategory !== 'all') {
            result = result.filter(loc => loc.category && loc.category.toLowerCase() === selectedCategory.toLowerCase());
        }
        
        // Filter by search
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(loc => 
                loc.name?.toLowerCase().includes(query) ||
                loc.address?.toLowerCase().includes(query) ||
                loc.description?.toLowerCase().includes(query) ||
                loc.category?.toLowerCase().includes(query)
            );
        }
        
        return result;
    }, [locations, searchQuery, selectedCategory]);

    // Extragerea logicii ternare (SonarQube fix)
    const isListViewActive = viewMode === 'list';
    const isMapViewActive = viewMode === 'map';
    
    // Stiluri dinamice bazate pe starea View Toggle
    const toggleListStyle = { 
        backgroundColor: isListViewActive ? colors.accent : colors.card,
        borderColor: isListViewActive ? 'transparent' : colors.border
    };
    const toggleMapStyle = { 
        backgroundColor: isMapViewActive ? colors.accent : colors.card,
        borderColor: isMapViewActive ? 'transparent' : colors.border
    };

    return (
        <View style={[styles.screen, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "light-content"} /> 
            
            <WelcomeHeader locationCount={locations.length} colors={colors} />

            <View style={[styles.controlsContainer, { backgroundColor: colors.background }]}>
                <SearchBar 
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Caută cafenele, restaurante..."
                    locations={locations} 
                />

                <CategoryFilter 
                    selected={selectedCategory}
                    onChange={setSelectedCategory}
                    categories={availableCategories}
                    colors={colors}
                />

                {/* View Toggle */}
                <View style={styles.toggleRow}>
                    <TouchableOpacity
                        onPress={() => setViewMode('list')}
                        style={[
                            styles.toggleButton,
                            toggleListStyle, 
                        ]}
                        activeOpacity={0.7}
                    >
                        <List size={20} color={isListViewActive ? '#fff' : colors.text} />
                        <Text style={[styles.toggleButtonText, { color: isListViewActive ? '#fff' : colors.text }]}>Listă</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => setViewMode('map')}
                        style={[
                            styles.toggleButton,
                            toggleMapStyle, 
                        ]}
                        activeOpacity={0.7}
                    >
                        <MapIcon size={20} color={isMapViewActive ? '#fff' : colors.text} />
                        <Text style={[styles.toggleButtonText, { color: isMapViewActive ? '#fff' : colors.text }]}>Hartă</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Content */}
            <View style={styles.mainContent}>
                {isLoading ? (
                    <View style={styles.centerLoading}>
                        <ActivityIndicator size="large" color={colors.accent} />
                        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Se încarcă...</Text>
                    </View>
                ) : filteredLocations.length === 0 ? (
                    <View style={styles.centerEmpty}>
                        <View style={[styles.emptyIconContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <SlidersHorizontal size={36} color={colors.icon} />
                        </View>
                        <Text style={[styles.emptyTitle, { color: colors.text }]}>Nu am găsit locații</Text>
                        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Încearcă alt termen de căutare sau altă categorie</Text>
                    </View>
                ) : (
                    viewMode === 'list' ? (
                        <FlatList
                            data={filteredLocations}
                            keyExtractor={(item) => item.id}
                            renderItem={({ item }) => <LocationCard location={item} />}
                            contentContainerStyle={styles.listContent}
                            showsVerticalScrollIndicator={false}
                        />
                    ) : (
                        <View style={styles.mapContainer}>
                            <MapView locations={filteredLocations} />
                        </View>
                    )
                )}
            </View>
        </View>
    );
}

// --- StyleSheet Adaptat ---

const styles = StyleSheet.create({
    screen: { flex: 1 }, 
    headerContainer: { paddingBottom: 24, paddingHorizontal: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
    headerContent: { marginTop: 10 },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
    headerSubtitle: { color: '#ccfbf1', fontSize: 14 },

    controlsContainer: { 
        paddingHorizontal: 20, 
        paddingVertical: 15, 
        marginBottom: 10,
    },

    toggleRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
    toggleButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'transparent',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
    },
    toggleButtonText: { fontSize: 14, fontWeight: '600' },

    // Filtru Categorii
    categoryFilterContainer: { marginBottom: 12, marginHorizontal: -20, paddingHorizontal: 20 },
    categoryButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
    },
    categoryButtonText: {
        fontSize: 14,
        fontWeight: '500',
    },


    mainContent: { flex: 1, paddingHorizontal: 20 },
    listContent: { paddingBottom: 120, paddingTop: 5, gap: 16 },
    mapContainer: { height: '100%', borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 5 },

    // Stări
    centerLoading: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 80 },
    loadingText: { marginTop: 10, fontSize: 16 },

    centerEmpty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 80 },
    emptyIconContainer: { 
        width: 80, 
        height: 80, 
        borderRadius: 16, 
        marginBottom: 16, 
        alignItems: 'center', 
        justifyContent: 'center',
        borderWidth: 1,
    },
    emptyTitle: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
    emptySubtitle: { fontSize: 14, textAlign: 'center' },
});