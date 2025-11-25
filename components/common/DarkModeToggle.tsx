import { Moon, Sun } from 'lucide-react-native';
import React, { useRef } from 'react';
import { Animated, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../app/context/ThemeContext'; // Importăm Contextul

export default function DarkModeToggle() {
  // Luăm starea și funcția din Context, nu mai folosim state local
  const { isDark, toggleTheme } = useTheme(); 
  
  const rotateAnim = useRef(new Animated.Value(isDark ? 1 : 0)).current;

  const handlePress = () => {
    // 1. Declanșăm animația
    Animated.timing(rotateAnim, {
      toValue: isDark ? 0 : 1, // Dacă e dark, mergem spre light (0), altfel spre 1
      duration: 300,
      useNativeDriver: true,
    }).start();

    // 2. Schimbăm tema global
    toggleTheme();
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-180deg'] // Rotire simplă
  });

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={styles.button}
      activeOpacity={0.7}
    >
      <Animated.View style={{ transform: [{ rotate: spin }] }}>
        {isDark ? (
          <Moon size={24} color="#fff" fill="transparent" />
        ) : (
          <Sun size={24} color="#fff" fill="transparent" />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
});