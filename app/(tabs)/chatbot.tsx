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


// --- TIPIZARE (INTERFATA) PENTRU DATE ---
interface LocationData {
    name: string;
    address: string;
    coordinates: { lat: number; long: number; };
    image_url: string;
    short_description: string;
    rating: number;
    category?: string; 
    id?: string;
}

// Tip pentru Mesaje
interface ChatMessageType {
    id: number;
    text: string;
    isUser: boolean;
}

// Tip pentru culorile temei (pentru a fi pasat către ChatMessage)
interface ThemeColors {
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    icon: string;
    border: string;
    accent: string;
}

// --- SIMULARE LLM / LOGICA DE RĂSPUNS ---
const generateAiResponse = (userQuery: string, locations: LocationData[]): string => {
    // Logica de răspuns este menținută pentru a procesa sugestiile
    const lowerQuery = userQuery.toLowerCase();
    let response = "Îmi pare rău, nu am înțeles exact. Te rog reformulează întrebarea?";

    if (lowerQuery.includes('cafenea') || lowerQuery.includes('cafe')) {
        const topCafes = locations
            .filter(loc => loc.category && loc.category.toLowerCase().includes('cafenea')) 
            .sort((a, b) => (b.rating || 0) - (a.rating || 0))
            .slice(0, 3);
        
        if (topCafes.length > 0) {
            response = `Absolut! ☕ Cele mai bune cafenele cu rating mare sunt:\n`;
            topCafes.forEach(cafe => {
                response += `\n* **${cafe.name}** (⭐${cafe.rating || 'N/A'} - 📍${cafe.address.split(',')[0].trim()})`;
            });
            response += `\n\nSper să găsești vibe-ul perfect!`;
        } else {
            response = "Nu am găsit cafenele în lista curentă. Încearcă o altă categorie!";
        }
    } else if (lowerQuery.includes('restaurant') || lowerQuery.includes('restaurante')) {
        const topRestaurants = locations
            .filter(loc => loc.category && loc.category.toLowerCase().includes('restaurant'))
            .sort((a, b) => (b.rating || 0) - (a.rating || 0))
            .slice(0, 3);

        if (topRestaurants.length > 0) {
             response = `🍽️ Am câteva recomandări excelente de restaurante:\n`;
            topRestaurants.forEach(res => {
                response += `\n* **${res.name}** (⭐${res.rating || 'N/A'} - 📍${res.address.split(',')[0].trim()})`;
            });
            response += `\n\nPoftă bună!`;
        } else {
             response = "Nu am găsit restaurante în lista curentă. Caută altceva?";
        }
    } else if (lowerQuery.includes('rating mare') || lowerQuery.includes('cele mai bune')) {
        const topRated = locations
            .sort((a, b) => (b.rating || 0) - (a.rating || 0))
            .slice(0, 3);
        
        if (topRated.length > 0) {
            response = `⭐ Iată locurile noastre de top, bazate pe rating:\n`;
            topRated.forEach(loc => {
                response += `\n* **${loc.name}** (Categoria: ${loc.category || 'N/A'} - ⭐${loc.rating || 'N/A'})`;
            });
            response += `\n\nAlege-l pe cel care sună cel mai bine!`;
        }
    } else {
        // Răspunsul pentru orice altceva, deși această ramură nu va fi atinsă dacă eliminăm input-ul liber
        response = "Sunt aici să te ajut! Gândește-te la ce tip de loc ai vrea să vizitezi (cafenea, restaurant, muzeu) și unde, și voi face o recomandare din lista noastră! 😊";
    }

    return response;
};


