import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import MapView, { Marker, type LatLng } from 'react-native-maps';
import { PLACE_CATEGORIES, type PlaceCategory } from '../db/placeCategories';
import { PhotoControls, PhotoThumb } from './Photo';

export type MapPlace = {
  id: number;
  name: string;
  category: PlaceCategory;
  latitude: number;
  longitude: number;
  notes: string | null;
  photoUri?: string | null;
};

export type NewMapPlace = Omit<MapPlace, 'id' | 'photoUri'>;

type Props = {
  places: readonly MapPlace[];
  onAdd: (place: NewMapPlace) => void;
  onDelete: (id: number) => void;
  onPickPhoto: (id: number) => void;
  onRemovePhoto: (id: number) => void;
};

export const ISRAEL_REGION = { latitude: 31.5, longitude: 34.9, latitudeDelta: 4.5, longitudeDelta: 3 };

const label = (s: string) => (s.charAt(0).toUpperCase() + s.slice(1)).replace(/-/g, ' ');

/** Parses typed coordinates; returns undefined unless both are finite numbers within valid ranges. */
export function parseCoordinates(lat: string, lng: string): { latitude: number; longitude: number } | undefined {
  if (!lat.trim() || !lng.trim()) return undefined;
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return undefined;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return undefined;
  return { latitude, longitude };
}

function Chip({ text, selected, onPress }: { text: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#9ca3af',
        backgroundColor: selected ? '#dbeafe' : undefined,
      }}
    >
      <Text>{text}</Text>
    </Pressable>
  );
}

const inputStyle = { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 6, padding: 8 } as const;

/** Saved places on a map of Israel: tap or long-press the map to pick coordinates, then name and categorise. */
export function PlacesMap({ places, onAdd, onDelete, onPickPhoto, onRemovePhoto }: Props) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<PlaceCategory>('other');
  const [notes, setNotes] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<PlaceCategory | 'all'>('all');

  const pick = (event: { nativeEvent: { coordinate: LatLng } }) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setLat(latitude.toFixed(5));
    setLng(longitude.toFixed(5));
    setError(null);
  };

  const add = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const coords = parseCoordinates(lat, lng);
    if (!coords) {
      setError('Enter a latitude (-90 to 90) and longitude (-180 to 180)');
      return;
    }
    onAdd({ name: trimmed, category, ...coords, notes: notes.trim() || null });
    setName('');
    setNotes('');
    setLat('');
    setLng('');
    setError(null);
  };

  const shown = filter === 'all' ? places : places.filter((p) => p.category === filter);

  return (
    <ScrollView contentContainerStyle={{ gap: 16, padding: 16 }}>
      <MapView
        testID="places-map"
        style={{ height: 320, borderRadius: 12 }}
        initialRegion={ISRAEL_REGION}
        onPress={pick}
        onLongPress={pick}
      >
        {places.map((p) => (
          <Marker
            key={p.id}
            testID={`marker-${p.id}`}
            coordinate={{ latitude: p.latitude, longitude: p.longitude }}
            title={p.name}
            description={label(p.category)}
          />
        ))}
      </MapView>

      <Text style={{ fontWeight: '600' }}>Add a place</Text>
      <Text style={{ color: '#6b7280', fontSize: 12 }}>Tap or long-press the map to fill the coordinates</Text>
      <TextInput accessibilityLabel="Place name" placeholder="Name" value={name} onChangeText={setName} style={inputStyle} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          accessibilityLabel="Latitude"
          placeholder="Latitude"
          keyboardType="numbers-and-punctuation"
          value={lat}
          onChangeText={setLat}
          style={[inputStyle, { flex: 1 }]}
        />
        <TextInput
          accessibilityLabel="Longitude"
          placeholder="Longitude"
          keyboardType="numbers-and-punctuation"
          value={lng}
          onChangeText={setLng}
          style={[inputStyle, { flex: 1 }]}
        />
      </View>
      {error ? <Text accessibilityRole="alert" style={{ color: '#b91c1c' }}>{error}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {PLACE_CATEGORIES.map((c) => (
          <Chip key={c} text={label(c)} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </View>
      <TextInput accessibilityLabel="Notes" placeholder="Notes (optional)" value={notes} onChangeText={setNotes} style={inputStyle} />
      <Pressable accessibilityRole="button" accessibilityLabel="Add place" onPress={add} disabled={!name.trim()}>
        <Text style={{ fontWeight: '600' }}>Add place</Text>
      </Pressable>

      <Text style={{ fontWeight: '600' }}>Saved places</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Chip text="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
        {PLACE_CATEGORIES.map((c) => (
          <Chip key={c} text={`Show ${label(c)}`} selected={filter === c} onPress={() => setFilter(c)} />
        ))}
      </View>
      {shown.length === 0 ? <Text style={{ color: '#6b7280' }}>No places yet</Text> : null}
      {shown.map((p) => (
        <View key={p.id} testID={`place-${p.id}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <PhotoThumb uri={p.photoUri} name={p.name} />
          <View style={{ flex: 1 }}>
            <Text>{p.name}</Text>
            <Text style={{ color: '#6b7280', fontSize: 12 }}>
              {label(p.category)}
              {p.notes ? ` · ${p.notes}` : ''}
            </Text>
          </View>
          <PhotoControls
            name={p.name}
            hasPhoto={!!p.photoUri}
            onPick={() => onPickPhoto(p.id)}
            onRemove={() => onRemovePhoto(p.id)}
          />
          <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${p.name}`} onPress={() => onDelete(p.id)} hitSlop={8}>
            <Text style={{ color: '#b91c1c' }}>Delete</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}
