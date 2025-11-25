import { Search, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

interface SearchBarProps {
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder = "Caută locații..." }: SearchBarProps) {
  // State pentru a gestiona culoarea bordurii la focus
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[
      styles.container, 
      isFocused && styles.containerFocused
    ]}>
      {/* Iconița de Search */}
      <Search 
        size={20} 
        color={isFocused ? "#0d9488" : "#94a3b8"} 
        style={styles.searchIcon} 
      />

      {/* Câmpul de Input */}
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange} // În RN este onChangeText, nu onChange
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        returnKeyType="search" // Schimbă butonul de enter în "Search"
      />

      {/* Butonul de Clear (X) - apare doar dacă ai scris ceva */}
      {value.length > 0 && (
        <TouchableOpacity 
          onPress={() => onChange('')}
          style={styles.clearButton}
          activeOpacity={0.7}
        >
          <X size={16} color="#94a3b8" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    height: 56, // h-14
    borderRadius: 16, // rounded-2xl
    borderWidth: 2,
    borderColor: '#e2e8f0', // slate-200
    paddingHorizontal: 12,
    // Umbre subtile
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  containerFocused: {
    borderColor: '#0d9488', // teal-500 (Culoarea activă)
    backgroundColor: '#f0fdfa', // teal-50 (foarte subtil)
  },
  searchIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#334155', // slate-700
  },
  clearButton: {
    padding: 4,
    borderRadius: 12,
    backgroundColor: '#f1f5f9', // slate-100
    marginLeft: 8,
  },
});