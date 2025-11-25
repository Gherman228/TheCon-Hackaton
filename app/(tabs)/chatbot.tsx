import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    ScrollView as RNScrollView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// IMPORTURI LOCALE
import ChatMessage from '../../components/chatbot/ChatMessage';
import localLocations from '../../locatii.json';
import { useTheme } from '../context/ThemeContext';

// --- TIPIZARE ---
interface LocationData {
    name: string;
    address: string;
    coordinates: { lat: number; long: number };
    image_url: string;
    short_description: string;
    rating: number;
    category?: string;
    id?: string;
}

interface ChatMessageType {
    id: number;
    text: string;
    isUser: boolean;
}

interface ThemeColors {
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    icon: string;
    border: string;
    accent: string;
}

// --- AI FAKE RESPONSE LOGIC ---
const generateAiResponse = (userQuery: string, locations: LocationData[]): string => {
    const lowerQuery = userQuery.toLowerCase();
    let response = "Îmi pare rău, nu am înțeles exact. Reformulează te rog.";

    if (lowerQuery.includes('cafenea')) {
        const top = locations
            .filter(x => x.category?.includes('cafenea'))
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 3);

        response = "Iată cele mai bune cafenele:\n";
        top.forEach(c => {
            response += `\n* **${c.name}** – ⭐${c.rating} – 📍${c.address}`;
        });
        return response;
    }

    if (lowerQuery.includes('restaurant')) {
        const top = locations
            .filter(x => x.category?.includes('restaurant'))
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 3);

        response = "Top restaurante recomandate:\n";
        top.forEach(c => {
            response += `\n* **${c.name}** – ⭐${c.rating} – 📍${c.address}`;
        });
        return response;
    }

    if (lowerQuery.includes('rating')) {
        const top = locations.sort((a, b) => b.rating - a.rating).slice(0, 3);
        response = "⭐ Cele mai bune locații după rating:\n";
        top.forEach(c => {
            response += `\n* **${c.name}** – ⭐${c.rating}`;
        });
        return response;
    }

    return "Spune-mi dacă vrei o cafenea, restaurant sau loc cu rating mare! 😊";
};

