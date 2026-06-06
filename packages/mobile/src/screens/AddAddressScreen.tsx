import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '@ecom/shared';
import {useAddressStore} from '../store/addressStore';

type Props = NativeStackScreenProps<RootStackParamList, 'AddAddress'>;

export function AddAddressScreen({navigation}: Props) {
  const {addAddress} = useAddressStore();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });

  const update = (key: keyof typeof form) => (val: string | boolean) =>
    setForm(f => ({...f, [key]: val}));

  const handleSave = async () => {
    if (!form.name || !form.phone || !form.line1 || !form.city || !form.state || !form.pincode) {
      Alert.alert('Missing fields', 'Please fill all required fields.');
      return;
    }
    try {
      await addAddress(form);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', (err as Error).message);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact</Text>
        <TextInput
          style={styles.input}
          placeholder="Full name *"
          value={form.name}
          onChangeText={update('name')}
        />
        <TextInput
          style={styles.input}
          placeholder="Phone number *"
          value={form.phone}
          onChangeText={update('phone')}
          keyboardType="phone-pad"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Address</Text>
        <TextInput
          style={styles.input}
          placeholder="Address line 1 *"
          value={form.line1}
          onChangeText={update('line1')}
        />
        <TextInput
          style={styles.input}
          placeholder="Address line 2 (optional)"
          value={form.line2}
          onChangeText={update('line2')}
        />
        <TextInput
          style={styles.input}
          placeholder="City *"
          value={form.city}
          onChangeText={update('city')}
        />
        <TextInput
          style={styles.input}
          placeholder="State *"
          value={form.state}
          onChangeText={update('state')}
        />
        <TextInput
          style={styles.input}
          placeholder="Pincode *"
          value={form.pincode}
          onChangeText={update('pincode')}
          keyboardType="numeric"
          maxLength={6}
        />
      </View>

      <View style={styles.defaultRow}>
        <Text style={styles.defaultLabel}>Set as default address</Text>
        <Switch
          value={form.isDefault}
          onValueChange={update('isDefault')}
          trackColor={{true: '#6C63FF'}}
        />
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Save Address</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  section: {padding: 20, paddingBottom: 0},
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  input: {
    borderWidth: 0.5,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 10,
    color: '#1a1a1a',
  },
  defaultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    marginTop: 8,
  },
  defaultLabel: {fontSize: 15, color: '#333'},
  saveBtn: {
    margin: 20,
    backgroundColor: '#6C63FF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  saveBtnText: {color: '#fff', fontSize: 16, fontWeight: '700'},
});
