import AsyncStorage from '@react-native-async-storage/async-storage';
import { Heart } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, TouchableOpacity } from 'react-native';

interface FavoriteButtonProps {
  locationId: string;
  size?: 'default' | 'icon';
  // className nu există în RN, folosim stiluri
}

export default function FavoriteButton({ locationId, size = 'default' }: FavoriteButtonProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  
  // Valoare pentru animația de scalare (puls)
  const scaleValue = useRef(new Animated.Value(1)).current;

  // 1. Verificăm la încărcare dacă e favorit
  useEffect(() => {
    checkFavoriteStatus();
  }, [locationId]);

  const checkFavoriteStatus = async () => {
    try {
      const stored = await AsyncStorage.getItem('favorites');
      const favorites = stored ? JSON.parse(stored) : [];
      setIsFavorite(favorites.includes(locationId));
    } catch (e) {
      console.log('Error checking favorite:', e);
    }
  };

  // 2. Funcția de animație (în loc de Framer Motion)
  const animateHeart = () => {
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 1.3, // Mărește la 130%
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleValue, {
        toValue: 1, // Revine la normal cu efect de arc
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // 3. Logica de Toggle
  const toggleFavorite = async () => {
    try {
      // Declanșăm animația
      animateHeart();

      const stored = await AsyncStorage.getItem('favorites');
      let favorites = stored ? JSON.parse(stored) : [];

      if (isFavorite) {
        // Șterge din favorite
        favorites = favorites.filter((id: string) => id !== locationId);
        setIsFavorite(false);
      } else {
        // Adaugă la favorite
        favorites.push(locationId);
        setIsFavorite(true);
      }

      await AsyncStorage.setItem('favorites', JSON.stringify(favorites));
    } catch (e) {
      console.log('Error toggling favorite:', e);
    }
  };

  return (
    <TouchableOpacity 
      style={[
        styles.button, 
        size === 'icon' ? styles.sizeIcon : styles.sizeDefault
      ]}
      onPress={(e) => {
        // Pe mobil, TouchableOpacity gestionează de obicei propagarea, 
        // dar e bine să avem funcția izolată
        e.stopPropagation?.(); 
        toggleFavorite();
      }}
      activeOpacity={0.7}
    >
      <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
        <Heart 
          size={size === 'icon' ? 24 : 20} 
          color={isFavorite ? "#ef4444" : "#94a3b8"} // Red-500 sau Slate-400
          fill={isFavorite ? "#ef4444" : "transparent"} 
        />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // Fundal alb semitransparent
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sizeDefault: {
    padding: 8,
    borderRadius: 20, // Rotund
  },
  sizeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20, // Cerc perfect
    padding: 0,
  }
});