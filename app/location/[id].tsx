import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Share from 'expo-sharing';
import { ArrowLeft, Clock, Coffee, Loader2, LucideIcon, Map, MapPin, MessageCircle, RotateCcw, Sandwich, Share2, Sparkles, Star, Utensils, Wine } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

// IMPORTURI LOCALE
import AudioPlayer from '../../components/common/AudioPlayer';
import FavoriteButton from '../../components/common/FavoriteButton';
import localLocations from '../../locatii.json';
import { useTheme } from '../context/ThemeContext';

// --- TIPIZARE (Interfață de bază) ---
interface LocationBase {
    name: string;
    address: string;
    coordinates: { lat: number; long: number; };
    image_url: string;
    short_description: string;
    rating: number;
    phone?: string;
    category?: string;
    description?: string;
    website?: string;
}

// Tipul final rezultat după mapare
interface LocationType extends LocationBase {
    id: string;
    latitude: number;
    longitude: number;
}

// --- TIP PENTRU CHEILE DE CATEGORIE ---
type CategoryKeys = 'cafenea' | 'restaurant' | 'bar' | 'bistro' | 'diverse';

// Funcție ajutătoare pentru a simula fetch-ul Base44
const fetchLocationById = (id: string): LocationType | null => {
    return localLocations.map((loc: LocationBase, index) => ({
        ...loc,
        id: index.toString(),
        latitude: loc.coordinates?.lat, 
        longitude: loc.coordinates?.long,
        category: loc.category || 'diverse', 
        description: loc.description || loc.short_description,
    })).find(loc => loc.id === id) as LocationType || null;
};

// Maparea Iconițelor (Tipizată cu Record<CategoryKeys, LucideIcon>)
const categoryIcons: Record<CategoryKeys, LucideIcon> = {
    cafenea: Coffee,
    restaurant: Utensils,
    bar: Wine,
    bistro: Sandwich,
    diverse: Coffee,
};

