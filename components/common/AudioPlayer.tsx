import * as Speech from 'expo-speech'; // Biblioteca nativă pentru voce
import { Volume2, VolumeX } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity } from 'react-native';

interface AudioPlayerProps {
  text: string;
}

export default function AudioPlayer({ text }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Valoare pentru animația de puls (scale)
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Cleanup: Oprește vorbirea dacă utilizatorul iese din pagină
    return () => {
      Speech.stop();
    };
  }, []);

  // Gestionarea animației
  useEffect(() => {
    if (isPlaying) {
      // Pornim o buclă infinită de pulsare
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.2, // Crește
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1, // Scade
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      // Oprim animația și resetăm
      scaleAnim.setValue(1);
    }
  }, [isPlaying]);

  const toggleSpeech = () => {
    if (isPlaying) {
      Speech.stop();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      Speech.speak(text, {
        language: 'ro-RO', // Română
        rate: 0.9,         // Viteză puțin mai lentă
        pitch: 1.0,
        // Când termină de vorbit, oprim starea
        onDone: () => setIsPlaying(false),
        onStopped: () => setIsPlaying(false),
        onError: () => setIsPlaying(false), 
      });
    }
  };

  return (
    <TouchableOpacity 
      onPress={toggleSpeech}
      style={styles.button}
      activeOpacity={0.8}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        {isPlaying ? (
          <VolumeX size={20} color="#9333ea" style={styles.icon} />
        ) : (
          <Volume2 size={20} color="#9333ea" style={styles.icon} />
        )}
      </Animated.View>
      
      <Text style={styles.text}>
        {isPlaying ? 'Oprește' : 'Ascultă Povestea'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start', // Butonul ocupă doar cât textul
    backgroundColor: 'rgba(255, 255, 255, 0.8)', // white/80
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e9d5ff', // purple-200
    marginTop: 12,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    color: '#1e293b', // slate-800
    fontWeight: '600',
    fontSize: 14,
  }
});