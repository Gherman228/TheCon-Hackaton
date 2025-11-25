import { useRouter } from 'expo-router';
import { Star } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

// IMPORTURI LOCALE
import { useTheme } from '../../app/context/ThemeContext';
// Dimensiuni pentru a stabili înălțimea hărții
const { width } = Dimensions.get('window');

// --- Tipul de Locație (Tipizat pentru a rezolva erorile cu ExploreScreen) ---
interface LocationType {
    id: string;
    name: string;
    address: string;
    rating: number;
    image_url: string;
    // FIX: Aceste proprietăți sunt cele mapate de ExploreScreen
    latitude: number; 
    longitude: number;
}

// --- Componenta Principală ---

export default function MobileMapView({ locations }: { locations: LocationType[] }) {
    const router = useRouter();
    const { colors } = useTheme();

    // Calculează centrul hărții bazat pe locații (logica ta originală)
    const initialRegion = useMemo(() => {
        if (locations.length === 0) {
            // București default
            return {
                latitude: 44.4268, 
                longitude: 26.1025,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421,
            };
        }

        // Folosim LocationType (care are latitude/longitude garantate)
        const validLocations = locations.filter(loc => loc.latitude && loc.longitude);
        if (validLocations.length === 0) {
            // Fallback dacă nu sunt coordonate valide (latitude și longitude ar trebui să fie numere)
            return {
                latitude: 44.4268, 
                longitude: 26.1025,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421,
            };
        }

        const avgLat = validLocations.reduce((sum, loc) => sum + loc.latitude, 0) / validLocations.length;
        const avgLng = validLocations.reduce((sum, loc) => sum + loc.longitude, 0) / validLocations.length;

        // Calculăm delta mică pentru a centra bine pe grup
        return {
            latitude: avgLat,
            longitude: avgLng,
            latitudeDelta: 0.05, // Zoom decent
            longitudeDelta: 0.05,
        };
    }, [locations]);


    const handleMarkerClick = (locationId: string) => {
        // Navigare către pagina de detalii folosind Expo Router
        router.push(`/location/${locationId}`);
    };

    return (
        <View style={styles.mapContainer}>
            <MapView 
                provider={PROVIDER_GOOGLE} // Asigură Google Maps pe Android
                style={[styles.map, { borderColor: colors.border }]}
                initialRegion={initialRegion}
                showsUserLocation={true}
                showsMyLocationButton={true}
                // Aplicații de hartă pe mobil nu au nevoie de tema direct pe hartă
            >
                {/* Markerii Locațiilor */}
                {locations.map((location) => {
                    // Verificarea este tehnic necesară, deși tipul le garantează
                    if (!location.latitude || !location.longitude) return null;

                    return (
                        <Marker 
                            key={location.id}
                            coordinate={{ latitude: location.latitude, longitude: location.longitude }}
                            onPress={() => handleMarkerClick(location.id)}
                        >
                            {/* Folosim Callout/Marker custom pentru a simula Popup-ul */}
                            <View style={[styles.customMarker, { backgroundColor: colors.accent }]}>
                                <Star color="#fff" size={12} fill="#fff" />
                            </View>

                            {/* MapView.Callout ar putea fi folosit aici pentru o interacțiune mai complexă */}
                        </Marker>
                    );
                })}
            </MapView>
        </View>
    );
}

// --- StyleSheet Adaptat ---

const styles = StyleSheet.create({
    mapContainer: {
        width: '100%',
        height: 500, // Înălțime fixă pentru hartă
        borderRadius: 24,
        overflow: 'hidden',
        marginTop: 10,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 6,
    },
    map: {
        width: '100%',
        height: '100%',
        borderWidth: 1, // Folosim border pentru temă
    },
    
    // Stil pentru Custom Marker (care înlocuiește iconița roșie Leaflet)
    customMarker: {
        padding: 6,
        borderRadius: 15,
        borderWidth: 2,
        borderColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 2,
        elevation: 3,
    }
});