import { useRouter } from 'expo-router';
import { MapPin, Star } from 'lucide-react-native';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import FavoriteButton from '../common/FavoriteButton'; // Importăm componenta creată mai sus

interface LocationCardProps {
  location: {
    id: string;
    name: string;
    address: string;
    short_description?: string;
    description?: string;
    image_url?: string;
    category?: string;
    rating?: number;
  };
}

export default function LocationCard({ location }: LocationCardProps) {
  const router = useRouter();

  // Gestionăm fallback pentru imagine dacă lipsește
  const imageUrl = location.image_url || 'https://images.unsplash.com/photo-1554118811-1e0d58224f24';

  return (
    <TouchableOpacity 
      style={styles.card} 
      activeOpacity={0.95}
      onPress={() => router.push(`/location/${location.id}`)}
    >
      {/* Container Imagine */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
        
        {/* Overlay Gradient (Simulat prin fundal semitransparent) */}
        <View style={styles.overlay} />

        {/* Favorite Button (Stânga Sus) */}
        <View style={styles.favoriteWrapper}>
            <FavoriteButton locationId={location.id} />
        </View>

        {/* Rating Badge (Dreapta Sus) */}
        {location.rating && (
            <View style={styles.ratingBadge}>
                <Star size={12} color="#f59e0b" fill="#f59e0b" />
                <Text style={styles.ratingText}>{location.rating.toFixed(1)}</Text>
            </View>
        )}
      </View>
      
      {/* Conținut Text */}
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>{location.name}</Text>
          {location.category && (
              <Text style={styles.categoryBadge}>{location.category}</Text>
          )}
        </View>

        <View style={styles.row}>
          <MapPin size={14} color="#0d9488" />
          <Text style={styles.address} numberOfLines={1}>{location.address}</Text>
        </View>

        <Text style={styles.description} numberOfLines={2}>
            {location.short_description || location.description}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  imageContainer: {
    height: 180,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  favoriteWrapper: {
    position: 'absolute',
    top: 12,
    left: 12,
    zIndex: 10,
  },
  ratingBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    flex: 1,
    marginRight: 8,
  },
  categoryBadge: {
    fontSize: 10,
    fontWeight: '600',
    color: '#0f766e',
    backgroundColor: '#ccfbf1',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  address: {
    fontSize: 13,
    color: '#64748b',
    flex: 1,
  },
  description: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
  }
});