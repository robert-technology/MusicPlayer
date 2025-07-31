// src/screens/HomeScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AlbumList from '../components/AlbumList';
import Colors from '../constants/Colors';
import firestore from '@react-native-firebase/firestore';
import TrackPlayer from 'react-native-track-player';
import * as AuthService from '../services/AuthService';

const HomeScreen = ({ navigation, favoriteTracks, toggleFavoriteTrack }) => {
  const [albums, setAlbums] = useState([]);
  const handleAlbumPress = album => {
    navigation.navigate('AlbumDetail', { album: album });
  };

  const handleAdminPress = () => {
    navigation.navigate('Admin');
  };

  const handleFabPress = () => {
    navigation.navigate('Favourite', { albums: albums });
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          onPress: async () => {
            try {
              await TrackPlayer.reset();
              const result = await AuthService.signOut();
              if (result.success) {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'Login' }],
                });
              } else {
                Alert.alert('Error', result.error);
              }
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ],
      { cancelable: true },
    );
  };

  useEffect(() => {
    const setupPlayer = async () => {
      await TrackPlayer.setupPlayer();
    };
    setupPlayer();
  });
  useEffect(() => {
    async function fetchCollection() {
      const snapshot = await firestore().collection('Test').get();

      const albumsMap = {};
      console.log('------', snapshot.docs, '--------------');
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        const albumKey = data.album;

        if (!albumsMap[albumKey]) {
          // Initialize a new album if it doesn't exist
          albumsMap[albumKey] = {
            id: albumKey,
            title: albumKey, // You can change this to something else from data if needed
            coverArt: data.coverArt || 'https://example.com/default-cover.jpg',
            artist: data.albumArtist || 'Various Artists',
            year: data.year || 2023,
            tracks: [],
          };
        }

        if (data.isFavorite == true) toggleFavoriteTrack(doc.id);
        albumsMap[albumKey].tracks.push({
          id: doc.id,
          title: data.name,
          artist: data.artist,
          artwork: require('../../assets/album-arts/death-bed.jpg'), // You can make this dynamic if needed
          url: data.link,
          duration: data.duration,
        });
      });

      // Convert albumsMap to an array
      const albumsArray = Object.values(albumsMap);
      // console.log('---------------', albumsArray, '-----------------');
      setAlbums(albumsArray);
    }

    fetchCollection().catch(error => {
      console.error('Error fetching collection:', error);
    });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.adminButton} onPress={handleAdminPress}>
          <Text style={styles.adminButtonText}>Admin</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.adminButton} onPress={handleFabPress}>
          <Text style={styles.adminButtonText}>Favourite</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.adminButton} onPress={handleLogout}>
          <Text style={styles.adminButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Albums</Text>

      <AlbumList albums={albums} onAlbumPress={handleAlbumPress} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.textLight,
  },
  adminButton: {
    flex: 1,
    alignItems: 'center',
  },
  adminButtonText: {
    color: Colors.primary,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    fontWeight: 'bold',
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
});

export default HomeScreen;
