import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginRoute, RegisterRoute } from './routes';
import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Login" component={LoginRoute} options={{ title: 'Connexion', headerShown: false }} />
      <Stack.Screen name="Register" component={RegisterRoute} options={{ title: 'Inscription', headerShown: false }} />
    </Stack.Navigator>
  );
}
