import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MapPin, Star } from 'lucide-react-native';
import React from 'react';
import {
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

// 1. IMPORTĂM JSON-UL
import rawLocations from '../../locatii.json';

// 2. IMPORTĂM COMPONENTELE NOI
import AudioPlayer from '../../components/common/AudioPlayer';
import FavoriteButton from '../../components/common/FavoriteButton';
import { useTheme } from '../context/ThemeContext';

export default function LocationDetailsScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const { colors, isDark } = useTheme(); // Hook pentru temă

    // Găsim locația
    const index = parseInt(typeof id === 'string' ? id : id[0], 10);
    const location = rawLocations[index];

    // Fallback dacă nu găsim locația
    if (!location) {
        return (
            <View style={[styles.center, { backgroundColor: colors.background }]}>
                <Text style={{ color: colors.text }}>Locația nu a fost găsită (Index: {id})</Text>
                <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
                    <Text style={{ color: colors.accent }}>Înapoi</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* HERO SECTION */}
                <View style={styles.heroContainer}>
                    <Image source={{ uri: location.image_url }} style={styles.heroImage} />
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.8)']}
                        style={styles.heroGradient}
                    />

                    {/* Buton Înapoi */}
                    <TouchableOpacity 
                        style={styles.backButton} 
                        onPress={() => router.back()}
                        activeOpacity={0.8}
                    >
                        <ArrowLeft color="#1e293b" size={24} />
                    </TouchableOpacity>

                    {/* Buton Favorite (Nou) */}
                    <View style={styles.favoriteButtonContainer}>
                        <FavoriteButton locationId={index.toString()} size="icon" />
                    </View>

                    <View style={styles.heroContent}>
                        <Text style={styles.heroTitle}>{location.name}</Text>
                        <View style={styles.addressRow}>
                            <MapPin size={16} color="#e2e8f0" />
                            <Text style={styles.heroAddress}>{location.address}</Text>
                        </View>
                    </View>
                </View>

                {/* CONTENT SECTION */}
                <View style={styles.contentContainer}>
                    <View style={[styles.card, { backgroundColor: colors.card }]}>
                        <View style={styles.headerRow}>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Despre locație</Text>
                            {/* FIX: Dynamic rating badge background */}
                            <View style={[styles.ratingBadge, { backgroundColor: isDark ? colors.card : '#fffbeb' }]}>
                                <Star size={16} color="#f59e0b" fill="#f59e0b" />
                                <Text style={styles.ratingText}>{location.rating}</Text>
                            </View>
                        </View>

                        {/* Descriere - FIX: Uses colors.textSecondary */}
                        <Text style={[styles.descriptionText, { color: colors.textSecondary }]}>
                            {location.short_description}
                        </Text>

                        {/* Audio Player (Nou) */}
                        <View style={styles.audioContainer}>
                            <AudioPlayer text={location.short_description} />
                        </View>

                        {/* Coordonate */}
                        {/* FIX: Dynamic coordinate box background and text */}
                        <View style={[styles.coordBox, { backgroundColor: isDark ? colors.card : '#ccfbf1', borderColor: colors.border }]}>
                            <MapPin size={14} color={isDark ? colors.accent : '#0d9488'} />
                            <Text style={[styles.coordText, { color: isDark ? colors.accent : '#0f766e' }]}>
                                GPS: {location.coordinates.lat}, {location.coordinates.long}
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    
    heroContainer: { height: 400, position: 'relative' },
    heroImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    heroGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 200 },
    
    backButton: { 
        position: 'absolute', 
        top: 50, 
        left: 20, 
        width: 40, 
        height: 40, 
        backgroundColor: 'rgba(255,255,255,0.9)', // Kept fixed light for contrast on dark image
        borderRadius: 20, 
        justifyContent: 'center', 
        alignItems: 'center', 
        zIndex: 10 
    },
    
    favoriteButtonContainer: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 10,
    },

    heroContent: { position: 'absolute', bottom: 40, left: 20, right: 20 },
    heroTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 4, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 4 },
    
    addressRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    heroAddress: { color: '#e2e8f0', fontSize: 14 },
    
    contentContainer: { padding: 20, marginTop: -30 },
    card: { 
        borderRadius: 24, 
        padding: 20, 
        shadowColor: '#000', 
        shadowOpacity: 0.05, 
        shadowRadius: 10, 
        elevation: 4,
        // Card background is set inline 
    },
    
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    
    ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    ratingText: { fontWeight: 'bold', color: '#b45309' },
    
    sectionTitle: { fontSize: 20, fontWeight: 'bold' },
    descriptionText: { fontSize: 16, lineHeight: 24, marginBottom: 20 },
    
    audioContainer: { marginBottom: 20 },

    coordBox: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 10, borderRadius: 8, alignSelf: 'flex-start', borderWidth: 1 },
    coordText: { fontSize: 13, fontWeight: '500' }
});