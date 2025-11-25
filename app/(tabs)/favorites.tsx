import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { Heart } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../context/ThemeContext';

// Componente Locale
import LocationCard from '../../components/explore/LocationCard';
import localLocations from '../../locatii.json';

export default function FavoritesScreen() {
    const router = useRouter();
    const { colors, isDark } = useTheme(); 
    const [favorites, setFavorites] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            loadFavorites();
        }, [])
    );

    const loadFavorites = async () => {
        setIsLoading(true);
        try {
            const storedFavorites = await AsyncStorage.getItem('favorites');
            const favoriteIds = storedFavorites ? JSON.parse(storedFavorites) : [];

            const allLocationsWithIds = localLocations.map((loc, index) => ({
                ...loc,
                id: index.toString(),
                description: loc.short_description
            }));

            const favs = allLocationsWithIds.filter(loc => favoriteIds.includes(loc.id));
            setFavorites(favs);
        } catch (error) {
            console.error("Eroare la încărcarea favoritelor:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}> 
            {/* Header Gradient (Keeping pink/red branding) */}
            <LinearGradient
                colors={['#ef4444', '#ec4899']} 
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerContent}>
                        <View style={styles.headerIconContainer}>
                            <Heart size={24} color="#fff" fill="#fff" />
                        </View>
                        <View>
                            <Text style={styles.headerTitle}>Favorite</Text>
                            <Text style={styles.headerSubtitle}>
                                {favorites.length} {favorites.length === 1 ? 'locație salvată' : 'locații salvate'}
                            </Text>
                        </View>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <View style={styles.mainContent}>
                {isLoading ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" color="#ef4444" />
                        <Text style={[styles.loadingText, { color: colors.icon }]}>Se încarcă...</Text> 
                    </View>
                ) : favorites.length === 0 ? (
                    <View style={styles.centerContainer}>
                        <View style={[styles.emptyIconContainer, { backgroundColor: isDark ? colors.card : '#fee2e2' }]}>
                            <Heart size={48} color={isDark ? colors.accent : '#f87171'} /> 
                        </View>
                        <Text style={[styles.emptyTitle, { color: colors.text }]}>Nicio locație favorită</Text> 
                        <Text style={[styles.emptySubtitle, { color: colors.icon }]}>
                            Mergi la 'Explore' și apasă pe inimă pentru a salva locurile preferate.
                        </Text>
                        
                        <TouchableOpacity 
                            style={styles.exploreButton}
                            onPress={() => router.push('/(tabs)/explore')}
                        >
                            <Text style={styles.exploreButtonText}>Descoperă Locații</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <FlatList
                        data={favorites}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => <LocationCard location={item} />}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                    />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 }, 
    header: { paddingBottom: 24, paddingHorizontal: 24, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
    headerContent: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10 },
    headerIconContainer: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
    headerSubtitle: { color: '#fef2f2', fontSize: 14 },
    
    mainContent: { flex: 1, paddingHorizontal: 20, marginTop: -20 },
    listContent: { paddingBottom: 40, paddingTop: 20, gap: 16 },
    
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 40 },
    loadingText: { marginTop: 10 }, 
    
    emptyIconContainer: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    emptyTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
    emptySubtitle: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40, marginBottom: 24 },
    
    exploreButton: { backgroundColor: '#ef4444', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
    exploreButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});