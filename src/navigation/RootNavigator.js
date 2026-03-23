// src/navigation/RootNavigator.js
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useAuth } from "../context/AuthContext";
import LoginScreen      from "../screens/auth/LoginScreen";
import RegisterScreen   from "../screens/auth/RegisterScreen";
import CustomerNavigator from "./CustomerNavigator";
import AdminNavigator    from "./AdminNavigator";
import { COLORS } from "../constants/theme";

const Stack = createNativeStackNavigator();

function LoadingScreen() {
  return (
    <View style={S.loading}>
      <ActivityIndicator size="large" color={COLORS.gold} />
    </View>
  );
}

export default function RootNavigator() {
  const { user, userRole, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: "fade" }}>
        {!user ? (
          <>
            <Stack.Screen name="Login"    component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : userRole === "admin" ? (
          <Stack.Screen name="AdminApp"    component={AdminNavigator} />
        ) : (
          <Stack.Screen name="CustomerApp" component={CustomerNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const S = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: COLORS.dark,
    alignItems: "center",
    justifyContent: "center",
  },
});
