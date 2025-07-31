import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import HomeScreen from '../screens/HomeScreen';
import AdminScreen from '../screens/AdminScreen';
import Colors from '../constants/Colors';
import AlbumDetailScreen from '../screens/AlbumDetailScreen';
import FavouriteScreen from '../screens/FavouriteScreen';
import LoginScreen from '../screens/LoginScreen';

const Stack = createNativeStackNavigator();
const MainStack = createNativeStackNavigator();

// Main app stack after login
const MainNavigator = ({ favoriteTracks, toggleFavoriteTrack }) => {
  return (
    <MainStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors.primary,
        },
        headerTintColor: Colors.textLight,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        contentStyle: {
          backgroundColor: Colors.background,
        },
      }}
    >
      <MainStack.Screen name="Home" options={{ title: 'Home' }}>
        {props => (
          <HomeScreen
            {...props}
            favoriteTracks={favoriteTracks}
            toggleFavoriteTrack={toggleFavoriteTrack}
          />
        )}
      </MainStack.Screen>
      <MainStack.Screen
        name="Admin"
        component={AdminScreen}
        options={{ title: 'Admin' }}
      />
      <MainStack.Screen name="Favourite" options={{ title: 'Favourite' }}>
        {props => (
          <FavouriteScreen
            {...props}
            favoriteTracks={favoriteTracks}
            toggleFavoriteTrack={toggleFavoriteTrack}
          />
        )}
      </MainStack.Screen>
      <MainStack.Screen name="AlbumDetail" options={{ title: 'Album Details' }}>
        {props => (
          <AlbumDetailScreen
            {...props}
            favoriteTracks={favoriteTracks}
            toggleFavoriteTrack={toggleFavoriteTrack}
          />
        )}
      </MainStack.Screen>
    </MainStack.Navigator>
  );
};

// Root navigator with authentication flow
const RootNavigator = ({ favoriteTracks, toggleFavoriteTrack }) => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Main">
          {props => (
            <MainNavigator
              {...props}
              favoriteTracks={favoriteTracks}
              toggleFavoriteTrack={toggleFavoriteTrack}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
