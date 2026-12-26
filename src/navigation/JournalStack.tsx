import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { EntryDetailPlaceholder, JournalPlaceholder, NewEntryPlaceholder } from './placeholders';
import type { JournalStackParamList } from './types';

const Stack = createNativeStackNavigator<JournalStackParamList>();

// Carnet → Nouvelle entrée → Détail de l'entrée
export default function JournalStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="Journal"
        component={JournalPlaceholder}
        options={{ title: 'Carnet' }}
      />
      <Stack.Screen name="NewEntry" component={NewEntryPlaceholder} options={{ title: 'Nouvelle entrée' }} />
      <Stack.Screen name="EntryDetail" component={EntryDetailPlaceholder} options={{ title: 'Entrée du carnet' }} />
    </Stack.Navigator>
  );
}
