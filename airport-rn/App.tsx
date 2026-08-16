import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type { RootStackParamList } from './src/types/navigation';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import AirlinesScreen from './src/screens/AirlinesScreen';
import FlightEventsScreen from './src/screens/FlightEventsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Airport' }} />
        <Stack.Screen name="Airlines" component={AirlinesScreen} options={{ title: 'Airlines' }} />
        <Stack.Screen name="FlightEvents" component={FlightEventsScreen} options={{ title: 'Flight Events' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}