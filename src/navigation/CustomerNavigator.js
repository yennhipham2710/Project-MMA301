import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, Text, StyleSheet } from "react-native";
import HomeScreen          from "../screens/customer/HomeScreen";
import ProductDetailScreen from "../screens/customer/ProductDetailScreen";
import CartScreen          from "../screens/customer/CartScreen";
import CheckoutScreen      from "../screens/customer/CheckoutScreen";
import OrdersScreen        from "../screens/customer/OrdersScreen";
import ProfileScreen       from "../screens/customer/ProfileScreen";
import ChangePasswordScreen from "../screens/shared/ChangePasswordScreen";
import { useCart } from "../context/CartContext";
import { COLORS } from "../constants/theme";

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function ShopStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home"          component={HomeScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="Cart"          component={CartScreen} />
      <Stack.Screen name="Checkout"      component={CheckoutScreen} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileMain"     component={ProfileScreen} />
      <Stack.Screen name="ChangePassword"  component={ChangePasswordScreen} />
    </Stack.Navigator>
  );
}

function OrdersStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="OrdersMain" component={OrdersScreen} />
    </Stack.Navigator>
  );
}

const TABS = {
  Shop: "🏪", Cart: "🛒", Orders: "📦", Profile: "👤",
};

export default function CustomerNavigator() {
  const { totalItems } = useCart();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle:             tabS.bar,
        tabBarActiveTintColor:   COLORS.gold,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: tabS.label,
        tabBarIcon: ({ focused }) => (
          <View style={[tabS.icon, focused && tabS.iconActive]}>
            <Text style={{ fontSize: 20 }}>{TABS[route.name]}</Text>
            {route.name === "Cart" && totalItems > 0 && (
              <View style={tabS.badge}>
                <Text style={tabS.badgeText}>{totalItems > 9 ? "9+" : totalItems}</Text>
              </View>
            )}
          </View>
        ),
      })}
    >
      <Tab.Screen name="Shop"    component={ShopStack}    options={{ title: "Cửa hàng" }} />
      <Tab.Screen name="Cart"    component={CartScreen}   options={{ title: "Giỏ hàng" }} />
      <Tab.Screen name="Orders"  component={OrdersStack}  options={{ title: "Đơn hàng" }} />
      <Tab.Screen name="Profile" component={ProfileStack} options={{ title: "Tài khoản" }} />
    </Tab.Navigator>
  );
}

const tabS = StyleSheet.create({
  bar:   { backgroundColor: COLORS.dark, borderTopWidth: 0, height: 72, paddingBottom: 8, paddingTop: 8, elevation: 12 },
  label: { fontSize: 10, fontWeight: "500", letterSpacing: 0.5, marginTop: 2 },
  icon:  { position: "relative", alignItems: "center", justifyContent: "center", width: 40, height: 32, borderRadius: 16 },
  iconActive: { backgroundColor: "rgba(201,169,110,0.15)" },
  badge: { position: "absolute", top: -2, right: -4, backgroundColor: COLORS.gold, minWidth: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  badgeText: { fontSize: 9, fontWeight: "800", color: COLORS.dark },
});
