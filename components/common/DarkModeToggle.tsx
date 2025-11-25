import { Moon, Sun } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  TouchableOpacity
} from 'react-native';

// IMPORTURI LOCALE
import { useTheme } from '../../app/context/ThemeContext';
export default function DarkModeToggle() {
    // Obținem starea curentă și funcția de comutare din context
    const { isDark, toggleTheme, colors } = useTheme();
    
    // Animație pentru tranziția iconiței (înlocuiește Framer Motion)
    const rotateAnim = useRef(new Animated.Value(isDark ? 1 : 0)).current;

    // Efect pentru a declanșa animația la schimbarea temei
    useEffect(() => {
        Animated.timing(rotateAnim, {
            toValue: isDark ? 1 : 0,
            duration: 300,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
        }).start();
    }, [isDark, rotateAnim]);

    // Interpolarea pentru rotație (de la -180deg la 0deg)
    const rotate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'], 
    });

    return (
        <TouchableOpacity
            onPress={toggleTheme}
            // Stilizare dinamică pentru a imita fundalul blurat
            style={[styles.button, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }]}
            activeOpacity={0.8}
        >
            <Animated.View
                style={[
                    styles.iconWrapper,
                    { 
                        transform: [{ rotate: rotate }],
                        opacity: rotateAnim.interpolate({
                            inputRange: [0, 0.5, 1],
                            outputRange: [1, 0, 1],
                        })
                    }
                ]}
                key={isDark ? 'moon' : 'sun'}
            >
                {isDark ? (
                    <Moon color="#fff" size={20} />
                ) : (
                    <Sun color="#fff" size={20} />
                )}
            </Animated.View>
        </TouchableOpacity>
    );
}

// --- StyleSheet Adaptat ---

const styles = StyleSheet.create({
    button: {
        width: 44,
        height: 44,
        borderRadius: 22, // Rotund
        justifyContent: 'center',
        alignItems: 'center',
        // Shadow and blur need specialized libraries/modules in RN, sticking to base styles
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 4,
    },
    iconWrapper: {
        // Asigură că iconița rămâne centrată în timpul animației
    }
    // NOTA: Tailwind's backdrop-blur-sm este dificil de replicat nativ fără librării suplimentare.
});