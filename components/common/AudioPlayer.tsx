import * as Speech from 'expo-speech';
import { Square, Volume2 } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity
} from 'react-native';

// IMPORTURI LOCALE
import { useTheme } from '../../app/context/ThemeContext';
interface AudioPlayerProps {
    text: string;
}

export default function AudioPlayer({ text }: AudioPlayerProps) {
    const { colors, isDark } = useTheme(); 
    const [isPlaying, setIsPlaying] = useState(false);
    const [isAvailable, setIsAvailable] = useState(true);
    
    // FIX: Corectarea tipului de referință. Trebuie să fie number sau null.
    const currentUtteranceId = useRef<number | null>(null);

    // Animație pentru puls
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Curăță funcțiile onEnd/onError la demontare
        return () => {
            Speech.stop();
        };
    }, []);

    // Efect pentru animația de puls
    useEffect(() => {
        if (isPlaying) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(scaleAnim, { toValue: 1.2, duration: 400, useNativeDriver: true }),
                    Animated.timing(scaleAnim, { toValue: 1.0, duration: 400, useNativeDriver: true }),
                ])
            ).start();
        } else {
            scaleAnim.setValue(1); 
            scaleAnim.stopAnimation();
        }
    }, [isPlaying, scaleAnim]);


    const toggleSpeech = async () => {
        if (!isAvailable) return;

        if (isPlaying) {
            Speech.stop();
            setIsPlaying(false);
            currentUtteranceId.current = null;
        } else {
            const availableVoices = await Speech.getAvailableVoicesAsync();
            const romanianVoice = availableVoices.find(v => v.language === 'ro-RO');

            const options = {
                language: 'ro-RO',
                rate: 0.9,
                pitch: 1,
                ...(romanianVoice && { voice: romanianVoice.identifier }) 
            };
            
            const onDone = () => {
                setIsPlaying(false);
                currentUtteranceId.current = null;
            };

            // 🛑 FIX: Folosim as unknown as number pentru a forța tipul corect.
            currentUtteranceId.current = Speech.speak(text, {
                ...options,
                onDone,
                onBoundary: () => {},
            }) as unknown as number; // <--- AICI ESTE CORECȚIA

            setIsPlaying(true);
        }
    };

    if (!isAvailable) return null; 

    // Calculăm culorile dinamice folosind isDark
    const buttonBg = isPlaying 
        ? isDark ? '#450a0a' : '#fee2e2' 
        : isDark ? colors.card : '#f3e8ff'; 

    const buttonBorder = isPlaying 
        ? isDark ? '#7f1d1d' : '#fca5a5'
        : isDark ? colors.border : '#d8b4fe';

    const buttonText = isPlaying 
        ? isDark ? '#fca5a5' : '#dc2626'
        : isDark ? colors.accent : '#8b5cf6';


    return (
        <TouchableOpacity
            onPress={toggleSpeech}
            style={[
                styles.button,
                { 
                    backgroundColor: buttonBg,
                    borderColor: buttonBorder,
                }
            ]}
            activeOpacity={0.7}
            disabled={!text}
        >
            <Animated.View
                style={[
                    styles.iconWrapper,
                    isPlaying && { transform: [{ scale: scaleAnim }] } 
                ]}
            >
                {isPlaying ? <Square color={buttonText} size={20} /> : <Volume2 color={buttonText} size={20} />}
            </Animated.View>
            <Text style={[styles.buttonText, { color: buttonText }]}>
                {isPlaying ? 'Oprește' : '🎧 Ascultă Povestea'}
            </Text>
        </TouchableOpacity>
    );
}

// --- StyleSheet Adaptat ---

const styles = StyleSheet.create({
    button: {
        width: '100%',
        height: 48,
        borderRadius: 12,
        borderWidth: 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 3,
    },
    iconWrapper: {
        marginRight: 8,
    },
    buttonText: {
        fontSize: 15,
        fontWeight: 'bold',
    },
});