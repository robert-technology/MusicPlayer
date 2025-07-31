import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Alert, Platform } from 'react-native';

/**
 * Debug helper for Google Sign-In issues
 * Call this function when you encounter DEVELOPER_ERROR
 */
export const debugGoogleSignIn = async () => {
  try {
    // Check if Google Play Services is available
    const playServicesAvailable = await GoogleSignin.hasPlayServices({
      showPlayServicesUpdateDialog: true,
    })
      .then(() => true)
      .catch(() => false);

    // Get current configuration
    const config = GoogleSignin.getConfigs();

    // Check if user is already signed in
    const isSignedIn = await GoogleSignin.isSignedIn();

    // Get current user info if signed in
    let currentUser = null;
    if (isSignedIn) {
      currentUser = await GoogleSignin.getCurrentUser();
    }

    // Compile debug info
    const debugInfo = {
      platform: Platform.OS,
      playServicesAvailable,
      configuration: config,
      isSignedIn,
      currentUser: currentUser
        ? {
            id: currentUser.user.id,
            email: currentUser.user.email,
            // Don't include tokens for security
          }
        : null,
    };

    console.log(
      'Google Sign-In Debug Info:',
      JSON.stringify(debugInfo, null, 2),
    );

    // Show debug info in alert
    Alert.alert(
      'Google Sign-In Debug Info',
      `Platform: ${Platform.OS}\n` +
        `Play Services Available: ${playServicesAvailable}\n` +
        `Web Client ID: ${config?.webClientId ? 'Configured' : 'Missing'}\n` +
        `Is Signed In: ${isSignedIn}\n` +
        `User Email: ${currentUser?.user?.email || 'Not signed in'}\n\n` +
        'Full debug info logged to console',
      [{ text: 'OK' }],
    );

    return debugInfo;
  } catch (error) {
    console.error('Error in debugGoogleSignIn:', error);
    Alert.alert('Debug Error', `Failed to get debug info: ${error.message}`, [
      { text: 'OK' },
    ]);
    return { error: error.message };
  }
};

/**
 * Reset Google Sign-In completely
 * Use this as a last resort when nothing else works
 */
export const resetGoogleSignIn = async () => {
  try {
    // Check if signed in
    const isSignedIn = await GoogleSignin.isSignedIn();

    if (isSignedIn) {
      // Revoke access and sign out
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
    }

    // Re-configure Google Sign-In
    GoogleSignin.configure({
      webClientId:
        '979258298974-33clkq866o1ti71ishbrhfvs1qjbhnn8.apps.googleusercontent.com',
      offlineAccess: true,
      forceCodeForRefreshToken: true,
    });

    Alert.alert(
      'Google Sign-In Reset',
      'Google Sign-In has been reset. Please try signing in again.',
      [{ text: 'OK' }],
    );

    return { success: true };
  } catch (error) {
    console.error('Error resetting Google Sign-In:', error);
    Alert.alert(
      'Reset Error',
      `Failed to reset Google Sign-In: ${error.message}`,
      [{ text: 'OK' }],
    );
    return { success: false, error: error.message };
  }
};
