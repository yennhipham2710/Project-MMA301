import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from "react-native";

import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { collection, getDocs } from "firebase/firestore";

import { db } from "../../config/firebase";
import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";

export default function AdminDashboardScreen({ navigation }) {
  const [stats, setStats] = useState({
    orders: 0,
    products: 0,
    users: 0,
    revenue: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const [orderSnap, productSnap, userSnap] = await Promise.all([
        getDocs(collection(db, "orders")),
        getDocs(collection(db, "products")),
        getDocs(collection(db, "users")),
      ]);

      const orders = orderSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);

      setStats({
        orders: orders.length,
        products: productSnap.size,
        users: userSnap.size,
        revenue,
      });

      setRecentOrders(orders.slice(-5).reverse());
    } catch (err) {
      console.error("fetchStats:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, []);

  const fmtRevenue = (n) =>
    n >= 1_000_000
      ? (n / 1_000_000).toFixed(1) + "M"
      : n >= 1_000
      ? Math.round(n / 1_000) + "K"
      : String(n);

  const STATUS_LABEL = {
    pending: "Chờ",
    confirmed: "Xác nhận",
    shipping: "Đang giao",
    delivered: "Hoàn tất",
    cancelled: "Đã hủy",
  };

  if (loading)
    return (
      <View style={S.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    );

  return (
    <ScrollView
      style={S.root}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            fetchStats();
          }}
        />
      }
    >
      {/* HEADER */}
      <View style={S.header}>
        <Text style={S.title}>Dashboard</Text>
        <Text style={S.date}>
          {new Date().toLocaleDateString("vi-VN", {
            weekday: "long",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })}
        </Text>
      </View>

      {/* STATS */}
      <View style={S.statsGrid}>
        <StatCard
          icon="receipt-outline"
          label="Đơn hàng"
          value={stats.orders}
          color="#4F8EF7"
        />

        <StatCard
          icon="cash-outline"
          label="Doanh thu"
          value={fmtRevenue(stats.revenue)}
          color="#00B894"
        />

        <StatCard
          icon="tshirt-crew-outline"
          label="Sản phẩm"
          value={stats.products}
          color="#F39C12"
          type="material"
        />

        <StatCard
          icon="people-outline"
          label="Người dùng"
          value={stats.users}
          color="#9B59B6"
        />
      </View>

      {/* QUICK ACTION */}
      <View style={S.section}>
        <Text style={S.sectionTitle}>Thao tác nhanh</Text>

        <View style={S.actionsRow}>
          <ActionBtn
            icon="add-circle-outline"
            label="Thêm SP"
            screen="AdminProducts"
            navigation={navigation}
          />

          <ActionBtn
            icon="receipt-outline"
            label="Đơn hàng"
            screen="AdminOrders"
            navigation={navigation}
          />

          <ActionBtn
            icon="people-outline"
            label="Người dùng"
            screen="AdminUsers"
            navigation={navigation}
          />
        </View>
      </View>

      {/* RECENT ORDERS */}
      <View style={S.section}>
        <View style={S.rowBetween}>
          <Text style={S.sectionTitle}>Đơn hàng gần đây</Text>

          <TouchableOpacity
            onPress={() => navigation.navigate("AdminOrders")}
          >
            <Text style={S.viewAll}>Xem tất cả</Text>
          </TouchableOpacity>
        </View>

        {recentOrders.map((o) => (
          <View key={o.id} style={S.orderRow}>
            <View style={S.avatar}>
              <Text style={S.avatarText}>
                {(o.userName || "K")[0].toUpperCase()}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={S.orderName}>{o.userName || "Khách"}</Text>
              <Text style={S.orderId}>
                #{o.id.slice(-6).toUpperCase()}
              </Text>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <Text style={S.price}>
                {o.total?.toLocaleString("vi-VN")}đ
              </Text>

              <Text style={S.status}>
                {STATUS_LABEL[o.status]}
              </Text>
            </View>
          </View>
        ))}

        {recentOrders.length === 0 && (
          <Text style={S.empty}>Chưa có đơn hàng</Text>
        )}
      </View>
    </ScrollView>
  );
}

const StatCard = ({ icon, label, value, color, type }) => {
  return (
    <View style={S.statCard}>
      <View style={[S.iconWrap, { backgroundColor: color + "20" }]}>
        {type === "material" ? (
          <MaterialCommunityIcons name={icon} size={24} color={color} />
        ) : (
          <Ionicons name={icon} size={24} color={color} />
        )}
      </View>

      <Text style={S.statValue}>{value}</Text>
      <Text style={S.statLabel}>{label}</Text>
    </View>
  );
};

const ActionBtn = ({ icon, label, screen, navigation }) => {
  return (
    <TouchableOpacity
      style={S.actionBtn}
      onPress={() => navigation.navigate(screen)}
    >
      <Ionicons name={icon} size={26} color={COLORS.gold} />
      <Text style={S.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
};

const S = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F6F7FB",
  },

  header: {
    padding: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
  },

  date: {
    color: "#777",
    marginTop: 4,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },

  statCard: {
    width: "48%",
    backgroundColor: "#FFF",
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    ...SHADOW.sm,
  },

  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  statValue: {
    fontSize: 24,
    fontWeight: "700",
  },

  statLabel: {
    fontSize: 13,
    color: "#777",
  },

  section: {
    marginTop: 10,
    paddingHorizontal: 16,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },

  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  actionBtn: {
    flex: 1,
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 4,
    ...SHADOW.sm,
  },

  actionLabel: {
    marginTop: 6,
    fontSize: 12,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  viewAll: {
    color: COLORS.gold,
    fontSize: 13,
  },

  orderRow: {
    backgroundColor: "#FFF",
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    ...SHADOW.sm,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EEE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  avatarText: {
    fontWeight: "700",
  },

  orderName: {
    fontWeight: "600",
  },

  orderId: {
    fontSize: 12,
    color: "#777",
  },

  price: {
    fontWeight: "700",
    color: COLORS.gold,
  },

  status: {
    fontSize: 12,
    color: "#777",
  },

  empty: {
    textAlign: "center",
    padding: 20,
    color: "#888",
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});