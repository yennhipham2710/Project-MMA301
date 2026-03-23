import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../../context/CartContext";
import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";

export default function CartScreen({ navigation }) {

  const { cartItems, updateQty, removeFromCart, totalPrice } = useCart();

  const formatPrice = (n) => n?.toLocaleString("vi-VN") + "đ";

  const handleCheckout = () => {
    if (!cartItems.length) return;
    navigation.navigate("Checkout");
  };

  const renderItem = ({ item }) => (

    <View style={S.item}>

      <Image
        source={{
          uri:
            item.image ||
            "https://cdn-icons-png.flaticon.com/512/3081/3081559.png",
        }}
        style={S.itemImg}
      />

      <View style={S.itemInfo}>

        <Text style={S.itemName} numberOfLines={1}>
          {item.name}
        </Text>

        <Text style={S.itemMeta}>
          Size: {item.selectedSize || "M"}
        </Text>

        <Text style={S.itemPrice}>
          {formatPrice(item.price * item.qty)}
        </Text>

        <View style={S.qtyRow}>

          <TouchableOpacity
            style={S.qtyBtn}
            onPress={() => updateQty(item.id, item.qty - 1)}
          >
            <Ionicons name="remove" size={16} color={COLORS.dark} />
          </TouchableOpacity>

          <Text style={S.qtyVal}>{item.qty}</Text>

          <TouchableOpacity
            style={S.qtyBtn}
            onPress={() => updateQty(item.id, item.qty + 1)}
          >
            <Ionicons name="add" size={16} color={COLORS.dark} />
          </TouchableOpacity>

        </View>
      </View>

      <TouchableOpacity
        onPress={() => removeFromCart(item.id)}
        style={S.removeBtn}
      >
        <Ionicons name="close" size={20} color={COLORS.textMuted} />
      </TouchableOpacity>

    </View>
  );

  if (!cartItems.length) {
    return (
      <View style={S.empty}>

        <Ionicons name="cart-outline" size={80} color={COLORS.textMuted} />

        <Text style={S.emptyTitle}>
          Giỏ hàng trống
        </Text>

        <Text style={S.emptySub}>
          Hãy thêm sản phẩm yêu thích!
        </Text>

        <TouchableOpacity
          style={S.shopBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={S.shopBtnText}>
            MUA SẮM NGAY
          </Text>
        </TouchableOpacity>

      </View>
    );
  }

  return (
    <View style={S.root}>

      <FlatList
        data={cartItems}
        renderItem={renderItem}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={S.title}>
            Giỏ hàng ({cartItems.length})
          </Text>
        }
      />

      <View style={S.footer}>

        <View style={S.totalRow}>
          <Text style={S.totalLabel}>
            TỔNG THANH TOÁN
          </Text>

          <Text style={S.totalPrice}>
            {formatPrice(totalPrice)}
          </Text>
        </View>

        <TouchableOpacity
          style={S.checkoutBtn}
          onPress={handleCheckout}
          activeOpacity={0.85}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Ionicons name="bag-check-outline" size={18} color={COLORS.dark} />
            <Text style={S.checkoutBtnText}>
              ĐẶT HÀNG NGAY
            </Text>
          </View>
        </TouchableOpacity>

      </View>
    </View>
  );
}

const S = StyleSheet.create({

  root: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },

  title: {
    fontSize: 26,
    fontWeight: "300",
    color: COLORS.dark,
    marginBottom: 16,
  },

  item: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    ...SHADOW.sm,
  },

  itemImg: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
  },

  itemInfo: {
    flex: 1,
  },

  itemName: {
    fontSize: SIZES.md,
    fontWeight: "600",
    color: COLORS.dark,
    marginBottom: 2,
  },

  itemMeta: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    marginBottom: 4,
  },

  itemPrice: {
    fontSize: SIZES.md,
    fontWeight: "700",
    color: COLORS.gold,
    marginBottom: 8,
  },

  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.cream,
  },

  qtyVal: {
    fontSize: SIZES.md,
    fontWeight: "700",
    minWidth: 24,
    textAlign: "center",
  },

  removeBtn: {
    padding: 8,
  },

  footer: {
    backgroundColor: COLORS.dark,
    padding: 20,
    paddingBottom: 36,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  totalLabel: {
    fontSize: 11,
    letterSpacing: 2,
    color: COLORS.textMuted,
  },

  totalPrice: {
    fontSize: 26,
    fontWeight: "700",
    color: COLORS.gold,
  },

  checkoutBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingVertical: 16,
    alignItems: "center",
  },

  checkoutBtnText: {
    fontSize: SIZES.md,
    fontWeight: "700",
    color: COLORS.dark,
    letterSpacing: 1,
  },

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.cream,
    gap: 12,
  },

  emptyTitle: {
    fontSize: SIZES.xxl,
    fontWeight: "300",
    color: COLORS.dark,
  },

  emptySub: {
    fontSize: SIZES.md,
    color: COLORS.textMuted,
  },

  shopBtn: {
    marginTop: 12,
    backgroundColor: COLORS.dark,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
  },

  shopBtnText: {
    color: COLORS.gold,
    fontWeight: "700",
    letterSpacing: 2,
    fontSize: SIZES.sm,
  },

});
