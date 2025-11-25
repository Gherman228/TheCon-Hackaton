import AsyncStorage from '@react-native-async-storage/async-storage';
import { Heart } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native';

// IMPORTURI LOCALE
import { useTheme } from '../../app/context/ThemeContext';
interface FavoriteButtonProps {
    locationId: string;
    // Nu folosim prop-urile className/size, ci le gestionăm prin stiluri
}

export default function FavoriteButton({ locationId }: FavoriteButtonProps) {
    const { colors } = useTheme();
    const [isFavorite, setIsFavorite] = useState(false);

    // 1. Verifică starea la montare și la schimbarea ID-ului
    useEffect(() => {
        const checkFavoriteStatus = async () => {
            try {
                const favorites = await AsyncStorage.getItem('vibefinder_favorites');
                const parsedFavorites: string[] = favorites ? JSON.parse(favorites) : [];
                setIsFavorite(parsedFavorites.includes(locationId));
            } catch (e) {
                console.error("Failed to check favorite status:", e);
            }
        };
        checkFavoriteStatus();
    }, [locationId]);

    // 2. Funcția de Toggle (Asincron)
    const toggleFavorite = async () => {
        try {
            const favoritesJSON = await AsyncStorage.getItem('vibefinder_favorites');
            const favorites: string[] = favoritesJSON ? JSON.parse(favoritesJSON) : [];
            let newFavorites: string[];

            if (isFavorite) {
                // Șterge din favorite
                newFavorites = favorites.filter(id => id !== locationId);
                setIsFavorite(false);
            } else {
                // Adaugă la favorite
                newFavorites = [...favorites, locationId];
                setIsFavorite(true);
            }
            
            await AsyncStorage.setItem('vibefinder_favorites', JSON.stringify(newFavorites));
        } catch (e) {
            Alert.alert("Eroare", "Nu s-a putut salva starea de favorit.");
            console.error("Failed to toggle favorite:", e);
        }
    };

    return (
        // Folosim TouchableOpacity pentru a simula butonul cu feedback tactil
        <TouchableOpacity
            onPress={toggleFavorite}
            style={[styles.button, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
        >
            {/* Înlocuim motion.div cu o View simplă (animația va fi gestionată separat, dar aici păstrăm structura) */}
            <View> 
                <Heart 
                    size={20} // Dimensiunea standard pentru icon
                    // Culorile dinamice (roșu pentru activ, icon pentru inactiv)
                    color={isFavorite ? '#ef4444' : colors.icon} 
                    fill={isFavorite ? '#ef4444' : 'transparent'} 
                />
            </View>
        </TouchableOpacity>
    );
}

// --- StyleSheet Adaptat ---

const styles = StyleSheet.create({
    button: {
        width: 44,
        height: 44,
        borderRadius: 22, // Formă rotundă
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1, // Folosim border din temă inline
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 6,
    },
});