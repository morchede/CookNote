import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProfileButton from './ProfileButton';
import { EntryDetailPlaceholder, JournalPlaceholder, NewEntryPlaceholder } from './placeholders';
import type { JournalStackParamList } from './types';

const Stack = createNativeStackNavigator<JournalStackParamList>();

// Carnet → Nouvelle entrée → Détail de l'entrée
export default function JournalStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Journal"
        component={JournalPlaceholder}
        options={{ title: 'Carnet', headerRight: () => <ProfileButton /> }}
      />
      <Stack.Screen name="NewEntry" component={NewEntryPlaceholder} options={{ title: 'Nouvelle entrée' }} />
      <Stack.Screen name="EntryDetail" component={EntryDetailPlaceholder} options={{ title: 'Entrée du carnet' }} />
    </Stack.Navigator>
  );
}
