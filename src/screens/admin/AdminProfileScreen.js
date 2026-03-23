import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";

export default function AdminProfileScreen({ navigation }) {
  const { userProfile, logout } = useAuth();

  const handleLogout = () =>
    Alert.alert("Đăng xuất", "Bạn có chắc muốn đăng xuất?", [
      { text: "Hủy", style: "cancel" },
      { text: "Đăng xuất", style: "destructive", onPress: logout },
    ]);

  const initials = (userProfile?.name || "A")
    .split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  const menuItems = [
    {
      icon: "lock-closed-outline",
      label: "Đổi mật khẩu",
      color: COLORS.gold,
      bg: "rgba(201,169,110,0.12)",
      onPress: () => navigation.navigate("ChangePassword"),
    },
  ];

  return (
    <ScrollView style={S.root} showsVerticalScrollIndicator={false}>
      <View style={S.hero}>
        <View style={S.avatar}><Text style={S.avatarText}>{initials}</Text></View>
        <Text style={S.name}>{userProfile?.name || "Admin"}</Text>
        <Text style={S.email}>{userProfile?.email}</Text>
        <View style={S.roleBadge}><Text style={S.roleText}>🔑 Quản trị viên</Text></View>
      </View>

      <View style={S.card}>
        {[
          { icon: "👤", label: "Họ và tên",      value: userProfile?.name || "—" },
          { icon: "📧", label: "Email",           value: userProfile?.email || "—" },
          { icon: "🔑", label: "Quyền truy cập", value: "Full Admin" },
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

      {/* Actions */}
      <View style={S.card}>
        {menuItems.map((item) => (
          <TouchableOpacity key={item.label} style={S.menuRow} onPress={item.onPress} activeOpacity={0.7}>
            <View style={[S.menuIconBox, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={18} color={item.color} />
            </View>
            <Text style={S.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={S.logoutBtn} onPress={handleLogout}>
        <Text style={S.logoutText}>🚪  Đăng xuất</Text>
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const S = StyleSheet.create({
  root:   { flex: 1, backgroundColor: COLORS.cream },
  hero:   { backgroundColor: COLORS.dark, padding: 32, paddingTop: 48, alignItems: "center", gap: 8 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.success, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: "rgba(39,174,96,0.4)" },
  avatarText: { fontSize: 28, fontWeight: "700", color: COLORS.white },
  name:   { fontSize: SIZES.xl, fontWeight: "300", color: COLORS.cream },
  email:  { fontSize: SIZES.sm, color: COLORS.textMuted },
  roleBadge: { backgroundColor: "rgba(39,174,96,0.15)", paddingHorizontal: 14, paddingVertical: 5, borderRadius: RADIUS.full, borderWidth: 1, borderColor: "rgba(39,174,96,0.4)" },
  roleText:  { fontSize: SIZES.sm, color: COLORS.success, fontWeight: "500" },
  card:   { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, margin: 16, marginBottom: 12, overflow: "hidden", ...SHADOW.sm },
  infoRow:{ flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 14 },
  infoIcon: { fontSize: 20, width: 28, textAlign: "center" },
  infoLabel:{ fontSize: SIZES.sm, color: COLORS.textMuted, marginBottom: 2 },
  infoValue:{ fontSize: SIZES.md, color: COLORS.dark, fontWeight: "500" },
  menuRow: { flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 14 },
  menuIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  menuLabel:   { flex: 1, fontSize: SIZES.md, color: COLORS.dark, fontWeight: "500" },
  logoutBtn: { margin: 16, marginTop: 4, backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, alignItems: "center", borderWidth: 1.5, borderColor: "#FADBD8", ...SHADOW.sm },
  logoutText:{ fontSize: SIZES.md, color: COLORS.danger, fontWeight: "600" },
});
