import { useRouter } from 'expo-router';
import { Star } from 'lucide-react-native';
import React from 'react';
import { Dimensions, Image, StyleSheet, Text, View } from 'react-native';
import MapView, { Callout, Marker } from 'react-native-maps';

// Luăm dimensiunile ecranului pentru a seta harta full-screen
const { width, height } = Dimensions.get('window');

interface MapViewProps {
  locations: any[];
}

export default function NativeMapView({ locations }: MapViewProps) {
  const router = useRouter();

  // Calculăm regiunea inițială (Centrul României aproximativ)
  // Sau luăm prima locație din listă dacă există
  const initialRegion = {
    latitude: locations.length > 0 ? locations[0].coordinates.lat : 45.9432,
    longitude: locations.length > 0 ? locations[0].coordinates.long : 24.9668,
    latitudeDelta: 5, // Zoom level (cu cât mai mare numărul, cu atât mai "departe")
    longitudeDelta: 5,
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation={true} // Arată punctul albastru unde ești tu (cere permisiuni)
        // provider={PROVIDER_GOOGLE} // Decomentează dacă vrei Google Maps pe iOS obligatoriu
      >
        {locations.map((location) => (
          <Marker
            key={location.id}
            coordinate={{
              latitude: location.coordinates.lat,
              longitude: location.coordinates.long,
            }}
            // Poți pune o culoare custom la pin
            pinColor="#ef4444" 
          >
            {/* Callout este "Popup-ul" care apare la click */}
            <Callout 
                tooltip // Tooltip true ne lasă să stilizăm complet balonul
                onPress={() => router.push({
                    pathname: "/location/[id]",
                    params: { id: location.id }
                })}
            >
              <View style={styles.calloutContainer}>
                {/* Imaginea în Callout */}
                <Image 
                    source={{ uri: location.image_url }} 
                    style={styles.calloutImage}
                    resizeMode="cover"
                />
                
                <View style={styles.calloutContent}>
                    <Text style={styles.title} numberOfLines={1}>{location.name}</Text>
                    
                    {/* Rating Row */}
                    <View style={styles.ratingRow}>
                        <Star size={12} color="#f59e0b" fill="#f59e0b" />
                        <Text style={styles.ratingText}>{location.rating}</Text>
                    </View>

                    <Text style={styles.address} numberOfLines={1}>
                        Apasa pentru detalii
                    </Text>
                </View>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
    marginTop: 10,
  },
  map: {
    width: '100%',
    height: '100%', // Sau o înălțime fixă, ex: 500
    minHeight: 500,
  },
  // Stiluri pentru Popup (Callout)
  calloutContainer: {
    width: 200,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 8,
    // Umbre pentru a arăta bine pe hartă
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    marginBottom: 5, // Spațiu față de pin
  },
  calloutImage: {
    width: '100%',
    height: 100,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#e2e8f0', // Placeholder color
  },
  calloutContent: {
    gap: 4,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#1e293b',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  address: {
    fontSize: 10,
    color: '#0d9488', // Teal color
    marginTop: 2,
    fontStyle: 'italic',
  }
});