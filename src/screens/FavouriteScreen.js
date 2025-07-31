// src/screens/AdminScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import Colors from '../constants/Colors';
import TrackPlayer, { Capability, State } from 'react-native-track-player';

const TRACK_PLAYER_CONTROLS_OPTS = {
  waitforBuffer: true,
  stopWithApp: false,
  alwaysPauseOnInterruption: true,
  capabilities: [
    Capability.Play,
    Capability.Pause,
    Capability.SkipToNext,
    Capability.SkipToPrevious,
    Capability.SeekTo,
  ],
  compactCapabilities: [
    Capability.Play,
    Capability.Pause,
    Capability.SkipToNext,
    Capability.SkipToPrevious,
  ],
};

const FavouriteScreen = ({
  route,
  favoriteTracks: favoriteTrackIds,
  toggleFavoriteTrack,
}) => {
  const [albums, setAlbums] = useState(route.params.albums || null);
  const [favouriteTracks, setFavouriteTracks] = useState([]);
  const [playbackId, setPlaybackId] = useState('-1');

  useEffect(() => {
    if (favouriteTracks.length > 0) {
      const setupPlayer = async () => {
        try {
          await TrackPlayer.reset();

          if (favouriteTracks) {
            await TrackPlayer.add(favouriteTracks);
            await TrackPlayer.updateOptions(TRACK_PLAYER_CONTROLS_OPTS);
          }
        } catch (error) {
          console.warn('TrackPlayer setup error:', error.message);
        }
      };

      setupPlayer();
    }
  }, [favouriteTracks]);

  useEffect(() => {
    if (albums) {
      let tempTracks = [];
      albums[0].tracks.forEach(item => {
        if (favoriteTrackIds.includes(item.id)) {
          tempTracks.push(item);
        }
      });
      setFavouriteTracks(tempTracks);
    }
  }, [albums, favoriteTrackIds]);

  const handlePlayPause = async index => {
    if (playbackId === index) {
      setPlaybackId('-1');
      await TrackPlayer.pause();
    } else {
      setPlaybackId(index);
      console.log(index);
      await TrackPlayer.skip(Number(index));
      await TrackPlayer.play();
    }
  };

  const renderTrackItem = ({ item, index }) => {
    const isFavorite = favoriteTrackIds.includes(item.id);

    return (
      <View style={styles.trackItem}>
        <Text style={styles.trackNumber}>{index + 1}</Text>
        <View style={styles.trackInfo}>
          <Text style={styles.trackTitle}>{item.title}</Text>
          <Text style={styles.trackGenre}>{item.artist}</Text>
        </View>
        <Text style={styles.trackDuration}>
          {Math.floor(item.duration / 60)}:
          {(item.duration % 60).toString().padStart(2, '0')}
        </Text>

        <TouchableOpacity
          onPress={() => toggleFavoriteTrack(item.id)}
          style={{ marginLeft: 12 }}
        >
          <Text style={{ fontSize: 20 }}>{isFavorite ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ marginLeft: 12 }}
          onPress={() => handlePlayPause(index)}
        >
          <Text style={{ fontSize: 20 }}>
            {playbackId === index ? '⏸️' : '▶️'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={{ marginLeft: 12 }}>
          <Text style={{ fontSize: 20 }}></Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Favourite Tracks</Text>

      <FlatList
        data={favouriteTracks}
        renderItem={renderTrackItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.trackList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 8,
  },
  trackList: {
    paddingHorizontal: 16,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  trackNumber: {
    width: 30,
    fontSize: 14,
    color: Colors.text,
    opacity: 0.6,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: 16,
    color: Colors.text,
    marginBottom: 2,
  },
  trackGenre: {
    fontSize: 12,
    color: Colors.text,
    opacity: 0.6,
  },
  trackDuration: {
    fontSize: 14,
    color: Colors.text,
    opacity: 0.8,
  },
});

export default FavouriteScreen;
