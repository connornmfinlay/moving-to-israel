// Jest mock for react-native-maps: renders plain Views so tests run without native map code.
const React = require('react');
const { View } = require('react-native');

const MapView = React.forwardRef(function MapView(props, ref) {
  return React.createElement(View, { ...props, ref, testID: props.testID ?? 'map-view' }, props.children);
});

function Marker(props) {
  return React.createElement(View, {
    testID: props.testID,
    accessibilityLabel: [props.title, props.description].filter(Boolean).join(' - '),
  });
}

module.exports = { __esModule: true, default: MapView, Marker, PROVIDER_GOOGLE: 'google', PROVIDER_DEFAULT: null };
