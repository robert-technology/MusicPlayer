import React, { useState, useEffect } from 'react';
import { StyleSheet, View, StatusBar } from 'react-native';
import RootNavigator from './src/navigation/RootNavigator';
import PlayerScreen from './src/PlayerScreen';
import Colors from './src/constants/Colors';
import firestore from '@react-native-firebase/firestore';
import * as AuthService from './src/services/AuthService';

export default function App() {
  const [favoriteTracks, setFavoriteTracks] = useState([]);
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);

  // Initialize Firebase Auth
  useEffect(() => {
    // Initialize auth services
    AuthService.initializeGoogleSignIn();

    // Handle user state changes
    const unsubscribe = AuthService.onAuthStateChanged(onAuthStateChanged);
    return unsubscribe; // unsubscribe on unmount
  }, []);

  // Handle user state changes
  function onAuthStateChanged(user) {
    setUser(user);
    if (initializing) setInitializing(false);

    // If user is logged in, load their favorite tracks
    if (user) {
      loadUserFavorites(user.uid);
    }
  }

  // Load user favorites from Firestore
  const loadUserFavorites = async userId => {
    try {
      const userDoc = await firestore().collection('users').doc(userId).get();

      if (userDoc.exists && userDoc.data().favorites) {
        setFavoriteTracks(userDoc.data().favorites);
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  };

  const toggleFavoriteTrack = async trackId => {
    if (!user) return; // Ensure user is logged in

    setFavoriteTracks(prev => {
      const isFavoriteNow = !prev.includes(trackId);
      const newFavorites = isFavoriteNow
        ? [...prev, trackId]
        : prev.filter(id => id !== trackId);

      // Update Firestore document
      firestore()
        .collection('Test')
        .doc(trackId)
        .update({ isFavorite: isFavoriteNow })
        .catch(error => {
          console.error('Failed to update isFavorite in Firestore:', error);
        });

      // Update user's favorites in Firestore
      firestore()
        .collection('users')
        .doc(user.uid)
        .set({ favorites: newFavorites }, { merge: true })
        .catch(error => {
          console.error('Failed to update user favorites in Firestore:', error);
        });

      // Return updated state
      return newFavorites;
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <RootNavigator
        favoriteTracks={favoriteTracks}
        toggleFavoriteTrack={toggleFavoriteTrack}
      />
      {/* <PlayerScreen /> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030303',
    // alignItems: 'center',
    justifyContent: 'center',
  },
});
