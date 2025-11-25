import { LinearGradient } from 'expo-linear-gradient';
import { Send, Sparkles } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList, KeyboardAvoidingView, Platform,
    StatusBar,
    StyleSheet,
    Text, TextInput, TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Importăm componentele și datele locale
import ChatMessage from '../../components/chatbot/ChatMessage';
import localLocations from '../../locatii.json';

interface Message {
  id: number;
  text: string;
  isUser: boolean;
}

export default function ChatbotScreen() {
    const flatListRef = useRef<FlatList>(null);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(true);
    
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 1,
            text: "Bună! 👋 Sunt asistentul tău VibeFinder. Îți pot recomanda cafenele și restaurante. Cu ce te pot ajuta?",
            isUser: false
        }
    ]);

    const quickSuggestions = [
        "☕ Recomandă-mi o cafenea",
        "🍽️ Cele mai bune restaurante",
        "⭐ Locuri cu rating mare",
        "🌙 Unde pot ieși seara?"
    ];

    // Funcție care face scroll automat la ultimul mesaj
    useEffect(() => {
        setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
    }, [messages]);

    const handleSendMessage = async (textOverride?: string) => {
        const messageText = textOverride || inputValue;
        if (!messageText.trim() || isLoading) return;

        // 1. Adăugăm mesajul utilizatorului
        const userMessage = { id: Date.now(), text: messageText, isUser: true };
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setShowSuggestions(false);
        setIsLoading(true);

        // 2. Simulăm "gândirea" AI-ului (Mock Logic)
        setTimeout(() => {
            // Aici ar veni apelul către API-ul Base44 real
            // Momentan, alegem o locație random din JSON pentru demo
            const randomLoc = localLocations[Math.floor(Math.random() * localLocations.length)];
            
            const responseText = `Pentru "${messageText}", îți recomand cu drag:\n\n📍 **${randomLoc.name}**\n⭐ Rating: ${randomLoc.rating}\n🏠 Adresă: ${randomLoc.address}\n\n${randomLoc.short_description}`;

            const aiMessage = {
                id: Date.now() + 1,
                text: responseText,
                isUser: false
            };
            
            setMessages(prev => [...prev, aiMessage]);
            setIsLoading(false);
        }, 1500); // Așteptăm 1.5 secunde să pară real
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Header */}
            <LinearGradient colors={['#ea580c', '#f97316']} style={styles.header}>
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerContent}>
                        <View style={styles.iconContainer}>
                            <Sparkles size={24} color="#fff" />
                        </View>
                        <View>
                            <Text style={styles.headerTitle}>Chatbot AI</Text>
                            <Text style={styles.headerSubtitle}>Recomandări inteligente</Text>
                        </View>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            {/* Zona de Chat */}
            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
                style={{ flex: 1 }}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={item => item.id.toString()}
                    renderItem={({ item }) => <ChatMessage message={item.text} isUser={item.isUser} />}
                    contentContainerStyle={styles.listContent}
                    ListFooterComponent={
                        isLoading ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="small" color="#f97316" />
                                <Text style={styles.loadingText}>Se scrie răspunsul...</Text>
                            </View>
                        ) : null
                    }
                />

                {/* Sugestii Rapide */}
                {showSuggestions && !isLoading && (
                    <View style={styles.suggestionsContainer}>
                        <FlatList 
                            data={quickSuggestions}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(item) => item}
                            contentContainerStyle={{ paddingHorizontal: 16 }}
                            renderItem={({ item }) => (
                                <TouchableOpacity 
                                    style={styles.suggestionChip}
                                    onPress={() => handleSendMessage(item)}
                                >
                                    <Text style={styles.suggestionText}>{item}</Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                )}

                {/* Input */}
                <View style={styles.inputContainer}>
                    <TextInput
                        value={inputValue}
                        onChangeText={setInputValue}
                        placeholder="Întreabă-mă orice..."
                        placeholderTextColor="#94a3b8"
                        style={styles.input}
                        onSubmitEditing={() => handleSendMessage()}
                    />
                    <TouchableOpacity 
                        style={[styles.sendButton, !inputValue.trim() && styles.disabledButton]}
                        onPress={() => handleSendMessage()}
                        disabled={!inputValue.trim() || isLoading}
                    >
                        <Send size={20} color="#fff" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    header: { paddingHorizontal: 20, paddingBottom: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
    headerContent: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
    iconContainer: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
    headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.9)' },
    listContent: { padding: 20, paddingBottom: 10 },
    loadingContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 10, marginBottom: 10 },
    loadingText: { color: '#94a3b8', fontSize: 13 },
    suggestionsContainer: { height: 50, marginBottom: 10 },
    suggestionChip: { backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: '#fed7aa', height: 36 },
    suggestionText: { color: '#c2410c', fontSize: 13, fontWeight: '600' },
    inputContainer: { flexDirection: 'row', padding: 16, paddingTop: 10, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f1f5f9', alignItems: 'center', gap: 10 },
    input: { flex: 1, height: 48, backgroundColor: '#f1f5f9', borderRadius: 24, paddingHorizontal: 20, fontSize: 16, color: '#334155' },
    sendButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#f97316', justifyContent: 'center', alignItems: 'center' },
    disabledButton: { opacity: 0.5, backgroundColor: '#cbd5e1' }
});