import React, {useEffect} from 'react';
import {View, Text, StyleSheet, Animated} from 'react-native';
import SplashScreen from 'react-native-splash-screen';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '@ecom/shared';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreenView({navigation}: Props) {
  const opacity = new Animated.Value(0);
  const scale = new Animated.Value(0.8);

  useEffect(() => {
    // Hide the native splash screen (react-native-splash-screen)
    SplashScreen.hide();

    // Animate in our JS splash
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        tension: 80,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Navigate to main after 1.8s
    const timer = setTimeout(() => {
      navigation.replace('Main');
    }, 1800);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={{opacity, transform: [{scale}]}}>
        <Text style={styles.logo}>🛍️</Text>
        <Text style={styles.title}>ShopApp</Text>
        <Text style={styles.subtitle}>Find what you love</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: 72,
    textAlign: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    marginTop: 8,
  },
});
