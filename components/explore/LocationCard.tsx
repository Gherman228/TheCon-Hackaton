import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Clock, Coffee, LucideIcon, MapPin, Sandwich, Star, Utensils, Wine } from 'lucide-react-native';
import React from 'react';
import {
  ColorValue // FIX 1: Import ColorValue for strict typing
  ,

  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

// IMPORTURI LOCALE
import { useTheme } from '../../app/context/ThemeContext';
import FavoriteButton from '../common/FavoriteButton';
// --- Definirea Icoanelor și Culorilor pe Categorie ---

// Setul de chei permise
type CategoryKeys = 'cafenea' | 'restaurant' | 'bar' | 'bistro' | 'diverse';

// Tipul pentru array-ul de culori (necesar pentru LinearGradient)
type GradientColorArray = [ColorValue, ColorValue];

const categoryIcons: Record<CategoryKeys, LucideIcon> = {
    cafenea: Coffee,
    restaurant: Utensils,
    bar: Wine,
    bistro: Sandwich,
    diverse: Coffee, 
};

// Maparea Culorilor (Tipizată strict ca GradientColorArray)
const categoryGradientColors: Record<CategoryKeys, GradientColorArray> = { // FIX 2: Tipizare Record
    cafenea: ['#f59e0b', '#f97316'], 
    restaurant: ['#f43f5e', '#ec4899'], 
    bar: ['#8b5cf6', '#6366f1'], 
    bistro: ['#10b981', '#14b8a6'], 
    diverse: ['#0d9488', '#06b6d4'], 
};

// --- Componenta Principală ---

export default function LocationCard({ location }: { location: any }) {
    const router = useRouter();
    const { colors } = useTheme();

    const category = (location.category?.toLowerCase() || 'diverse') as CategoryKeys;
    
    const CategoryIcon = categoryIcons[category];
    // FIX 3: Asigurăm că gradientul este de tip GradientColorArray
    const gradient = categoryGradientColors[category] || categoryGradientColors.diverse;

    const handleClick = () => {
        router.push(`/location/${location.id}`);
    };

    return (
        <TouchableOpacity 
            onPress={handleClick}
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.8}
        >
            {/* Image Container */}
            <View style={styles.imageContainer}>
                <Image 
                    source={{ uri: location.image_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600' }} 
                    style={styles.image} 
                    resizeMode="cover"
                />
                
                {/* Gradient Overlay */}
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.gradientOverlay}
                />
                
                {/* Category Badge - Top Left */}
                <LinearGradient
                    colors={gradient} // FIX: Tipul este acum corect
                    style={styles.categoryBadge}
                >
                    <View style={styles.categoryBadgeContent}>
                        <CategoryIcon color="#fff" size={14} />
                        <Text style={styles.categoryText}>{location.category || 'Diverse'}</Text>
                    </View>
                </LinearGradient>
                
                {/* Favorite Button - Top Right */}
                <View style={styles.favoriteButtonContainer}>
                    <FavoriteButton locationId={location.id} />
                </View>

                {/* Rating Badge */}
                {location.rating && (
                    <View style={[styles.ratingBadge, { backgroundColor: colors.card }]}>
                        <Star color="#f59e0b" fill="#f59e0b" size={16} />
                        <Text style={[styles.ratingText, { color: colors.text }]}>{location.rating.toFixed(1)}</Text>
                    </View>
                )}

                {/* Title Overlay */}
                <View style={styles.titleOverlay}>
                    <Text style={styles.titleText} numberOfLines={1}>
                        {location.name}
                    </Text>
                    <View style={styles.addressRow}>
                        <MapPin color="#e2e8f0" size={14} />
                        <Text style={styles.addressText} numberOfLines={1}>
                            {location.address}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Content */}
            <View style={styles.contentPadded}>
                {/* Description */}
                {location.description && (
                    <Text style={[styles.descriptionText, { color: colors.textSecondary }]} numberOfLines={2}>
                        {location.description}
                    </Text>
                )}

                {/* Quick Info Tags */}
                <View style={styles.tagsRow}>
                    <View style={[styles.tag, { borderColor: colors.border }]}>
                        <Clock color={colors.icon} size={14} />
                        <Text style={[styles.tagText, { color: colors.textSecondary }]}>Deschis acum</Text>
                    </View>
                    
                    {location.rating >= 4.5 && (
                        <LinearGradient
                            colors={['#f59e0b', '#f97316']} // Popular tag gradient
                            style={styles.popularTag}
                        >
                            <Text style={styles.popularTagText}>🔥 Popular</Text>
                        </LinearGradient>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );
}

// --- StyleSheet Adaptat ---

const styles = StyleSheet.create({
    card: {
        borderRadius: 24,
        overflow: 'hidden',
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 6,
        borderWidth: 1, 
    },

    // Image/Hero Section
    imageContainer: {
        height: 200,
        position: 'relative',
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    gradientOverlay: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
    },

    // Badges & Buttons
    categoryBadge: {
        position: 'absolute',
        top: 16,
        left: 16,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 3, elevation: 3,
    },
    categoryBadgeContent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    categoryText: { fontSize: 12, fontWeight: 'bold', color: '#fff', textTransform: 'uppercase' },

    favoriteButtonContainer: {
        position: 'absolute',
        top: 16,
        right: 16,
        zIndex: 10,
    },

    ratingBadge: {
        position: 'absolute',
        bottom: 16,
        right: 16,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3, elevation: 3,
        borderWidth: 1,
    },
    ratingText: { fontWeight: 'bold', fontSize: 14 },

    // Title Overlay
    titleOverlay: {
        position: 'absolute',
        bottom: 16,
        left: 16,
        right: 80, 
    },
    titleText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
        textShadowColor: 'rgba(0,0,0,0.8)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    addressRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    addressText: { color: '#e2e8f0', fontSize: 12 },

    // Content Tags
    contentPadded: { padding: 16 },
    descriptionText: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
    tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
        borderWidth: 1,
    },
    tagText: { fontSize: 12, fontWeight: '500' },

    popularTag: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
    popularTagText: { fontSize: 12, fontWeight: '500', color: '#fff' },
});