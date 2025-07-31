import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
// import DocumentPicker from 'react-native-document-picker';
// import storage from '@react-native-firebase/storage';
import firestore from '@react-native-firebase/firestore';

const AdminScreen = ({ navigation }) => {
  const [trackName, setTrackName] = useState('');
  const [artist, setArtist] = useState('');
  const [album, setAlbum] = useState('');
  const [duration, setDuration] = useState('');
  const [coverArt, setCoverArt] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const pickFile = async () => {
    /* try {
      const res = await DocumentPicker.pickSingle({
        type: DocumentPicker.types.audio,
      });
      setFile(res);
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        Alert.alert('File Picker Error', err.message);
      }
    } */
  };

  const uploadTrack = async () => {
    if (!trackName || !artist || !album || !duration || !file) {
      Alert.alert('Missing Fields', 'Please fill all fields and pick a file.');
      return;
    }

    try {
      setUploading(true);

      const fileName = `${Date.now()}_${file.name}`;
      const ref = null; //storage().ref(`music/${fileName}`);
      await ref.putFile(file.uri);
      const downloadURL = await ref.getDownloadURL();

      await firestore()
        .collection('Test')
        .add({
          name: trackName,
          artist,
          album,
          duration: parseFloat(duration),
          coverArt,
          link: downloadURL,
          isFavorite: false,
          createdAt: firestore.FieldValue.serverTimestamp(),
        });

      Alert.alert('Success', 'Track uploaded successfully.');
      setTrackName('');
      setArtist('');
      setAlbum('');
      setDuration('');
      setCoverArt('');
      setFile(null);
    } catch (error) {
      console.error(error);
      Alert.alert('Upload Failed', error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Panel - Upload Track</Text>

      <TextInput
        style={styles.input}
        placeholder="Track Name"
        value={trackName}
        onChangeText={setTrackName}
      />
      <TextInput
        style={styles.input}
        placeholder="Artist"
        value={artist}
        onChangeText={setArtist}
      />
      <TextInput
        style={styles.input}
        placeholder="Album"
        value={album}
        onChangeText={setAlbum}
      />
      <TextInput
        style={styles.input}
        placeholder="Duration (in seconds)"
        value={duration}
        onChangeText={setDuration}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Cover Art URL (optional)"
        value={coverArt}
        onChangeText={setCoverArt}
      />

      <TouchableOpacity style={styles.fileButton} onPress={pickFile}>
        <Text style={styles.fileButtonText}>
          {file ? `Selected: ${file.name}` : 'Choose Audio File'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.uploadButton}
        onPress={uploadTrack}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.uploadButtonText}>Upload Track</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#f1f1f1',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  fileButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginVertical: 10,
  },
  fileButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  uploadButton: {
    backgroundColor: '#30c23b',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  uploadButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default AdminScreen;