export default function LocationDetailsScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const { colors, isDark } = useTheme(); 
    
    const locationId = Array.isArray(id) ? id[0] : (typeof id === 'string' ? id : null);
    const [location, setLocation] = useState<LocationType | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (locationId) {
            const foundLocation = fetchLocationById(locationId);
            setLocation(foundLocation);
            setIsLoading(false);
        }
    }, [locationId]);

    const [vibeDescription, setVibeDescription] = useState<string | null>(null);
    const [showMap, setShowMap] = useState(false);
    const [isGeneratingVibe, setIsGeneratingVibe] = useState(false);

    // SIMULAREA FUNCȚIEI BASE44 LLM (folosim useCallback pentru memoizare)
    const generateVibe = useCallback(async () => {
        if (!location || isGeneratingVibe) return;
        setIsGeneratingVibe(true);
        
        await new Promise(resolve => setTimeout(resolve, 1500)); 
        
        setVibeDescription(`Imaginează-ți un refugiu boem, ascuns între ziduri vechi, unde fiecare cafea spune o poveste. Locul perfect să te deconectezi, cu un vibe de explorator și o comunitate caldă. E recomandarea noastră secretă!`);

        setIsGeneratingVibe(false);
    }, [location, isGeneratingVibe]);

    // Aplicăm logica asincronă în interiorul unui useEffect Sincron
    useEffect(() => {
        if (location && !vibeDescription && !isGeneratingVibe) {
            generateVibe();
        }
        return () => {}; 
    }, [location, generateVibe, vibeDescription, isGeneratingVibe]); 

    const revertToOriginal = () => {
        setVibeDescription(null);
    };

    const handleWhatsAppBooking = () => {
        if (!location) return;
        const message = `Bună! Vreau să fac o rezervare la ${location.name}, ${location.address}`;
        const phone = location.phone || '+40712345678'; 
        const whatsappUrl = `https://wa.me/${phone.replace(/[^0-9+]/g, '')}?text=${encodeURIComponent(message)}`;
        Linking.openURL(whatsappUrl); 
    };

    const handleShare = async () => {
        if (!location) return;
        const shareData = {
            message: `Verifică ${location.name} - ${location.description}. Vibe Finder: ${location.address}`,
            url: location.website || undefined, 
            title: location.name,
        };
        try {
            await Share.shareAsync(shareData.message, { dialogTitle: shareData.title });
        } catch (error) {
            console.error('Error sharing:', error);
            Alert.alert("Eroare", "Nu s-a putut iniția partajarea.");
        }
    };

    const openInGoogleMaps = () => {
        if (!location || !location.latitude || !location.longitude) {
            Alert.alert("Eroare", "Coordonatele GPS nu sunt disponibile.");
            return;
        }
        
        // FIX: Corectăm sintaxa URL-ului pentru iOS la o formă universală (http://maps.apple.com)
        const mapUrl = Platform.select({
            ios: `http://maps.apple.com/?q=${location.name}@${location.latitude},${location.longitude}`,
            android: `geo:${location.latitude},${location.longitude}?q=${location.latitude},${location.longitude}(${location.name})`,
        }); 
        
        if (mapUrl) {
            Linking.openURL(mapUrl);
        } else {
            // Fallback în cazul în care Platform.select eșuează
            Alert.alert("Eroare", "Sistemul nu a putut genera URL-ul hărții.");
        }
    };

    if (isLoading || !location) {
        return (
            <View style={[styles.center, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.accent} />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Se încarcă detaliile...</Text>
            </View>
        );
    }

    const categoryKey = (location.category?.toLowerCase() || 'diverse') as CategoryKeys; 
    const CategoryIcon = categoryIcons[categoryKey] || Coffee;
    const currentDescription = vibeDescription || location.description || location.short_description || 'O locație minunată de vizitat!';

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* HERO SECTION */}
                <View style={styles.heroContainer}>
                    <Image 
                        source={{ uri: location.image_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200' }} 
                        style={styles.heroImage} 
                    />
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.8)']}
                        style={styles.heroGradient}
                    />
                    
                    {/* Top Buttons */}
                    <View style={styles.topButtonsContainer}>
                        {/* Buton Înapoi */}
                        <TouchableOpacity 
                            onPress={() => router.back()}
                            style={[styles.topButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                            activeOpacity={0.8}
                        >
                            <ArrowLeft color={colors.text} size={24} />
                        </TouchableOpacity>

                        <View style={styles.topRightButtons}>
                            {/* Buton Map */}
                            <TouchableOpacity
                                onPress={() => setShowMap(!showMap)}
                                style={[styles.topButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                            >
                                <Map color={colors.accent} size={24} />
                            </TouchableOpacity>

                            {/* Buton Favorite */}
                            <FavoriteButton locationId={location.id} />
                        </View>
                    </View>

                    {/* Title Overlay */}
                    <View style={styles.heroTitleOverlay}>
                        {/* Category Badge */}
                        <View style={styles.categoryBadge}>
                            <CategoryIcon color="#fff" size={16} />
                            <Text style={styles.categoryText}>{location.category || 'Diverse'}</Text>
                        </View>

                        <View style={styles.titleRatingRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.heroTitleText}>{location.name}</Text>
                                <View style={styles.addressRow}>
                                    <MapPin color="#e2e8f0" size={16} />
                                    <Text style={styles.heroAddress}>{location.address}</Text>
                                </View>
                            </View>
                            
                            {location.rating && (
                                <View style={[styles.ratingPill, { backgroundColor: colors.card }]}>
                                    <Star color="#f59e0b" fill="#f59e0b" size={20} />
                                    <Text style={[styles.ratingPillText, { color: colors.text }]}>
                                        {location.rating.toFixed(1)}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>
                </View>

                {/* Map Section (Simple Animated View) */}
                {showMap && (
                    <View style={[styles.mapSectionContainer]}>
                        <TouchableOpacity 
                            onPress={openInGoogleMaps} 
                            style={[styles.mapButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                            accessibilityLabel="Deschide locația în Google Maps sau Apple Maps" 
                        >
                             <Map color={colors.accent} size={20} />
                             <Text style={[styles.mapButtonText, { color: colors.text }]}>
                                Deschide în Hărți (Google Maps/Apple Maps)
                             </Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* CONTENT SECTION */}
                <View style={styles.contentContainer}>
                    {/* Quick Info (Adaptat) */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickInfoRow}>
                        {/* Status Deschis/Închis */}
                        <View style={[styles.infoPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Clock color="#10b981" size={16} />
                            <Text style={[styles.infoPillText, { color: colors.text }]}>Deschis acum</Text>
                        </View>
                        {/* Popular */}
                        {location.rating >= 4.5 && (
                            <View style={[styles.infoPill, styles.popularPill]}>
                                <Text style={styles.popularPillText}>🔥 Popular</Text>
                            </View>
                        )}
                         {/* Categorie */}
                        <View style={[styles.infoPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <CategoryIcon color={colors.accent} size={16} />
                            <Text style={[styles.infoPillText, { color: colors.text }]}>{location.category || 'Diverse'}</Text>
                        </View>
                    </ScrollView>

                    {/* Description Card (FIXED) */}
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={styles.headerRow}>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Despre</Text>
                            
                            {/* AI Controls */}
                            <View style={styles.aiControlsRow}>
                                {isGeneratingVibe && (
                                    <View style={styles.aiLoading}>
                                        <Loader2 color="#a855f7" size={12} style={styles.aiLoaderIcon} />
                                        <Text style={styles.aiLoadingText}>AI...</Text>
                                    </View>
                                )}
                                {vibeDescription && !isGeneratingVibe && (
                                    <>
                                        <TouchableOpacity 
                                            onPress={revertToOriginal} 
                                            style={styles.aiControlButton} 
                                            accessibilityLabel="Revino la descrierea originală"
                                        >
                                            <RotateCcw color={colors.icon} size={16} />
                                        </TouchableOpacity>
                                        <TouchableOpacity 
                                            onPress={generateVibe} 
                                            style={[styles.aiControlButton, { backgroundColor: isDark ? '#3c185a' : '#f3e8ff' }]} 
                                            accessibilityLabel="Regenerează descrierea AI"
                                        >
                                            <Sparkles color="#a855f7" size={16} />
                                        </TouchableOpacity>
                                    </>
                                )}
                                {!vibeDescription && !isGeneratingVibe && (
                                    <TouchableOpacity
                                        onPress={generateVibe}
                                        style={[styles.aiGenerateButton, { backgroundColor: isDark ? '#3c185a' : '#f3e8ff' }]}
                                    >
                                        <Sparkles color="#a855f7" size={14} />
                                        <Text style={[styles.aiGenerateText]}>AI</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                        
                        {/* Descriere */}
                        <Text style={[styles.descriptionText, { color: colors.textSecondary }]}>
                            {currentDescription}
                        </Text>

                        {vibeDescription && (
                            <Text style={[styles.aiVibeTag, { color: isDark ? '#d8b4fe' : '#a855f7' }]}>
                                <Sparkles size={12} style={styles.aiVibeTagIcon} />
                                Generat cu AI
                            </Text>
                        )}

                        {/* Audio Player */}
                        <View style={styles.audioContainer}>
                            <AudioPlayer text={currentDescription} />
                        </View>
                        
                        {/* Coordonate - Rămâne ca o referință rapidă */}
                        <View style={[styles.coordBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <MapPin color={colors.accent} size={14} />
                            <Text style={[styles.coordText, { color: colors.textSecondary }]}>
                                GPS: {location.latitude}, {location.longitude}
                            </Text>
                        </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionButtonGrid}>
                        <TouchableOpacity
                            onPress={handleWhatsAppBooking}
                            style={styles.actionButtonPrimary}
                            activeOpacity={0.8}
                        >
                            <MessageCircle color="#fff" size={20} />
                            <Text style={styles.actionButtonTextPrimary}>Rezervă</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setShowMap(!showMap)}
                            style={[styles.actionButtonSecondary, { borderColor: colors.accent, backgroundColor: isDark ? colors.card : '#fff' }]}
                            activeOpacity={0.8}
                        >
                            <Map color={colors.accent} size={20} />
                            <Text style={[styles.actionButtonTextSecondary, { color: colors.accent }]}>Hartă</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Share Button */}
                    <TouchableOpacity
                        onPress={handleShare}
                        style={[styles.shareButton, { backgroundColor: colors.background }]}
                        activeOpacity={0.7}
                    >
                        <Share2 color={colors.icon} size={18} />
                        <Text style={[styles.shareButtonText, { color: colors.icon }]}>Distribuie această locație</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 10, fontSize: 16 },
    
    // --- HERO SECTION ---
    heroContainer: { height: 350, position: 'relative' },
    heroImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    heroGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%' },
    
    // Top Buttons
    topButtonsContainer: { position: 'absolute', top: 50, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', zIndex: 10 },
    topRightButtons: { flexDirection: 'row', gap: 8, alignItems: 'center' },
    topButton: { 
        width: 44, 
        height: 44, 
        borderRadius: 22, 
        justifyContent: 'center', 
        alignItems: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 5,
        borderWidth: 1,
    },

    // Title Overlay
    heroTitleOverlay: { position: 'absolute', bottom: 20, left: 24, right: 24 },
    categoryBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', marginBottom: 12 },
    categoryText: { fontSize: 13, fontWeight: '600', color: '#fff', textTransform: 'capitalize' },
    titleRatingRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 },
    heroTitleText: { fontSize: 32, fontWeight: 'bold', color: '#fff', textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 3 },
    addressRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
    heroAddress: { color: '#e2e8f0', fontSize: 14 },

    ratingPill: { 
        paddingHorizontal: 16, 
        paddingVertical: 8, 
        borderRadius: 16, 
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 6,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 3,
    },
    ratingPillText: { fontWeight: 'bold', fontSize: 18 },

    // --- CONTENT SECTION ---
    contentContainer: { paddingHorizontal: 20, marginTop: -30 },
    
    // Map Section (Simple alternative to Leaflet)
    mapSectionContainer: { marginHorizontal: 20, marginTop: 10, marginBottom: 10 },
    mapButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 16, borderWidth: 1, gap: 10, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3, elevation: 3 },
    mapButtonText: { fontSize: 16, fontWeight: '600' },

    // Quick Info Row
    quickInfoRow: { paddingBottom: 10, gap: 12 },
    infoPill: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 8, 
        paddingHorizontal: 16, 
        paddingVertical: 10, 
        borderRadius: 12,
        borderWidth: 1,
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1,
    },
    infoPillText: { fontSize: 14, fontWeight: '500' },
    popularPill: { backgroundColor: '#f97316', borderColor: '#f97316' },
    popularPillText: { fontSize: 14, fontWeight: '700', color: '#fff' },

    // Card
    card: { 
        borderRadius: 24, 
        padding: 20, 
        marginTop: 10,
        borderWidth: 1,
        shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 5,
    },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 20, fontWeight: 'bold' },
    descriptionText: { fontSize: 16, lineHeight: 24, marginBottom: 10 },
    audioContainer: { marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderColor: '#e2e8f0' },
    
    // AI Controls
    aiControlsRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    aiLoading: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    aiLoadingText: { fontSize: 12, fontWeight: '500', color: '#a855f7' },
    aiLoaderIcon: { transform: [{ rotate: '45deg' }] }, // Animation will be handled by RN
    aiControlButton: { padding: 4, borderRadius: 8, },
    aiGenerateButton: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, },
    aiGenerateText: { fontSize: 12, fontWeight: '600', color: '#a855f7' },
    aiVibeTag: { fontSize: 12, fontWeight: '500', flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
    aiVibeTagIcon: { marginRight: 4 }, // Added missing style declaration
    
    // Coordonate
    coordBox: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 10, borderRadius: 8, alignSelf: 'flex-start', borderWidth: 1, marginTop: 15 },
    coordText: { fontSize: 13, fontWeight: '500' },

    // Action Buttons
    actionButtonGrid: { flexDirection: 'row', gap: 10, marginTop: 20 },
    actionButtonPrimary: { 
        flex: 1, 
        height: 56, 
        borderRadius: 16, 
        backgroundColor: '#10b981', // Green for WhatsApp
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        gap: 8, 
        shadowColor: '#10b981', shadowOpacity: 0.3, shadowRadius: 8, elevation: 8,
    },
    actionButtonTextPrimary: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

    actionButtonSecondary: { 
        flex: 1, 
        height: 56, 
        borderRadius: 16, 
        borderWidth: 2, 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        gap: 8, 
    },
    actionButtonTextSecondary: { fontWeight: 'bold', fontSize: 16 },
    
    // Share Button
    shareButton: { 
        paddingVertical: 12, 
        borderRadius: 12, 
        marginTop: 10, 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        gap: 8 
    },
    shareButtonText: { fontSize: 14, fontWeight: '600' }
});