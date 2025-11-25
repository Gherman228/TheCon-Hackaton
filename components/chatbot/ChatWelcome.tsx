import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ChatWelcome({ onSelect }: { onSelect: (text: string) => void }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" />
      <Text style={styles.loading}>Se încarcă detaliile...</Text>

      <Text style={styles.subtitle}>Sugestii rapide:</Text>

      <TouchableOpacity style={styles.btn} onPress={() => onSelect("Recomandă-mi o cafenea")}>
        <Text style={styles.btnText}>☕ Recomandă-mi o cafenea</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btn} onPress={() => onSelect("Cele mai bune restaurante")}>
        <Text style={styles.btnText}>🍽️ Cele mai bune restaurante</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btn} onPress={() => onSelect("Locuri cu rating mare")}>
        <Text style={styles.btnText}>⭐ Locuri cu rating mare</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btn} onPress={() => onSelect("Unde pot ieși seara?")}>
        <Text style={styles.btnText}>🌙 Unde pot ieși seara?</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: 'center' },
  loading: { color: 'white', marginTop: 10, marginBottom: 20 },
  subtitle: { color: 'white', alignSelf: 'flex-start', marginBottom: 10 },
  btn: {
    backgroundColor: '#1c1f27',
    padding: 12,
    width: '100%',
    borderRadius: 25,
    marginBottom: 12,
  },
  btnText: { color: 'white', fontSize: 15 },
});
