import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import {
    Bell, ChevronRight,
    Heart,
    LogIn,
    LogOut,
    Mail,
    MapPin,
    Moon,
    Sparkles,
    Sun,
    Trash2,
    User
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Presupunem că folosești useTheme din contextul tău
import { useTheme } from '../context/ThemeContext';

// --- Tipuri de Utilizator (Simulate Base44 User) ---
interface UserType {
    full_name?: string;
    email: string;
}

// --- Tipuri pentru QuickLink ---
interface QuickLinkProps {
    icon: React.ElementType; // Tipul pentru componenta Lucide
    title: string;
    subtitle: string;
    color: string;
    onPress: () => void;
    badge?: number;
}

export default function ProfilePage() {
    const router = useRouter();
    const { colors, isDark, toggleTheme } = useTheme(); 
    
    // --- State-uri Locale ---
    const [user, setUser] = useState<UserType | null>(null);
    const [userLoading, setUserLoading] = useState(false);
    const [notifications, setNotifications] = useState(true); 
    const [favoriteCount, setFavoriteCount] = useState(0);
    const [searchCount, setSearchCount] = useState(0);

    // Funcția asincronă care conține logica de fetch a datelor locale
    const fetchAndSyncData = useCallback(async () => {
        // Numără Favoritele
        const storedFavorites = await AsyncStorage.getItem('vibefinder_favorites');
        const favorites = storedFavorites ? JSON.parse(storedFavorites) : [];
        setFavoriteCount(favorites.length);

        // Numără Căutările
        const storedSearches = await AsyncStorage.getItem('vibefinder_search_history');
        const searches = storedSearches ? JSON.parse(storedSearches) : [];
        setSearchCount(searches.length);
        
        // Simulează încărcarea utilizatorului
        const mockUser = { full_name: "Explorer Vibe", email: "explorer@vibefinder.com" };
        setUser(mockUser);
    }, []);

    // FIX: Apelăm funcția asincronă în interiorul unui useFocusEffect sincron
    useFocusEffect(
        React.useCallback(() => {
            fetchAndSyncData(); 
            return () => {}; // Returnăm o funcție de curățare sincronă
        }, [fetchAndSyncData])
    );
    
    // --- Funcții de Acțiune ---

    const handleToggleDarkMode = () => {
        toggleTheme();
    };

    const clearAllData = () => {
        Alert.alert(
            'Ștergere Date',
            'Ești sigur că vrei să ștergi toate datele locale (Favorite, Istoric Căutări)? Această acțiune este ireversibilă.',
            [
                { text: 'Anulează', style: 'cancel' },
                { 
                    text: 'Șterge Tot', 
                    onPress: async () => {
                        await AsyncStorage.removeItem('vibefinder_favorites');
                        await AsyncStorage.removeItem('vibefinder_search_history');
                        setFavoriteCount(0);
                        setSearchCount(0);
                        Alert.alert('Succes', 'Datele locale au fost șterse!');
                    },
                    style: 'destructive'
                },
            ]
        );
    };

    const handleLogout = () => {
        setUser(null);
        Alert.alert('Deconectare', 'Ai fost deconectat cu succes!');
    };

    const handleLogin = () => {
        Alert.alert('Conectare', 'Funcția de login este în dezvoltare.');
    };

    // --- Componente Reutilizabile pentru Link-uri (Tipizate) ---

    const QuickLink: React.FC<QuickLinkProps> = ({ icon: Icon, title, subtitle, color, onPress, badge }) => (
        <TouchableOpacity 
            onPress={onPress}
            style={[styles.quickLink, { backgroundColor: colors.card, borderColor: colors.border }]}
            activeOpacity={0.7}
        >
            <View style={styles.quickLinkContent}>
                <View style={[styles.quickLinkIconBox, { backgroundColor: color + '1A', borderColor: colors.border }]}>
                    <Icon color={color} size={20} />
                </View>
                <View>
                    <Text style={[styles.quickLinkTitle, { color: colors.text }]}>{title}</Text>
                    <Text style={[styles.quickLinkSubtitle, { color: colors.textSecondary }]}>
                        {subtitle} {badge !== undefined && `(${badge})`}
                    </Text>
                </View>
            </View>
            <ChevronRight color={colors.icon} size={20} />
        </TouchableOpacity>
    );

    // --- RENDER ---
    return (
        <View style={[styles.fullScreen, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={['#8b5cf6', '#4f46e5']} // Purple-600 to Indigo-600 (Header color)
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerContent}>
                        <Text style={styles.headerTitle}>Profilul Meu</Text>
                        <Text style={styles.headerSubtitle}>Gestionează contul și preferințele</Text>
                    </View>
                </SafeAreaView>
            </LinearGradient>
            
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Profile Card */}
                <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <View style={styles.profileCardInner}>
                        {/* Avatar */}
                        <View style={styles.avatarBox}>
                            <User color="#fff" size={40} />
                        </View>

                        {/* User Info */}
                        {user ? (
                            <>
                                <Text style={[styles.userName, { color: colors.text }]}>{user.full_name || 'Utilizator'}</Text>
                                <View style={styles.userEmailRow}>
                                    <Mail color={colors.icon} size={16} />
                                    <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user.email}</Text>
                                </View>
                            </>
                        ) : (
                            <>
                                <Text style={[styles.userName, { color: colors.text }]}>Vizitator</Text>
                                <Text style={[styles.userStatus, { color: colors.textSecondary }]}>Conectează-te pentru experiență completă</Text>
                                <TouchableOpacity
                                    onPress={handleLogin}
                                    style={[styles.loginButton, { backgroundColor: colors.accent }]}
                                >
                                    <LogIn color="#fff" size={20} />
                                    <Text style={styles.loginButtonText}>Conectare</Text>
                                </TouchableOpacity>
                            </>
                        )}
                        
                        {/* Stats */}
                        <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
                            {/* Locații Totale (Hardcoded) */}
                            <View style={[styles.statItem, { backgroundColor: colors.background }]}>
                                <MapPin color="#0d9488" size={20} style={styles.statIcon} />
                                <Text style={[styles.statValue, { color: colors.text }]}>14</Text>
                                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Locații</Text>
                            </View>
                            {/* Favorite */}
                            <View style={[styles.statItem, { backgroundColor: colors.background }]}>
                                <Heart color="#ef4444" size={20} style={styles.statIcon} />
                                <Text style={[styles.statValue, { color: colors.text }]}>{favoriteCount}</Text>
                                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Favorite</Text>
                            </View>
                            {/* Căutări */}
                            <View style={[styles.statItem, { backgroundColor: colors.background }]}>
                                <Sparkles color="#8b5cf6" size={20} style={styles.statIcon} />
                                <Text style={[styles.statValue, { color: colors.text }]}>{searchCount}</Text>
                                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Căutări</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Settings Section */}
                <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>Setări</Text>
                <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    
                    {/* Dark Mode */}
                    <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
                        <View style={styles.settingContent}>
                            <View style={[styles.settingIconBox, { backgroundColor: isDark ? colors.background : '#f0f4f8' }]}>
                                {isDark ? <Moon color="#8b5cf6" size={20} /> : <Sun color="#f59e0b" size={20} />}
                            </View>
                            <View>
                                <Text style={[styles.settingTitle, { color: colors.text }]}>Mod Întunecat</Text>
                                <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>Schimbă tema aplicației</Text>
                            </View>
                        </View>
                        <Switch 
                            value={isDark} 
                            onValueChange={handleToggleDarkMode} 
                            trackColor={{ false: colors.border, true: colors.accent }}
                            thumbColor={colors.card}
                        />
                    </View>

                    {/* Notifications (Stare locală, fără logică reală de notif.) */}
                    <View style={styles.settingItem}>
                        <View style={styles.settingContent}>
                            <View style={[styles.settingIconBox, { backgroundColor: '#eff6ff' }]}>
                                <Bell color="#3b82f6" size={20} />
                            </View>
                            <View>
                                <Text style={[styles.settingTitle, { color: colors.text }]}>Notificări</Text>
                                <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>Primește recomandări noi</Text>
                            </View>
                        </View>
                        <Switch 
                            value={notifications} 
                            onValueChange={setNotifications} 
                            trackColor={{ false: colors.border, true: colors.accent }}
                            thumbColor={colors.card}
                        />
                    </View>
                </View>

                {/* Quick Links Section */}
                <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>Acces Rapid</Text>
                <View style={styles.quickLinksGroup}>
                    <QuickLink 
                        icon={Heart} 
                        title="Favorite" 
                        subtitle="Locații salvate" 
                        color="#ef4444" 
                        badge={favoriteCount}
                        onPress={() => router.push('/(tabs)/favorites')}
                    />
                    <QuickLink 
                        icon={MapPin} 
                        title="Explorează" 
                        subtitle="Descoperă locații noi" 
                        color="#0d9488" 
                        onPress={() => router.push('/(tabs)/explore')}
                    />
                    <QuickLink 
                        icon={Sparkles} 
                        title="Chatbot AI" 
                        subtitle="Recomandări personalizate" 
                        color="#f97316" 
                        onPress={() => router.push('/(tabs)/chatbot')}
                    />
                </View>

                {/* Danger Zone */}
                <Text style={[styles.sectionHeader, { color: '#f87171' }]}>Zona Periculoasă</Text>
                <View style={styles.dangerZoneGroup}>
                    <TouchableOpacity
                        onPress={clearAllData}
                        style={[styles.dangerButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                    >
                        <Trash2 color="#475569" size={20} />
                        <Text style={[styles.dangerButtonText, { color: colors.textSecondary }]}>Șterge datele locale</Text>
                    </TouchableOpacity>

                    {user && (
                        <TouchableOpacity
                            onPress={handleLogout}
                            style={[styles.logoutButton, { backgroundColor: colors.card, borderColor: '#fca5a5' }]}
                        >
                            <LogOut color="#ef4444" size={20} />
                            <Text style={styles.logoutButtonText}>Deconectare</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Footer */}
                <Text style={[styles.footerText, { color: colors.textSecondary }]}>
                    VibeFinder v1.0.0 • Made with ❤️
                </Text>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    fullScreen: { flex: 1 },
    header: { paddingBottom: 30, paddingHorizontal: 24, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
    headerContent: { paddingVertical: 10 },
    headerTitle: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
    headerSubtitle: { color: '#d8b4fe', fontSize: 14, marginTop: 4 },

    scrollContent: { paddingHorizontal: 20, paddingBottom: 60, marginTop: -20 },
    
    // --- Profile Card ---
    profileCard: { 
        borderRadius: 24, 
        padding: 6, // Padding interior pentru cardul real
        marginBottom: 20, 
        borderWidth: 1,
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 8,
    },
    profileCardInner: { alignItems: 'center', padding: 10 },
    avatarBox: { 
        width: 80, 
        height: 80, 
        borderRadius: 20, 
        backgroundColor: '#6366f1', // Fixed Indigo/Purple color
        justifyContent: 'center', 
        alignItems: 'center', 
        marginBottom: 16, 
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5,
    },
    userName: { fontSize: 22, fontWeight: 'bold' },
    userEmailRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
    userEmail: { fontSize: 14 },
    userStatus: { fontSize: 14, marginTop: 4, marginBottom: 12 },
    
    loginButton: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        paddingHorizontal: 24, 
        height: 44, 
        borderRadius: 12, 
        gap: 8, 
        marginTop: 12 
    },
    loginButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

    // Stats
    statsRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', paddingTop: 16, marginTop: 16, borderTopWidth: 1 },
    statItem: { flex: 1, alignItems: 'center', padding: 8, borderRadius: 12, marginHorizontal: 4 },
    statIcon: { marginBottom: 4 },
    statValue: { fontSize: 18, fontWeight: 'bold' },
    statLabel: { fontSize: 10, textTransform: 'uppercase' },

    // --- Settings ---
    sectionHeader: { fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', marginTop: 24, marginBottom: 10, paddingHorizontal: 4 },
    settingsCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
    settingItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, },
    settingContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    settingIconBox: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    settingTitle: { fontWeight: '600', fontSize: 15 },
    settingSubtitle: { fontSize: 12, marginTop: 2 },

    // --- Quick Links ---
    quickLinksGroup: { gap: 12 },
    quickLink: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        padding: 16, 
        borderRadius: 16, 
        borderWidth: 1,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
    },
    quickLinkContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    quickLinkIconBox: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    quickLinkTitle: { fontWeight: '600', fontSize: 15 },
    quickLinkSubtitle: { fontSize: 12, marginTop: 2 },

    // --- Danger Zone ---
    dangerZoneGroup: { gap: 12, marginTop: 10 },
    dangerButton: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        paddingVertical: 12, 
        borderRadius: 12, 
        borderWidth: 1,
    },
    dangerButtonText: { fontSize: 15, fontWeight: '600', marginLeft: 8 },
    logoutButton: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        paddingVertical: 12, 
        borderRadius: 12, 
        borderWidth: 2,
    },
    logoutButtonText: { fontSize: 15, fontWeight: '600', color: '#ef4444', marginLeft: 8 },
    
    // --- Footer ---
    footerText: { textAlign: 'center', fontSize: 10, marginTop: 20 },
});