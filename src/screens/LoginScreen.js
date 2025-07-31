import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { GoogleSigninButton } from '@react-native-google-signin/google-signin';
import Colors from '../constants/Colors';
import * as AuthService from '../services/AuthService';
import {
  debugGoogleSignIn,
  resetGoogleSignIn,
} from '../services/GoogleSignInDebug';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);

  // Initialize auth services
  useEffect(() => {
    AuthService.initializeGoogleSignIn();

    // Handle user state changes
    const unsubscribe = AuthService.onAuthStateChanged(user => {
      setUser(user);
      if (initializing) setInitializing(false);

      // If user is logged in, navigate to main app
      if (user) {
        navigation.replace('Main');
      }
    });

    return unsubscribe; // unsubscribe on unmount
  }, []);

  // Email/Password Sign In
  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    setIsLoading(true);
    try {
      const result = await AuthService.signInWithEmail(email, password);
      if (!result.success) {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Sign in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Email/Password Sign Up
  const handleSignUp = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    setIsLoading(true);
    try {
      const result = await AuthService.signUpWithEmail(email, password);
      if (result.success) {
        Alert.alert('Success', 'Account created successfully!');
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Sign up failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Google Sign In
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      // Make sure Google Sign-In is properly initialized
      AuthService.initializeGoogleSignIn();

      // Sign in with Google
      const result = await AuthService.signInWithGoogle();

      if (!result.success) {
        console.error('Google Sign-In Error:', result.error);
        Alert.alert('Google Sign-In Error', result.error, [{ text: 'OK' }], {
          cancelable: true,
        });
      }
    } catch (error) {
      console.error('Unexpected error during Google sign-in:', error);
      Alert.alert(
        'Error',
        'An unexpected error occurred during Google sign-in. Please try again.',
        [{ text: 'OK' }],
        { cancelable: true },
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (initializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.title}>RN Music Player</Text>
        <Text style={styles.subtitle}>Sign in to continue listening</Text>
      </View>

      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={Colors.text}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={Colors.text}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleSignIn}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Sign In</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.signUpButton]}
          onPress={handleSignUp}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Sign Up</Text>
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        <GoogleSigninButton
          style={styles.googleButton}
          size={GoogleSigninButton.Size.Wide}
          color={GoogleSigninButton.Color.Dark}
          onPress={handleGoogleSignIn}
          disabled={isLoading}
        />

        {__DEV__ && (
          <View style={styles.debugContainer}>
            <TouchableOpacity
              style={styles.debugButton}
              onPress={debugGoogleSignIn}
            >
              <Text style={styles.debugButtonText}>Debug Google Sign-In</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.debugButton, styles.resetButton]}
              onPress={resetGoogleSignIn}
            >
              <Text style={styles.debugButtonText}>Reset Google Sign-In</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
    backgroundColor: Colors.primary,
    padding: 20,
    borderRadius: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.textLight,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textLight,
  },
  formContainer: {
    width: '100%',
  },
  input: {
    backgroundColor: Colors.textLight,
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    color: Colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: 24,
    padding: 15,
    alignItems: 'center',
    marginBottom: 15,
  },
  signUpButton: {
    backgroundColor: Colors.secondary,
    borderWidth: 0,
  },
  buttonText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    color: Colors.text,
    paddingHorizontal: 10,
  },
  googleButton: {
    width: '100%',
    height: 48,
    alignSelf: 'center',
  },
  debugContainer: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  debugButton: {
    backgroundColor: Colors.secondary,
    borderRadius: 24,
    padding: 10,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  resetButton: {
    backgroundColor: Colors.error,
  },
  debugButtonText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default LoginScreen;
