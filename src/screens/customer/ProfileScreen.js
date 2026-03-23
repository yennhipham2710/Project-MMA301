import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";

export default function ProfileScreen({ navigation }) {
  const { userProfile, logout } = useAuth();

  const handleLogout = () =>
    Alert.alert("Đăng xuất", "Bạn có chắc muốn đăng xuất?", [
      { text: "Hủy", style: "cancel" },
      { text: "Đăng xuất", style: "destructive", onPress: logout },
    ]);

  const initials = (userProfile?.name || userProfile?.email || "U")
    .split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  const menuItems = [
    { icon: "cube-outline",       label: "📦 Đơn hàng của tôi",    onPress: () => navigation.navigate("Orders") },
    
    { icon: "lock-closed-outline", label: "🔒 Đổi mật khẩu",       onPress: () => navigation.navigate("ChangePassword"), highlight: true },
  ];

  return (
    <ScrollView style={S.root} showsVerticalScrollIndicator={false}>
      <View style={S.hero}>
        <View style={S.avatar}><Text style={S.avatarText}>{initials}</Text></View>
        <Text style={S.name}>{userProfile?.name || "Người dùng"}</Text>
        <Text style={S.email}>{userProfile?.email}</Text>
        <View style={S.roleBadge}><Text style={S.roleText}>👤 Khách hàng</Text></View>
      </View>

      <View style={S.card}>
        {[
          { icon: "👤", label: "Họ và tên", value: userProfile?.name || "—" },
          { icon: "📧", label: "Email",     value: userProfile?.email || "—" },
          { icon: "🏷️", label: "Vai trò",  value: "Khách hàng" },
        ].map(({ icon, label, value }) => (
          <View key={label} style={S.infoRow}>
            <Text style={S.infoIcon}>{icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={S.infoLabel}>{label}</Text>
              <Text style={S.infoValue}>{value}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={S.card}>
        {menuItems.map((item) => (
          <TouchableOpacity key={item.label} style={S.menuRow} onPress={item.onPress} activeOpacity={0.7}>
            <Text style={[S.menuLabel, item.highlight && { color: COLORS.gold, fontWeight: "600" }]}>
              {item.label}
            </Text>
            <Text style={{ fontSize: 22, color: COLORS.textMuted }}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={S.logoutBtn} onPress={handleLogout}>
        <Text style={S.logoutText}>🚪  Đăng xuất</Text>
      </TouchableOpacity>
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const S = StyleSheet.create({
  root:   { flex: 1, backgroundColor: COLORS.cream },
  hero:   { backgroundColor: COLORS.dark, padding: 32, paddingTop: 60, alignItems: "center", gap: 8 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.gold, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: "rgba(201,169,110,0.3)" },
  avatarText: { fontSize: 28, fontWeight: "700", color: COLORS.dark },
  name:   { fontSize: SIZES.xl, fontWeight: "300", color: COLORS.cream },
  email:  { fontSize: SIZES.sm, color: COLORS.textMuted },
  roleBadge: { backgroundColor: "rgba(201,169,110,0.15)", paddingHorizontal: 14, paddingVertical: 5, borderRadius: RADIUS.full, borderWidth: 1, borderColor: "rgba(201,169,110,0.3)" },
  roleText:  { fontSize: SIZES.sm, color: COLORS.gold, fontWeight: "500" },
  card:   { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, margin: 16, marginBottom: 0, overflow: "hidden", ...SHADOW.sm },
  infoRow:{ flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 14 },
  infoIcon: { fontSize: 20, width: 28, textAlign: "center" },
  infoLabel:{ fontSize: SIZES.sm, color: COLORS.textMuted, marginBottom: 2 },
  infoValue:{ fontSize: SIZES.md, color: COLORS.dark, fontWeight: "500" },
  menuRow:{ flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  menuLabel: { flex: 1, fontSize: SIZES.md, color: COLORS.dark },
  logoutBtn: { margin: 16, marginTop: 20, backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, alignItems: "center", borderWidth: 1.5, borderColor: "#FADBD8", ...SHADOW.sm },
  logoutText:{ fontSize: SIZES.md, color: COLORS.danger, fontWeight: "600" },
});
