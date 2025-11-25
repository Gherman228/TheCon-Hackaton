import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight, Heart, LogOut, Mail, MapPin, Settings, User } from 'lucide-react-native';
import React from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
    
    // Simulare date utilizator (Mock)
    // Când vei conecta Auth-ul real, aici vei folosi useQuery ca în web
    const user = {
        full_name: "Student Hackathon",
        email: "demo@hackathon.ro"
    };

    const handleLogout = () => {
        Alert.alert("Deconectare", "Ești sigur că vrei să te deconectezi?", [
            { text: "Nu", style: "cancel" },
            { text: "Da", onPress: () => console.log("User logged out") }
        ]);
    };

    // Componenta reutilizabilă pentru elementele de meniu
    const MenuItem = ({ icon: Icon, title, subtitle, color, bgColor }: any) => (
        <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemContent}>
                <View style={[styles.iconBox, { backgroundColor: bgColor }]}>
                    <Icon size={20} color={color} />
                </View>
                <View>
                    <Text style={styles.menuTitle}>{title}</Text>
                    <Text style={styles.menuSubtitle}>{subtitle}</Text>
                </View>
            </View>
            <ChevronRight size={20} color="#cbd5e1" />
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                
                {/* Header Gradient */}
                <LinearGradient
                    colors={['#9333ea', '#a855f7']} // Purple-600 to Purple-500
                    style={styles.header}
                >
                    <SafeAreaView edges={['top']}>
                        <View style={styles.headerContent}>
                            <Text style={styles.headerTitle}>Profilul Meu</Text>
                            <Text style={styles.headerSubtitle}>Gestionează-ți contul și preferințele</Text>
                        </View>
                    </SafeAreaView>
                </LinearGradient>

                <View style={styles.mainContent}>
                    {/* Profile Card */}
                    <View style={styles.profileCard}>
                        <View style={styles.profileHeader}>
                            {/* Avatar */}
                            <LinearGradient
                                colors={['#9333ea', '#0d9488']}
                                style={styles.avatarContainer}
                            >
                                <User size={40} color="#fff" />
                            </LinearGradient>

                            {/* User Info */}
                            <Text style={styles.userName}>{user.full_name}</Text>
                            <View style={styles.emailRow}>
                                <Mail size={14} color="#64748b" />
                                <Text style={styles.userEmail}>{user.email}</Text>
                            </View>
                        </View>

                        {/* Stats Row */}
                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <MapPin size={24} color="#0d9488" style={{ marginBottom: 4 }} />
                                <Text style={styles.statNumber}>12</Text>
                                <Text style={styles.statLabel}>Vizitate</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Heart size={24} color="#ef4444" style={{ marginBottom: 4 }} />
                                <Text style={styles.statNumber}>8</Text>
                                <Text style={styles.statLabel}>Favorite</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Settings size={24} color="#9333ea" style={{ marginBottom: 4 }} />
                                <Text style={styles.statNumber}>5</Text>
                                <Text style={styles.statLabel}>Review-uri</Text>
                            </View>
                        </View>
                    </View>

                    {/* Menu Items */}
                    <View style={styles.menuContainer}>
                        <MenuItem 
                            icon={MapPin} 
                            title="Locațiile mele" 
                            subtitle="Vezi istoricul vizitelor" 
                            color="#0d9488" 
                            bgColor="#ccfbf1"
                        />
                        <MenuItem 
                            icon={Heart} 
                            title="Favorite" 
                            subtitle="Lista ta de locații salvate" 
                            color="#ef4444" 
                            bgColor="#fee2e2"
                        />
                        <MenuItem 
                            icon={Settings} 
                            title="Setări" 
                            subtitle="Configurează aplicația" 
                            color="#9333ea" 
                            bgColor="#f3e8ff"
                        />
                    </View>

                    {/* Promo Card */}
                    <LinearGradient
                        colors={['#14b8a6', '#0891b2']}
                        style={styles.promoCard}
                    >
                        <Text style={styles.promoTitle}>🎉 Explorează București!</Text>
                        <Text style={styles.promoText}>
                            Folosește chatbot-ul AI pentru recomandări personalizate bazate pe preferințele tale.
                        </Text>
                    </LinearGradient>

                    {/* Logout Button */}
                    <TouchableOpacity 
                        style={styles.logoutButton} 
                        onPress={handleLogout}
                    >
                        <LogOut size={20} color="#dc2626" />
                        <Text style={styles.logoutText}>Deconectare</Text>
                    </TouchableOpacity>

                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    header: { paddingBottom: 40, paddingHorizontal: 24, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
    headerContent: { marginTop: 20 },
    headerTitle: { fontSize: 30, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
    headerSubtitle: { color: '#f3e8ff', fontSize: 14 },
    mainContent: { paddingHorizontal: 24, marginTop: -30 }, // Trage conținutul peste header
    
    // Profile Card
    profileCard: { backgroundColor: '#fff', borderRadius: 24, padding: 24, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
    profileHeader: { alignItems: 'center', marginBottom: 24 },
    avatarContainer: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    userName: { fontSize: 22, fontWeight: 'bold', color: '#1e293b', marginBottom: 4 },
    emailRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    userEmail: { color: '#64748b', fontSize: 14 },
    
    // Stats
    statsRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 20 },
    statItem: { alignItems: 'center', flex: 1 },
    statNumber: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
    statLabel: { fontSize: 12, color: '#64748b' },
    statDivider: { width: 1, height: '80%', backgroundColor: '#f1f5f9' },

    // Menu
    menuContainer: { gap: 12, marginBottom: 24 },
    menuItem: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
    menuItemContent: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    iconBox: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    menuTitle: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
    menuSubtitle: { fontSize: 12, color: '#64748b' },

    // Promo & Logout
    promoCard: { padding: 20, borderRadius: 20, marginBottom: 24 },
    promoTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
    promoText: { color: '#ccfbf1', fontSize: 13, lineHeight: 18 },
    
    logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderWidth: 2, borderColor: '#fecaca', borderRadius: 16, height: 56, gap: 8 },
    logoutText: { color: '#dc2626', fontWeight: 'bold', fontSize: 16 }
});