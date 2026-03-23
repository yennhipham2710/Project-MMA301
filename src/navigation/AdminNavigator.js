import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";
import AdminProductsScreen  from "../screens/admin/AdminProductsScreen";
import AdminOrdersScreen    from "../screens/admin/AdminOrdersScreen";
import AdminUsersScreen     from "../screens/admin/AdminUsersScreen";
import AdminProfileScreen   from "../screens/admin/AdminProfileScreen";
import ChangePasswordScreen from "../screens/shared/ChangePasswordScreen";

import { COLORS } from "../constants/theme";

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AdminProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminProfileMain" component={AdminProfileScreen} />
      <Stack.Screen name="ChangePassword"   component={ChangePasswordScreen} />
    </Stack.Navigator>
  );
}

const TABS = {
  AdminDashboard: { icon: "bar-chart-outline",  label: "Fashion Luxury" },
  AdminProducts:  { icon: "shirt-outline",       label: "Sản phẩm" },
  AdminOrders:    { icon: "cube-outline",         label: "Đơn hàng" },
  AdminUsers:     { icon: "people-outline",       label: "Người dùng" },
  AdminProfile:   { icon: "key-outline",          label: "Tài khoản" },
};

export default function AdminNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle:      { backgroundColor: COLORS.dark },
        headerTintColor:  COLORS.gold,
        headerTitleStyle: { fontSize: 16, fontWeight: "600", color: COLORS.gold },
        headerTitle: TABS[route.name]?.label || "",
        tabBarStyle: tabS.bar,
        tabBarActiveTintColor:   COLORS.gold,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: tabS.label,
        tabBarIcon: ({ focused }) => (
          <View style={[tabS.icon, focused && tabS.iconActive]}>
            <Ionicons
              name={TABS[route.name]?.icon}
              size={22}
              color={focused ? COLORS.gold : COLORS.textMuted}
            />
          </View>
        ),
      })}
    >
      <Tab.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ title: "Tổng quan" }} />
      <Tab.Screen name="AdminProducts"  component={AdminProductsScreen}  options={{ title: "Sản phẩm" }} />
      <Tab.Screen name="AdminOrders"    component={AdminOrdersScreen}    options={{ title: "Đơn hàng" }} />
      <Tab.Screen name="AdminUsers"     component={AdminUsersScreen}     options={{ title: "Người dùng" }} />
      <Tab.Screen name="AdminProfile"   component={AdminProfileStack}    options={{ title: "Tài khoản", headerShown: false }} />
    </Tab.Navigator>
  );
}

const tabS = StyleSheet.create({
  bar:  { backgroundColor: COLORS.dark, borderTopWidth: 0, height: 72, paddingBottom: 8, paddingTop: 8, elevation: 12 },
  label:{ fontSize: 9, fontWeight: "500", letterSpacing: 0.3, marginTop: 2 },
  icon: { alignItems: "center", justifyContent: "center", width: 40, height: 32, borderRadius: 16 },
  iconActive: { backgroundColor: "rgba(201,169,110,0.15)" },
});