export default function ChatbotPage() {
    const { colors, isDark } = useTheme();

    const [messages, setMessages] = useState<ChatMessageType[]>([
        {
            id: 1,
            text: "Bună! 👋 Sunt asistentul tău VibeFinder. Alege o sugestie de mai jos!",
            isUser: false
        }
    ]);

    const [quickSuggestions, setQuickSuggestions] = useState([
        "☕ Recomandă-mi o cafenea",
        "🍽️ Cele mai bune restaurante",
        "⭐ Locuri cu rating mare",
        "🌙 Unde pot ieși seara?"
    ]);

    const [isLoading, setIsLoading] = useState(false);

    const scrollViewRef = useRef<RNScrollView>(null);

    // --- Prelucrăm locațiile ---
    const locations = useMemo(() => {
        return localLocations.map((loc, index) => {
            let category = 'diverse';
            const name = loc.name.toLowerCase();
            const desc = loc.short_description.toLowerCase();

            if (name.includes('cafe') || desc.includes('cafea'))
                category = 'cafenea';
            else if (name.includes('restaurant') || desc.includes('tradițional'))
                category = 'restaurant';

            return { ...loc, id: index.toString(), category };
        });
    }, []);

    const scrollToBottom = () => {
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // --- Trimitem mesaj ---
    const handleSendMessage = async (message: string) => {
        if (!message || isLoading) return;

        // Trimitem mesajul userului
        const userMessage: ChatMessageType = {
            id: Date.now(),
            text: message,
            isUser: true
        };
        setMessages(prev => [...prev, userMessage]);

        // ✨ Scoatem sugestia apăsată din listă
        setQuickSuggestions(prev => prev.filter(s => s !== message));

        setIsLoading(true);

        // Fake delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        const aiReply = generateAiResponse(message, locations);

        const aiMessage: ChatMessageType = {
            id: Date.now() + 1,
            text: aiReply,
            isUser: false
        };

        setMessages(prev => [...prev, aiMessage]);

        setIsLoading(false);
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            
            {/* Header */}
            <LinearGradient colors={['#f97316', '#ea580c']} style={styles.headerContainer}>
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerContent}>
                        <View style={styles.headerIconBox}>
                            <Sparkles color="#fff" size={28} />
                        </View>
                        <View>
                            <Text style={styles.headerTitle}>Asistent AI</Text>
                            <Text style={styles.headerSubtitle}>Întreabă-mă despre locații</Text>
                        </View>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            {/* Chat */}
            <ScrollView
                ref={scrollViewRef}
                style={styles.messagesScrollView}
                contentContainerStyle={styles.messagesContent}
                showsVerticalScrollIndicator={false}
            >
                {messages.map(m => (
                    <ChatMessage
                        key={m.id}
                        message={m.text}
                        isUser={m.isUser}
                        colors={colors as ThemeColors}
                    />
                ))}

                {/* Sugestii – apar doar dacă mai există */}
                {quickSuggestions.length > 0 && !isLoading && (
                    <View style={styles.suggestionsContainer}>
                        <Text style={[styles.suggestionsLabel, { color: colors.textSecondary }]}>
                            Alege o întrebare:
                        </Text>

                        <View style={styles.suggestionsRow}>
                            {quickSuggestions.map((suggestion, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => handleSendMessage(suggestion)}
                                    style={[
                                        styles.suggestionButton,
                                        {
                                            backgroundColor: colors.card,
                                            borderColor: isDark ? colors.border : '#fed7aa'
                                        }
                                    ]}
                                    activeOpacity={0.7}
                                >
                                    <Text style={[styles.suggestionButtonText, { color: colors.text }]}>
                                        {suggestion}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

                {/* Loading */}
                {isLoading && (
                    <View style={styles.loadingContainer}>
                        <View style={[styles.aiAvatar, { backgroundColor: colors.accent }]}>
                            <Sparkles color="#fff" size={20} />
                        </View>
                        <View
                            style={[
                                styles.aiMessageBubble,
                                { backgroundColor: colors.card, borderColor: colors.border }
                            ]}
                        >
                            <Text style={[styles.aiLoadingText, { color: colors.textSecondary }]}>
                                Asistentul scrie...
                            </Text>
                        </View>
                    </View>
                )}
            </ScrollView>

            <View style={[styles.inputAreaDisabled, { borderTopColor: colors.border }]}>
                <Text style={[styles.disabledInputText, { color: colors.textSecondary }]}>
                    Folosește butoanele de mai sus.
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },

    headerContainer: {
        paddingHorizontal: 20,
        paddingBottom: 20,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20
    },
    headerContent: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10 },
    headerIconBox: {
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center'
    },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
    headerSubtitle: { color: '#fdd8c7', fontSize: 14 },

    messagesScrollView: { flex: 1 },
    messagesContent: { padding: 16, paddingBottom: 120, gap: 12 },

    suggestionsContainer: { marginTop: 15 },
    suggestionsLabel: { fontSize: 14, fontWeight: '600', marginBottom: 10 },
    suggestionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

    suggestionButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1
    },
    suggestionButtonText: { fontSize: 14, fontWeight: '500' },

    loadingContainer: { flexDirection: 'row', gap: 10, alignItems: 'center' },
    aiAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center'
    },
    aiMessageBubble: {
        padding: 12,
        borderRadius: 16,
        borderTopLeftRadius: 4,
        borderWidth: 1
    },
    aiLoadingText: { fontSize: 15, fontStyle: 'italic' },

    inputAreaDisabled: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    disabledInputText: {
        fontSize: 14,
        fontStyle: 'italic'
    }
});
