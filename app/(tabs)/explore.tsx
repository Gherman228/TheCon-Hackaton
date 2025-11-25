import { LinearGradient } from 'expo-linear-gradient';
import { List, Map as MapIcon } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import LocationCard from '../../components/explore/LocationCard';
import MapView from '../../components/explore/MapView';
import SearchBar from '../../components/explore/SearchBar';
import localLocations from '../../locatii.json';
import { useTheme } from '../context/ThemeContext';

export default function ExploreScreen() {
    const { colors, isDark } = useTheme(); 
    const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
    const [searchQuery, setSearchQuery] = useState<string>('');

    const locations = useMemo(() => {
        return localLocations.map((loc, index) => ({
            ...loc,
            id: index.toString(),
            description: loc.short_description
        }));
    }, []);

    const filteredLocations = useMemo(() => {
        if (!searchQuery.trim()) return locations;
        const query = searchQuery.toLowerCase();
        return locations.filter((loc) => 
            loc.name.toLowerCase().includes(query) ||
            loc.address.toLowerCase().includes(query)
        );
    }, [locations, searchQuery]);

    const Header = () => (
        <LinearGradient 
            colors={isDark ? ['#0f766e', '#115e59'] : ['#0d9488', '#14b8a6']} 
            style={styles.headerContainer}
        >
            <SafeAreaView edges={['top']}>
                <View style={styles.headerContent}>
                    <Text style={styles.headerTitle}>Descoperă</Text>
                    <Text style={styles.headerSubtitle}>
                        {filteredLocations.length} locații în apropiere
                    </Text>
                </View>
            </SafeAreaView>
        </LinearGradient>
    );

    return (
        <View style={[styles.screen, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "light-content"} /> 
            <Header />

            <View style={styles.mainContent}>
                <View style={styles.controlsRow}>
                    <View style={{ flex: 1 }}>
                        <SearchBar 
                            value={searchQuery}
                            onChange={setSearchQuery}
                            placeholder="Caută locații..."
                        />
                    </View>

                    <View style={styles.togglesContainer}>
                        {/* List View Toggle */}
                        <TouchableOpacity 
                            onPress={() => setViewMode('list')} 
                            style={[
                                styles.toggleBtn, 
                                { backgroundColor: colors.card }, 
                                viewMode === 'list' && { backgroundColor: colors.accent } 
                            ]}
                            activeOpacity={0.7}
                        >
                            <List size={20} color={viewMode === 'list' ? '#fff' : colors.icon} />
                        </TouchableOpacity>

                        {/* Map View Toggle */}
                        <TouchableOpacity 
                            onPress={() => setViewMode('map')} 
                            style={[
                                styles.toggleBtn, 
                                { backgroundColor: colors.card },
                                viewMode === 'map' && { backgroundColor: colors.accent } 
                            ]}
                            activeOpacity={0.7}
                        >
                            <MapIcon size={20} color={viewMode === 'map' ? '#fff' : colors.icon} />
                        </TouchableOpacity>
                    </View>
                </View>

                {viewMode === 'list' ? (
                    <FlatList
                        data={filteredLocations}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => <LocationCard location={item} />} 
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                    />
                ) : (
                    <MapView locations={filteredLocations} />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1 }, 
    headerContainer: { paddingBottom: 24, paddingHorizontal: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
    headerContent: { marginTop: 10 },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
    headerSubtitle: { color: '#ccfbf1', fontSize: 14 },
    mainContent: { flex: 1, marginTop: -25, paddingHorizontal: 20 },
    controlsRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
    togglesContainer: { flexDirection: 'row', gap: 8 },
    toggleBtn: { 
        width: 56, 
        height: 56, 
        borderRadius: 16, 
        justifyContent: 'center', 
        alignItems: 'center', 
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 2 }, 
        shadowOpacity: 0.05, 
        shadowRadius: 4, 
        elevation: 2 
    },
    listContent: { paddingBottom: 100, paddingTop: 5, gap: 16 }
});