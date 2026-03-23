import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import { db } from "../../config/firebase";
import { useAuth } from "../../context/AuthContext";
import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";

const STATUS = {
  pending: {
    label: "Chờ xác nhận",
    color: COLORS.warning,
    bg: "#FEF9E7",
    icon: "time-outline",
  },
  confirmed: {
    label: "Đã xác nhận",
    color: COLORS.success,
    bg: "#EAFAF1",
    icon: "checkmark-circle-outline",
  },
  shipping: {
    label: "Đang giao",
    color: COLORS.info,
    bg: "#EBF5FB",
    icon: "car-outline",
  },
  delivered: {
    label: "Đã nhận hàng",
    color: COLORS.success,
    bg: "#EAFAF1",
    icon: "cube-outline",
  },
  cancelled: {
    label: "Đã hủy",
    color: COLORS.danger,
    bg: "#FDEDEC",
    icon: "close-circle-outline",
  },
};

export default function OrdersScreen() {
  const { userProfile } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = useCallback(async () => {
    if (!userProfile?.uid) return;

    try {
      const q = query(
        collection(db, "orders"),
        where("userId", "==", userProfile.uid),
        orderBy("createdAt", "desc")
      );

      const snap = await getDocs(q);

      setOrders(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    } catch (err) {
      console.error("fetchOrders:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userProfile]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const formatPrice = (n) => n?.toLocaleString("vi-VN") + "đ";

  const formatDate = (ts) => {
    if (!ts) return "";

    const d = ts.toDate ? ts.toDate() : new Date(ts);

    return d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const renderOrder = ({ item }) => {
    const st = STATUS[item.status] || STATUS.pending;

    return (
      <View style={S.card}>
        {/* HEADER */}
        <View style={S.cardHeader}>
          <View>
            <Text style={S.orderId}>
              #{item.id.slice(-8).toUpperCase()}
            </Text>

            <Text style={S.orderDate}>
              {formatDate(item.createdAt)}
            </Text>
          </View>

          <View style={[S.badge, { backgroundColor: st.bg }]}>
            <Ionicons name={st.icon} size={14} color={st.color} />
            <Text style={[S.badgeText, { color: st.color }]}>
              {st.label}
            </Text>
          </View>
        </View>

        <View style={S.divider} />

        {/* ITEMS */}
        {(item.items || []).map((it, idx) => (
          <View key={idx} style={S.itemRow}>
            <Image
              source={{
                uri:
                  it.image ||
                  "https://cdn-icons-png.flaticon.com/512/3081/3081559.png",
              }}
              style={S.productImg}
            />

            <View style={{ flex: 1 }}>
              <Text style={S.itemName} numberOfLines={1}>
                {it.name}
              </Text>

              <Text style={S.itemMeta}>
                Size {it.size} · x{it.qty}
              </Text>
            </View>

            <Text style={S.itemPrice}>
              {formatPrice(it.price * it.qty)}
            </Text>
          </View>
        ))}

        {/* TOTAL */}
        <View style={S.totalRow}>
          <Text style={S.totalLabel}>Tổng cộng</Text>
          <Text style={S.totalVal}>
            {formatPrice(item.total)}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={S.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    );
  }

  return (
    <FlatList
      data={orders}
      renderItem={renderOrder}
      keyExtractor={(i) => i.id}
      contentContainerStyle={S.list}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            fetchOrders();
          }}
          tintColor={COLORS.gold}
        />
      }
      ListHeaderComponent={
        <Text style={S.title}>Đơn hàng của tôi</Text>
      }
      ListEmptyComponent={
        <View style={S.empty}>
          <Ionicons name="cube-outline" size={64} color={COLORS.textMuted} />

          <Text style={S.emptyTitle}>
            Chưa có đơn hàng nào
          </Text>

          <Text style={S.emptyText}>
            Bắt đầu mua sắm ngay!
          </Text>
        </View>
      }
    />
  );
}

const S = StyleSheet.create({
  list: {
    padding: 16,
    backgroundColor: COLORS.cream,
    flexGrow: 1,
  },

  title: {
    fontSize: 26,
    fontWeight: "300",
    color: COLORS.dark,
    marginBottom: 16,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 14,
    ...SHADOW.sm,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },

  orderId: {
    fontSize: SIZES.md,
    fontWeight: "700",
    color: COLORS.dark,
    letterSpacing: 1,
  },

  orderDate: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 3,
  },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: 12,
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },

  productImg: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },

  itemName: {
    fontSize: SIZES.md,
    fontWeight: "500",
    color: COLORS.dark,
  },

  itemMeta: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
  },

  itemPrice: {
    fontSize: SIZES.md,
    fontWeight: "600",
    color: COLORS.dark,
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    marginTop: 4,
  },

  totalLabel: {
    fontSize: SIZES.md,
    color: COLORS.textMuted,
  },

  totalVal: {
    fontSize: SIZES.lg,
    fontWeight: "700",
    color: COLORS.gold,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.cream,
  },

  empty: {
    alignItems: "center",
    paddingTop: 80,
    gap: 10,
  },

  emptyTitle: {
    fontSize: SIZES.xl,
    fontWeight: "300",
    color: COLORS.dark,
  },

  emptyText: {
    color: COLORS.textMuted,
    fontSize: SIZES.md,
  },
});