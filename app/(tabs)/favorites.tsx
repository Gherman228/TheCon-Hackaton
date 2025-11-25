import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { Heart, MapPin, Trash2 } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// IMPORTURI LOCALE
import LocationCard from '../../components/explore/LocationCard';
import localLocations from '../../locatii.json';
import { useTheme } from '../context/ThemeContext';

// --- TIPIZARE (Interfață de bază, similară cu ce ai în JSON) ---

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

// Tipul final rezultat după mapare
interface LocationType extends LocationBase {
    id: string;
}

// Funcție ajutătoare pentru a prelua locațiile complete din JSON
const getAllLocationsWithIds = () => {
    return localLocations.map((loc: LocationBase, index) => ({ 
        ...loc,
        id: index.toString(),
        description: loc.short_description || loc.description || '', 
    })) as LocationType[];
};

export default function FavoritesPage() {
    const router = useRouter();
    const { colors, isDark } = useTheme(); 
    
    const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const allLocations = useMemo(getAllLocationsWithIds, []);

    // Funcția asincronă care conține logica de fetch
    const fetchFavorites = useCallback(async () => {
        setIsLoading(true);
        try {
            const storedFavorites = await AsyncStorage.getItem('vibefinder_favorites');
            const favorites = storedFavorites ? JSON.parse(storedFavorites) : [];
            setFavoriteIds(favorites);
        } catch (error) {
            console.error("Eroare la încărcarea favoritelor:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // FIX: Apelăm funcția asincronă în interiorul unui useCallback/useFocusEffect sincron
    useFocusEffect(
        React.useCallback(() => {
            fetchFavorites(); 
            // Returnăm o funcție de curățare sincronă (obligatoriu pentru useFocusEffect/useEffect)
            return () => {}; 
        }, [fetchFavorites])
    );

    const clearAllFavorites = () => {
        Alert.alert(
            'Ștergere Favorite',
            'Ești sigur că vrei să ștergi toate locațiile favorite?',
            [
                { text: 'Anulează', style: 'cancel' },
                { 
                    text: 'Șterge Tot', 
                    onPress: async () => {
                        await AsyncStorage.setItem('vibefinder_favorites', '[]');
                        setFavoriteIds([]);
                    },
                    style: 'destructive'
                },
            ]
        );
    };

    // Filtrarea locațiilor pe baza ID-urilor salvate
    const favoriteLocations = allLocations.filter(loc => favoriteIds.includes(loc.id));

    // --- RENDER ---
    return (
        <View style={[styles.fullScreen, { backgroundColor: colors.background }]}>
             <StatusBar barStyle="light-content" />

            {/* Header */}
            <LinearGradient
                colors={['#ef4444', '#ec4899']} // Red-500 to Pink-500
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerContent}>
                        <View style={styles.headerTitleRow}>
                            <View style={styles.headerIconBox}>
                                <Heart color="#fff" fill="#fff" size={28} />
                            </View>
                            <View>
                                <Text style={styles.headerTitle}>Favorite</Text>
                                <Text style={styles.headerSubtitle}>
                                    {favoriteLocations.length} {favoriteLocations.length === 1 ? 'locație salvată' : 'locații salvate'}
                                </Text>
                            </View>
                        </View>

                        {favoriteLocations.length > 0 && (
                            <TouchableOpacity
                                onPress={clearAllFavorites}
                                style={[styles.clearButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
                            >
                                <Trash2 color="#fff" size={20} />
                            </TouchableOpacity>
                        )}
                    </View>
                </SafeAreaView>
            </LinearGradient>

            {/* Content */}
            <View style={styles.contentContainer}>
                {isLoading ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" color="#ef4444" />
                        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Se încarcă favoritele...</Text>
                    </View>
                ) : favoriteLocations.length === 0 ? (
                    // Starea GOL (Adaptată)
                    <View style={styles.centerContainer}>
                        <View style={[styles.emptyIconBox, { backgroundColor: isDark ? colors.card : '#fef2f2' }]}>
                            <Heart color="#fca5a5" size={60} />
                        </View>
                        <Text style={[styles.emptyTitle, { color: colors.text }]}>Nicio locație favorită</Text>
                        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                            Apasă pe ♥ pentru a salva locațiile tale preferate și le vei găsi aici.
                        </Text>
                        
                        {/* Buton Explorează */}
                        <TouchableOpacity
                            onPress={() => router.push('/(tabs)/explore')}
                            style={styles.exploreButton}
                            activeOpacity={0.8}
                        >
                            <MapPin color="#fff" size={20} />
                            <Text style={styles.exploreButtonText}>Explorează Locații</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    // Lista de Favorite (Folosim FlatList)
                    <FlatList
                        data={favoriteLocations}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => <LocationCard location={item} />}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                    />
                )}

                {/* Tip (Adaptat) */}
                {favoriteLocations.length > 0 && (
                    <View style={[styles.tipBox, { backgroundColor: isDark ? colors.card : '#fef2f2', borderColor: isDark ? colors.border : '#fee2e2' }]}>
                        <Text style={[styles.tipText, { color: colors.textSecondary }]}>
                            💡 Tip: Poți elimina o locație din favorite apăsând din nou pe ♥
                        </Text>
                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    fullScreen: { flex: 1 },
    header: { paddingBottom: 30, paddingHorizontal: 24, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
    headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10 },
    headerIconBox: { width: 56, height: 56, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 5, elevation: 5 },
    headerTitle: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
    headerSubtitle: { color: '#fdd9e6', fontSize: 14, marginTop: 2 },
    
    clearButton: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginTop: 10 },

    contentContainer: { flex: 1, paddingHorizontal: 24, paddingVertical: 16 },
    
    // Lista de Favorite
    listContent: { paddingBottom: 20, gap: 16 },

    // Tip Box
    tipBox: { 
        borderRadius: 16, 
        padding: 16, 
        marginTop: 16, 
        borderWidth: 1, 
        marginBottom: 20 
    },
    tipText: { fontSize: 14, textAlign: 'center' },

    // Stări de Încărcare și Gol
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 40 },
    loadingText: { marginTop: 10, fontSize: 16 },
    
    emptyIconBox: { 
        width: 112, 
        height: 112, 
        borderRadius: 24, 
        marginBottom: 24, 
        alignItems: 'center', 
        justifyContent: 'center', 
        shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 5,
    },
    emptyTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
    emptySubtitle: { fontSize: 15, textAlign: 'center', marginBottom: 32, maxWidth: 280 },
    
    exploreButton: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        paddingHorizontal: 24, 
        height: 48, 
        borderRadius: 12, 
        gap: 8, 
        backgroundColor: '#ef4444', // Red-500
        shadowColor: '#ef4444', shadowOpacity: 0.4, shadowRadius: 8, elevation: 8,
    },
    exploreButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});