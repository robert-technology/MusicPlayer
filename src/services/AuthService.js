import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import firestore from '@react-native-firebase/firestore';

// Initialize Google Sign In
export const initializeGoogleSignIn = () => {
  console.log('Step 1', 'Configuring Google Sign-In...');
  GoogleSignin.configure({
    webClientId:
      '979258298974-33clkq866o1ti71ishbrhfvs1qjbhnn8.apps.googleusercontent.com', // Web client ID from Firebase
    offlineAccess: true, // If you need offline access
    forceCodeForRefreshToken: true, // Force code for refresh token
  });
};

// Sign in with email and password
export const signInWithEmail = async (email, password) => {
  try {
    const userCredential = await auth().signInWithEmailAndPassword(
      email,
      password,
    );
    return { success: true, user: userCredential.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Sign up with email and password
export const signUpWithEmail = async (email, password, displayName) => {
  try {
    const userCredential = await auth().createUserWithEmailAndPassword(
      email,
      password,
    );

    // Update user profile with display name
    if (displayName) {
      await userCredential.user.updateProfile({
        displayName: displayName,
      });
    }

    // Create user document in Firestore
    await createUserDocument(userCredential.user);

    return { success: true, user: userCredential.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Sign in with Google
export const signInWithGoogle = async () => {
  try {
    console.log('Step 2', 'Checking Google Play Services...');
    // Check if your device supports Google Play
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    console.log('Step 2 Success', 'Google Play Services are available');

    // Get the users ID token

    console.log('Step 4', 'Attempting to get user ID token...');
    const { idToken } = await GoogleSignin.signIn();

    if (!idToken) {
      return {
        success: false,
        error: 'Failed to get ID token from Google Sign In',
      };
    }

    console.log('Step 5', 'Creating Firebase credential...');
    // Create a Google credential with the token
    const googleCredential = auth.GoogleAuthProvider.credential(idToken);

    console.log('Step 6', 'Signing in to Firebase...');
    // Sign-in the user with the credential
    const userCredential = await auth().signInWithCredential(googleCredential);

    // Create user document in Firestore if it doesn't exist
    await createUserDocument(userCredential.user);

    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error('Google Sign-In Error:', error);

    // Provide more specific error messages based on error code
    if (error.code === 'DEVELOPER_ERROR') {
      return {
        success: false,
        error:
          'Google Sign-In configuration error. Please check your Firebase setup and SHA-1 fingerprint.',
      };
    } else if (error.code === 'SIGN_IN_CANCELLED') {
      return { success: false, error: 'Sign in was cancelled' };
    } else if (error.code === 'PLAY_SERVICES_NOT_AVAILABLE') {
      return {
        success: false,
        error: 'Play services not available or outdated',
      };
    }

    return {
      success: false,
      error: error.message || 'An unknown error occurred',
    };
  }
};

// Sign out
export const signOut = async () => {
  try {
    // Sign out from Firebase
    await auth().signOut();

    console.log('Step 3', 'Signing out from any previous session...');

    // Check if user was signed in with Google and sign out from Google as well
    const isSignedIn = await GoogleSignin.isSignedIn();
    if (isSignedIn) {
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
    }

    return { success: true };
  } catch (error) {
    console.error('Sign out error:', error);
    return { success: false, error: error.message || 'Failed to sign out' };
  }
};

// Create user document in Firestore
const createUserDocument = async user => {
  if (!user) return;

  const userRef = firestore().collection('users').doc(user.uid);
  const snapshot = await userRef.get();

  // If user document doesn't exist, create it
  if (!snapshot.exists) {
    const { email, displayName, photoURL } = user;
    const createdAt = firestore.FieldValue.serverTimestamp();

    try {
      await userRef.set({
        displayName,
        email,
        photoURL,
        createdAt,
        favorites: [],
      });
    } catch (error) {
      console.error('Error creating user document', error);
    }
  }
};

// Get current user
export const getCurrentUser = () => {
  return auth().currentUser;
};

// Listen for auth state changes
export const onAuthStateChanged = callback => {
  return auth().onAuthStateChanged(callback);
};

// Update user profile
export const updateUserProfile = async (displayName, photoURL) => {
  try {
    const user = auth().currentUser;
    if (user) {
      await user.updateProfile({
        displayName: displayName || user.displayName,
        photoURL: photoURL || user.photoURL,
      });
      return { success: true };
    }
    return { success: false, error: 'No user is signed in' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Reset password
export const resetPassword = async email => {
  try {
    await auth().sendPasswordResetEmail(email);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
