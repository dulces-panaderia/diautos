import { Alert, Platform } from 'react-native';

export function confirmAction(message: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(message)) onOk();
    return;
  }
  Alert.alert('Confirmar', message, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Aceptar', style: 'destructive', onPress: onOk },
  ]);
}
