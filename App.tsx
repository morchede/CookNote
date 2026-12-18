import { Text, View } from 'react-native';
import { mmkvStorage } from '@/store/storage';

const previous = mmkvStorage.getItem('test');
mmkvStorage.setItem('test', 'ok');

export default function App() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Valeur relue : {String(previous)}</Text>
    </View>
  );
}