import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
  RefreshControl, TouchableOpacity, Alert,
} from "react-native";
import {
  collection, getDocs, doc, updateDoc, query, orderBy,
} from "firebase/firestore";
import { db } from "../../config/firebase";
import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";
import { Ionicons } from "@expo/vector-icons";

export default function AdminUsersScreen() {
  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const q    = query(collection(db, "users"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const toggleRole = (userId, currentRole) => {
    const newRole = currentRole === "admin" ? "customer" : "admin";
    Alert.alert("Đổi vai trò", `Chuyển thành ${newRole === "admin" ? "Admin" : "Khách hàng"}?`, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xác nhận", onPress: async () => {
          await updateDoc(doc(db, "users", userId), { role: newRole });
          setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role: newRole } : u));
        }
      },
    ]);
  };

  const toggleLock = (userId, isLocked, userName) => {
    const action = isLocked ? "mở khoá" : "khoá";
    Alert.alert(
      isLocked ? "🔓 Mở khoá tài khoản" : "🔒 Khoá tài khoản",
      `Bạn có muốn ${action} tài khoản của ${userName || "người dùng này"}?`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: isLocked ? "Mở khoá" : "Khoá",
          style: isLocked ? "default" : "destructive",
          onPress: async () => {
            const newLocked = !isLocked;
            await updateDoc(doc(db, "users", userId), { locked: newLocked });
            setUsers((prev) =>
              prev.map((u) => u.id === userId ? { ...u, locked: newLocked } : u)
            );
            Alert.alert(
              "Thành công",
              newLocked
                ? `Đã khoá tài khoản ${userName}.`
                : `Đã mở khoá tài khoản ${userName}.`
            );
          },
        },
      ]
    );
  };

  const formatDate = (ts) => {
    if (!ts) return "";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString("vi-VN");
  };

  const renderUser = ({ item }) => {
    const isAdmin  = item.role === "admin";
    const isLocked = item.locked === true;
    const initials = (item.name || item.email || "?")
      .split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

    return (
      <View style={[S.card, isLocked && S.cardLocked]}>
        <View style={[S.avatar, { backgroundColor: isLocked ? "#FADBD8" : isAdmin ? "#D5F5E3" : COLORS.goldLight }]}>
          <Text style={[S.avatarText, { color: isLocked ? COLORS.danger : isAdmin ? COLORS.success : COLORS.dark }]}>
            {initials}
          </Text>
        </View>

        <View style={S.info}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text style={S.name}>{item.name || "—"}</Text>
            {isLocked && (
              <View style={S.lockedBadge}>
                <Ionicons name="lock-closed" size={10} color={COLORS.danger} />
                <Text style={S.lockedBadgeText}>Đã khoá</Text>
              </View>
            )}
          </View>
          <Text style={S.email} numberOfLines={1}>{item.email}</Text>
          <Text style={S.date}>Tham gia: {formatDate(item.createdAt)}</Text>
        </View>

        <View style={{ alignItems: "flex-end", gap: 8 }}>
          {/* Role badge */}
          <TouchableOpacity
            style={[S.roleBadge, { backgroundColor: isAdmin ? "#D5F5E3" : "#FEF9E7" }]}
            onPress={() => toggleRole(item.id, item.role)}
          >
            <Text style={[S.roleText, { color: isAdmin ? COLORS.success : COLORS.warning }]}>
              {isAdmin ? "🔑 Admin" : "👤 KH"}
            </Text>
          </TouchableOpacity>

          {/* Lock / Unlock button */}
          <TouchableOpacity
            style={[S.lockBtn, isLocked ? S.lockBtnActive : S.lockBtnIdle]}
            onPress={() => toggleLock(item.id, isLocked, item.name || item.email)}
          >
            <Ionicons
              name={isLocked ? "lock-closed" : "lock-open-outline"}
              size={12}
              color={isLocked ? COLORS.danger : COLORS.textMuted}
            />
            <Text style={[S.lockBtnText, { color: isLocked ? COLORS.danger : COLORS.textMuted }]}>
              {isLocked ? "Khoá" : "Mở"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) return (
    <View style={S.center}>
      <ActivityIndicator size="large" color={COLORS.gold} />
    </View>
  );

  const admins    = users.filter((u) => u.role === "admin").length;
  const customers = users.length - admins;
  const locked    = users.filter((u) => u.locked).length;

  return (
    <FlatList
      data={users}
      renderItem={renderUser}
      keyExtractor={(i) => i.id}
      contentContainerStyle={{ padding: 16 }}
      showsVerticalScrollIndicator={false}
      style={{ backgroundColor: COLORS.cream }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); fetchUsers(); }}
          tintColor={COLORS.gold}
        />
      }
      ListHeaderComponent={
        <View>
          <Text style={S.title}>Người dùng ({users.length})</Text>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
            <View style={[S.pill, { backgroundColor: "#D5F5E3" }]}>
              <Text style={[S.pillText, { color: COLORS.success }]}>🔑 {admins} Admin</Text>
            </View>
            <View style={[S.pill, { backgroundColor: "#FEF9E7" }]}>
              <Text style={[S.pillText, { color: COLORS.warning }]}>👤 {customers} Khách hàng</Text>
            </View>
            {locked > 0 && (
              <View style={[S.pill, { backgroundColor: "#FADBD8" }]}>
                <Text style={[S.pillText, { color: COLORS.danger }]}>🔒 {locked} Bị khoá</Text>
              </View>
            )}
          </View>
          <Text style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 16 }}>
            💡 Nhấn nhãn vai trò để đổi · Nhấn 🔒 để khoá/mở khoá tài khoản
          </Text>
        </View>
      }
      ListEmptyComponent={
        <View style={S.center}>
          <Text style={{ color: COLORS.textMuted }}>Chưa có người dùng</Text>
        </View>
      }
    />
  );
}

const S = StyleSheet.create({
  title:       { fontSize: SIZES.xl, fontWeight: "600", color: COLORS.dark, marginBottom: 12 },
  pill:        { paddingHorizontal: 14, paddingVertical: 6, borderRadius: RADIUS.full },
  pillText:    { fontSize: SIZES.sm, fontWeight: "600" },

  card:        {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14,
    marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 12, ...SHADOW.sm,
  },
  cardLocked:  { backgroundColor: "#FEF0EE", borderWidth: 1, borderColor: "#FADBD8" },

  avatar:      { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  avatarText:  { fontWeight: "700", fontSize: SIZES.md },

  info:        { flex: 1 },
  name:        { fontSize: SIZES.md, fontWeight: "600", color: COLORS.dark },
  email:       { fontSize: SIZES.sm, color: COLORS.textMuted, marginTop: 2 },
  date:        { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },

  lockedBadge: {
    flexDirection: "row", alignItems: "center", gap: 3,
    backgroundColor: "#FADBD8", borderRadius: RADIUS.full,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  lockedBadgeText: { fontSize: 9, color: COLORS.danger, fontWeight: "700" },

  roleBadge:   { paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.full },
  roleText:    { fontSize: SIZES.sm, fontWeight: "600" },

  lockBtn:     {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: RADIUS.full, borderWidth: 1,
  },
  lockBtnIdle:   { borderColor: COLORS.border, backgroundColor: COLORS.cream },
  lockBtnActive: { borderColor: "#FADBD8",     backgroundColor: "#FADBD8" },
  lockBtnText:   { fontSize: 10, fontWeight: "600" },

  center:      { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.cream, paddingTop: 60 },
});
