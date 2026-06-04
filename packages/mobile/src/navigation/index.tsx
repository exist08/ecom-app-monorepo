import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import type {RootStackParamList, BottomTabParamList} from '@ecom/shared';
import {useCartStore} from '../store/cartStore';

import {SplashScreenView} from '../screens/SplashScreen';
import {ProductDetailScreen} from '../screens/ProductDetailScreen';
import {AddAddressScreen} from '../screens/AddAddressScreen';
import {HomeWebScreen, CartWebScreen, ProfileWebScreen} from '../screens/WebScreens';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<BottomTabParamList>();

// ─── Cart badge component ────────────────────────────────────────────────────
function CartBadge() {
  const {totalItems} = useCartStore();
  if (!totalItems) {return null;}
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{totalItems > 99 ? '99+' : totalItems}</Text>
    </View>
  );
}

// ─── Tab icon component ──────────────────────────────────────────────────────
function TabIcon({label, focused}: {label: string; focused: boolean}) {
  const icons: Record<string, string> = {
    Home: '🏠',
    Cart: '🛒',
    Profile: '👤',
  };
  return (
    <View style={styles.tabIcon}>
      <Text style={{fontSize: focused ? 22 : 20}}>{icons[label]}</Text>
    </View>
  );
}

// ─── Bottom tabs ─────────────────────────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#6C63FF',
        tabBarInactiveTintColor: '#aaa',
        tabBarLabelStyle: styles.tabLabel,
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeWebScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({focused}) => <TabIcon label="Home" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="CartTab"
        component={CartWebScreen}
        options={{
          tabBarLabel: 'Cart',
          tabBarIcon: ({focused}) => (
            <View>
              <TabIcon label="Cart" focused={focused} />
              <CartBadge />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileWebScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({focused}) => (
            <TabIcon label="Profile" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// ─── Root stack ───────────────────────────────────────────────────────────────
export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Splash" component={SplashScreenView} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="ProductDetail"
          component={ProductDetailScreen}
          options={{
            headerShown: true,
            title: '',
            headerBackTitle: '',
            headerTintColor: '#6C63FF',
          }}
        />
        <Stack.Screen
          name="AddAddress"
          component={AddAddressScreen}
          options={{
            headerShown: true,
            title: 'Add Address',
            headerBackTitle: '',
            headerTintColor: '#6C63FF',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 64,
    paddingBottom: 8,
    paddingTop: 6,
    borderTopWidth: 0.5,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
  },
  tabLabel: {fontSize: 11, marginTop: 2},
  tabIcon: {position: 'relative'},
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#FF5252',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {color: '#fff', fontSize: 10, fontWeight: '700'},
});