export default function ChatbotPage() {
    const { colors, isDark } = useTheme(); 
    
    const [messages, setMessages] = useState<ChatMessageType[]>([
        {
            id: 1,
            text: "Bună! 👋 Sunt asistentul tău VibeFinder. Îți pot recomanda cafenele și restaurante în funcție de preferințele tale. Cu ce te pot ajuta?",
            isUser: false
        }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false); 
    // Mărim showSuggestions la true pentru că utilizatorul nu mai are input liber
    const [showSuggestions, setShowSuggestions] = useState(true); 
    
    const scrollViewRef = useRef<RNScrollView>(null); 

    const quickSuggestions = [
        "☕ Recomandă-mi o cafenea",
        "🍽️ Cele mai bune restaurante",
        "⭐ Locuri cu rating mare",
        "🌙 Unde pot ieși seara?"
    ];

    const locations = useMemo(() => {
        return localLocations.map((loc, index) => {
            const name = loc.name ? loc.name.toLowerCase() : '';
            const desc = loc.short_description ? loc.short_description.toLowerCase() : '';

            // LOGICA DE DEDUCERE A CATEGORIEI
            let deducedCategory = 'diverse';
            if (name.includes('cafe') || desc.includes('cafea') || name.includes('coffee') || name.includes('bread and coffee')) {
                deducedCategory = 'cafenea';
            } else if (name.includes('restaurant') || desc.includes('tradițional') || name.includes('trattoria') || name.includes('pizzeria')) {
                deducedCategory = 'restaurant';
            } else if (name.includes('bistro') || name.includes('food')) {
                deducedCategory = 'bistro';
            } else if (name.includes('bar') || name.includes('pub') || name.includes('tea house')) {
                deducedCategory = 'bar'; 
            } else if (name.includes('smoothie')) {
                deducedCategory = 'diverse';
            }
            
            return {
                ...loc,
                id: index.toString(),
                rating: loc.rating || 4.0, 
                category: deducedCategory 
            } as LocationData;
        });
    }, []);
    

    const scrollToBottom = () => {
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true }); 
        }, 50); 
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Funcția principală care trimite un mesaj (preia doar string-ul din sugestie)
    const handleSendMessage = async (message: string) => { // Nu mai acceptă null
        const messageText = message; // Acum message este întotdeauna un string din sugestie
        if (!messageText.trim() || isLoading) return;

        const userMessage: ChatMessageType = {
            id: Date.now(),
            text: messageText,
            isUser: true
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        
        // Nu mai avem input liber, așa că sugestiile pot rămâne ascunse sau afișate după primul mesaj
        setShowSuggestions(false); 
        setIsLoading(true);

        try {
            await new Promise(resolve => setTimeout(resolve, 1500)); 
            
            const responseText = generateAiResponse(messageText, locations);

            const aiMessage: ChatMessageType = {
                id: Date.now() + 1,
                text: responseText,
                isUser: false
            };

            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            const errorMessage: ChatMessageType = {
                id: Date.now() + 1,
                text: "Scuze, am întâmpinat o problemă. Te rog încearcă din nou! 😅",
                isUser: false
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };
    
    // Funcție dummy pentru input-ul dezactivat
    const handlePressSend = () => {
        // Functie necesara pentru TextInput (care acum este eliminat vizual)
        // Daca l-am pastra, ar trebui sa dam Alert: "Foloseste o sugestie de mai jos."
    };


    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <LinearGradient
                colors={['#f97316', '#ea580c']}
                style={styles.headerContainer}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerContent}>
                        <View style={styles.headerIconBox}>
                            <Sparkles color="#fff" size={28} />
                        </View>
                        <View>
                            <Text style={styles.headerTitle}>Asistent AI</Text>
                            <Text style={styles.headerSubtitle}>Întreabă-mă orice despre locații</Text>
                        </View>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            {/* Messages Container */}
            <ScrollView
                ref={scrollViewRef}
                style={styles.messagesScrollView}
                contentContainerStyle={styles.messagesContent}
                showsVerticalScrollIndicator={false}
            >
                {messages.map((message) => (
                    <ChatMessage 
                        key={message.id}
                        message={message.text}
                        isUser={message.isUser}
                        colors={colors as ThemeColors}
                    />
                ))}
                
                {/* Quick Suggestions - Acum sunt modul principal de interacțiune */}
                {(!isLoading || messages.length === 1) && (
                    <View style={styles.suggestionsContainer}>
                        <Text style={[styles.suggestionsLabel, { color: colors.textSecondary }]}>
                            {messages.length === 1 ? 'Alege o opțiune:' : 'Sugestii rapide:'}
                        </Text>
                        <View style={styles.suggestionsRow}>
                            {quickSuggestions.map((suggestion, index) => (
                                <TouchableOpacity
                                    key={index}
                                    // FIX: handleSendMessage primește direct string-ul
                                    onPress={() => handleSendMessage(suggestion)}
                                    style={[
                                        styles.suggestionButton,
                                        { 
                                            backgroundColor: colors.card,
                                            borderColor: isDark ? colors.border : '#fed7aa', 
                                        }
                                    ]}
                                    activeOpacity={0.7}
                                    disabled={isLoading} // Blocăm butoanele în timpul încărcării
                                >
                                    <Text style={[styles.suggestionButtonText, { color: colors.text }]}>
                                        {suggestion}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

                {/* AI Loading State */}
                {isLoading && (
                    <View style={styles.loadingContainer}>
                        <View style={[styles.aiAvatar, { backgroundColor: colors.accent }]}>
                            <Sparkles color="#fff" size={20} />
                        </View>
                        <View style={[styles.aiMessageBubble, { backgroundColor: colors.card, borderColor: colors.border }]}>
                             <Text style={[styles.aiLoadingText, { color: colors.textSecondary }]}>Asistentul se gândește...</Text>
                        </View>
                    </View>
                )}
            </ScrollView>

            {/* Input Area - Eliminat input-ul liber și butonul de trimitere */}
            <View style={[styles.inputAreaDisabled, { borderTopColor: colors.border, backgroundColor: colors.card }]}> 
                 <Text style={[styles.disabledInputText, { color: colors.textSecondary }]}>
                    Folosește butoanele de mai sus pentru a interacționa.
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },

    // --- Header Styles ---
    headerContainer: { paddingHorizontal: 20, paddingBottom: 20, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
    headerContent: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10 },
    headerIconBox: { width: 56, height: 56, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 5, elevation: 5 },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
    headerSubtitle: { color: '#fdd8c7', fontSize: 14 },

    // --- Messages Styles ---
    messagesScrollView: { flex: 1 },
    messagesContent: { padding: 16, paddingBottom: 100, gap: 12 },

    // Quick Suggestions
    suggestionsContainer: { marginTop: 15 },
    suggestionsLabel: { fontSize: 14, fontWeight: '600', marginBottom: 10 },
    suggestionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    suggestionButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3, elevation: 1,
    },
    suggestionButtonText: { fontSize: 14, fontWeight: '500' },

    // AI Loading State
    loadingContainer: { flexDirection: 'row', gap: 10, alignItems: 'center' },
    aiAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    aiMessageBubble: { padding: 12, borderRadius: 16, borderTopLeftRadius: 4, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3, elevation: 1, borderWidth: 1, flexShrink: 1 },
    aiLoadingText: { fontSize: 15, fontStyle: 'italic' },


    // --- Input Area Styles (Dezactivat) ---
    inputAreaDisabled: {
        paddingHorizontal: 16, 
        paddingVertical: 10, 
        borderTopWidth: 1,
        height: 70, // Înălțime fixă pentru a arăta bine
        justifyContent: 'center',
        alignItems: 'center',
    },
    disabledInputText: {
        fontSize: 14,
        fontStyle: 'italic',
    },

    // Stiluri rămase nefolosite, dar păstrate pentru integritate CSS

    // inputArea: { paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: 1 },
    // inputRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
    // textInput: { flex: 1, height: 50, borderRadius: 12, borderWidth: 1, paddingHorizontal: 16, fontSize: 16, },
    // sendButton: { height: 50, width: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center', },
});