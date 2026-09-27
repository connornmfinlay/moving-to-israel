import { useState } from 'react';
import { Text, View } from 'react-native';
import MapView, { Marker, type LatLng } from 'react-native-maps';
import { PLACE_CATEGORIES, type PlaceCategory } from '../db/placeCategories';
import { Button, Card, Chip, colors, EmptyState, type IconName, ListRow, radii, Screen, SectionHeader, spacing, TextField, typography } from '../ui';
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

const CATEGORY_ICONS: Record<PlaceCategory, IconName> = {
  home: 'home-outline',
  work: 'briefcase-outline',
  apartment: 'business-outline',
  'friends-family': 'people-outline',
  cafe: 'cafe-outline',
  restaurant: 'restaurant-outline',
  beach: 'sunny-outline',
  gym: 'barbell-outline',
  community: 'heart-outline',
  hike: 'trail-sign-outline',
  'weekend-trip': 'car-outline',
  other: 'location-outline',
};

const divider = { height: 1, backgroundColor: colors.hairline } as const;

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
    <Screen>
      <Card style={{ padding: 0 }}>
        <View style={{ borderRadius: radii.lg, overflow: 'hidden' }}>
          <MapView testID="places-map" style={{ height: 320 }} initialRegion={ISRAEL_REGION} onPress={pick} onLongPress={pick}>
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
        </View>
      </Card>

      <SectionHeader title="Add a place" />
      <Card style={{ gap: spacing.sm }}>
        <Text style={typography.caption}>Tap or long-press the map to fill the coordinates</Text>
        <TextField label="Name" accessibilityLabel="Place name" placeholder="Name" value={name} onChangeText={setName} />
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          <View style={{ flex: 1 }}>
            <TextField
              label="Latitude"
              accessibilityLabel="Latitude"
              placeholder="Latitude"
              keyboardType="numbers-and-punctuation"
              value={lat}
              onChangeText={setLat}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextField
              label="Longitude"
              accessibilityLabel="Longitude"
              placeholder="Longitude"
              keyboardType="numbers-and-punctuation"
              value={lng}
              onChangeText={setLng}
            />
          </View>
        </View>
        {error ? (
          <Text accessibilityRole="alert" style={{ ...typography.caption, color: colors.danger }}>
            {error}
          </Text>
        ) : null}
        <Text style={typography.overline}>Category</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {PLACE_CATEGORIES.map((c) => (
            <Chip key={c} label={label(c)} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </View>
        <TextField label="Notes" accessibilityLabel="Notes" placeholder="Notes (optional)" value={notes} onChangeText={setNotes} />
        <Button title="Add place" onPress={add} disabled={!name.trim()} icon="add" />
      </Card>

      <SectionHeader title="Saved places" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        <Chip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
        {PLACE_CATEGORIES.map((c) => (
          <Chip
            key={c}
            label={label(c)}
            accessibilityLabel={`Show ${label(c)}`}
            selected={filter === c}
            onPress={() => setFilter(c)}
          />
        ))}
      </View>
      {shown.length === 0 ? (
        <Card>
          <EmptyState icon="map-outline" title="No places yet" message="Tap the map to drop a pin and save a place." />
        </Card>
      ) : (
        <Card style={{ paddingVertical: 0 }}>
          {shown.map((p, index) => (
            <View key={p.id} testID={`place-${p.id}`}>
              {index > 0 ? <View style={divider} /> : null}
              <ListRow
                title={p.name}
                subtitle={`${label(p.category)}${p.notes ? ` · ${p.notes}` : ''}`}
                icon={CATEGORY_ICONS[p.category] ?? 'location-outline'}
                accessory={
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                    <PhotoThumb uri={p.photoUri} name={p.name} />
                    <PhotoControls
                      name={p.name}
                      hasPhoto={!!p.photoUri}
                      onPick={() => onPickPhoto(p.id)}
                      onRemove={() => onRemovePhoto(p.id)}
                    />
                    <Button
                      title="Delete"
                      accessibilityLabel={`Delete ${p.name}`}
                      onPress={() => onDelete(p.id)}
                      variant="ghost"
                      size="sm"
                    />
                  </View>
                }
              />
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
