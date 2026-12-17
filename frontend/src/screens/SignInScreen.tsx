
import React, { useCallback, useEffect, useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";

import { useOAuth, useAuth } from "@clerk/clerk-expo";
import * as WebBrowser from "expo-web-browser";
import { Ionicons } from "@expo/vector-icons";

import type { ScreenProps } from "../types";

WebBrowser.maybeCompleteAuthSession();

const SignInScreen = ({ navigation }: ScreenProps) => {

  // Clerk Authentication
  const { isLoaded, isSignedIn } = useAuth();

  const { startOAuthFlow } = useOAuth({
    strategy: "oauth_google",
  });

  // Loading State
  const [loading, setLoading] = useState(false);

  // Navigate to HomeScreen after login
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      navigation.replace("HomeScreen");
    }
  }, [isLoaded, isSignedIn, navigation]);

  // Google Sign-In Function
  const onSignInWithGoogle = useCallback(async () => {

    if (!isLoaded || loading) return;

    try {
      setLoading(true);

      const {
        createdSessionId,
        setActive,
      } = await startOAuthFlow();

      if (createdSessionId && setActive) {

        await setActive({
          session: createdSessionId,
        });

      } else {

        Alert.alert(
          "Sign In Incomplete",
          "Additional authentication steps are required."
        );

      }

    } catch (error) {

      console.error("Google Sign-In Error:", error);

      Alert.alert(
        "Sign In Failed",
        "Unable to sign in with Google. Please try again."
      );

    } finally {

      setLoading(false);

    }

  }, [isLoaded, loading, startOAuthFlow]);

  return (

    <View style={styles.container}>

      {/* App Name */}
      <Text style={styles.title}>
        SnapMap
      </Text>

      {/* Subtitle */}
      <Text style={styles.subtitle}>
        See what's happening on campus
      </Text>

      {/* Google Sign-In Button */}
      <TouchableOpacity
        style={[
          styles.googleButton,
          (!isLoaded || loading) && styles.disabledButton,
        ]}
        onPress={onSignInWithGoogle}
        disabled={!isLoaded || loading}
        activeOpacity={0.8}
      >

        {loading ? (

          <ActivityIndicator
            size="small"
            color="#4285F4"
          />

        ) : (

          <View style={styles.buttonContent}>

            <Ionicons
              name="logo-google"
              size={22}
              color="#4285F4"
            />

            <Text style={styles.googleButtonText}>
              Continue with Google
            </Text>

          </View>

        )}

      </TouchableOpacity>

      {/* Footer */}
      <Text style={styles.footer}>
        Welcome to your campus community
      </Text>

    </View>

  );
};

// Styles
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },

  title: {
    fontSize: 38,
    fontWeight: "bold",
    color: "#2563EB",
    marginBottom: 12,
  },

  subtitle: {
    fontSize: 16,
    color: "#666666",
    marginBottom: 45,
    textAlign: "center",
  },

  googleButton: {
    width: "100%",
    height: 55,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  },

  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  googleButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333333",
  },

  disabledButton: {
    opacity: 0.6,
  },

  footer: {
    marginTop: 30,
    fontSize: 13,
    color: "#999999",
  },

});

export default SignInScreen;
