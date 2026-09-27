import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { useState } from 'react';
import { ISRAEL_REGION, parseCoordinates, PlacesMap, type MapPlace } from '../src/components/PlacesMap';

const seed: MapPlace[] = [
  { id: 1, name: 'Gordon Beach', category: 'beach', latitude: 32.08, longitude: 34.77, notes: null },
  { id: 2, name: 'Cafe Xoho', category: 'cafe', latitude: 32.07, longitude: 34.78, notes: 'Great brunch' },
];

function Harness({ initial = seed }: { initial?: MapPlace[] }) {
  const [places, setPlaces] = useState(initial);
  return (
    <PlacesMap
      places={places}
      onAdd={(p) => setPlaces((prev) => [...prev, { ...p, id: prev.length + 10 }])}
      onDelete={(id) => setPlaces((prev) => prev.filter((p) => p.id !== id))}
      onPickPhoto={() => {}}
      onRemovePhoto={() => {}}
    />
  );
}

describe('places map', () => {
  it('centres on Israel and renders a marker per place titled with name and category', async () => {
    await render(<Harness />);
    expect(screen.getByTestId('places-map').props.initialRegion).toEqual(ISRAEL_REGION);
    expect(screen.getByTestId('marker-1').props.accessibilityLabel).toBe('Gordon Beach - Beach');
    expect(screen.getByTestId('marker-2').props.accessibilityLabel).toBe('Cafe Xoho - Cafe');
  });

  it('adds a place using coordinates from a map long-press', async () => {
    await render(<Harness initial={[]} />);
    await fireEvent(screen.getByTestId('places-map'), 'longPress', {
      nativeEvent: { coordinate: { latitude: 31.7767, longitude: 35.2345 } },
    });
    expect(screen.getByLabelText('Latitude').props.value).toBe('31.77670');
    await fireEvent.changeText(screen.getByLabelText('Place name'), ' Old City ');
    await fireEvent.press(screen.getByRole('button', { name: 'Weekend trip' }));
    await fireEvent.changeText(screen.getByLabelText('Notes'), 'Go early');
    await fireEvent.press(screen.getByRole('button', { name: 'Add place' }));
    const row = within(screen.getByTestId('place-10'));
    expect(row.getByText('Old City')).toBeTruthy();
    expect(row.getByText('Weekend trip · Go early')).toBeTruthy();
    expect(screen.getByTestId('marker-10').props.accessibilityLabel).toBe('Old City - Weekend trip');
    expect(screen.getByLabelText('Latitude').props.value).toBe('');
  });

  it('rejects invalid typed coordinates inline', async () => {
    await render(<Harness initial={[]} />);
    await fireEvent.changeText(screen.getByLabelText('Place name'), 'Nowhere');
    await fireEvent.changeText(screen.getByLabelText('Latitude'), '95');
    await fireEvent.changeText(screen.getByLabelText('Longitude'), '34.8');
    await fireEvent.press(screen.getByRole('button', { name: 'Add place' }));
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByTestId('place-10')).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Latitude'), '31.2');
    await fireEvent.press(screen.getByRole('button', { name: 'Add place' }));
    expect(screen.getByTestId('place-10')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('filters the list by category', async () => {
    await render(<Harness />);
    await fireEvent.press(screen.getByRole('button', { name: 'Show Cafe' }));
    expect(screen.queryByTestId('place-1')).toBeNull();
    expect(screen.getByTestId('place-2')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByTestId('place-1')).toBeTruthy();
  });

  it('deletes a place from the list', async () => {
    await render(<Harness />);
    await fireEvent.press(screen.getByRole('button', { name: 'Delete Gordon Beach' }));
    expect(screen.queryByTestId('place-1')).toBeNull();
    expect(screen.queryByTestId('marker-1')).toBeNull();
  });

  it('parses coordinates strictly', () => {
    expect(parseCoordinates('31.5', '34.9')).toEqual({ latitude: 31.5, longitude: 34.9 });
    expect(parseCoordinates('', '34.9')).toBeUndefined();
    expect(parseCoordinates('abc', '34.9')).toBeUndefined();
    expect(parseCoordinates('31', '181')).toBeUndefined();
  });
});
