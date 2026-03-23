import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { COLORS, SIZES, RADIUS } from "../../constants/theme";

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ email và mật khẩu");
      return;
    }
    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);
    if (!result.success) Alert.alert("Đăng nhập thất bại", result.error);
  };

  return (
    <KeyboardAvoidingView style={S.root} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={S.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={S.header}>
          <Text style={S.brand}>LUXE</Text>
          <Text style={S.tagline}>Thời trang cao cấp</Text>
        </View>

        {/* Card */}
        <View style={S.card}>
          <Text style={S.title}>Đăng nhập</Text>

          <Field label="EMAIL">
            <TextInput
              style={S.input} value={email} onChangeText={setEmail}
              placeholder="your@email.com" placeholderTextColor={COLORS.textMuted}
              keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
            />
          </Field>

          <Field label="MẬT KHẨU">
            <View style={S.passRow}>
              <TextInput
                style={[S.input, { flex: 1, marginBottom: 0 }]}
                value={password} onChangeText={setPassword}
                placeholder="••••••••" placeholderTextColor={COLORS.textMuted}
                secureTextEntry={!showPass}
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={S.eyeBtn}>
                <Text style={{ fontSize: 18 }}>{showPass ? "👁" : "🙈"}</Text>
              </TouchableOpacity>
            </View>
          </Field>

          <TouchableOpacity style={[S.btnPrimary, loading && S.btnDisabled]} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color={COLORS.gold} /> : <Text style={S.btnText}>ĐĂNG NHẬP</Text>}
          </TouchableOpacity>

          <View style={S.divRow}>
            <View style={S.line} /><Text style={S.divText}>hoặc</Text><View style={S.line} />
          </View>

          <TouchableOpacity style={S.btnOutline} onPress={() => navigation.navigate("Register")}>
            <Text style={S.btnOutlineText}>TẠO TÀI KHOẢN MỚI</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const Field = ({ label, children }) => (
  <View style={{ marginBottom: 16 }}>
    <Text style={S.label}>{label}</Text>
    {children}
  </View>
);

const S = StyleSheet.create({
  root:    { flex: 1, backgroundColor: COLORS.dark },
  scroll:  { flexGrow: 1 },
  header:  { paddingTop: 80, paddingHorizontal: 32, paddingBottom: 40 },
  brand:   { fontSize: 52, fontWeight: "300", color: COLORS.gold, letterSpacing: 16 },
  tagline: { fontSize: 13, color: COLORS.textMuted, letterSpacing: 2, marginTop: 4 },
  card: {
    flex: 1, backgroundColor: COLORS.cream,
    borderTopLeftRadius: 32, borderTopRightRadius: 32,
    padding: 28, minHeight: 480,
  },
  title:      { fontSize: 30, fontWeight: "300", color: COLORS.dark, marginBottom: 28, letterSpacing: 0.5 },
  label:      { fontSize: 10, fontWeight: "600", letterSpacing: 2.5, color: COLORS.textMuted, marginBottom: 8 },
  input: {
    backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.sm, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: SIZES.base, color: COLORS.dark,
  },
  passRow:    { flexDirection: "row", alignItems: "center", backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.sm },
  eyeBtn:     { paddingHorizontal: 14 },
  btnPrimary: { backgroundColor: COLORS.dark, borderRadius: RADIUS.sm, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  btnDisabled:{ opacity: 0.6 },
  btnText:    { color: COLORS.gold, fontSize: SIZES.sm, fontWeight: "600", letterSpacing: 3 },
  divRow:     { flexDirection: "row", alignItems: "center", marginVertical: 20 },
  line:       { flex: 1, height: 1, backgroundColor: COLORS.border },
  divText:    { marginHorizontal: 12, color: COLORS.textMuted, fontSize: SIZES.sm },
  btnOutline: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.sm, paddingVertical: 14, alignItems: "center" },
  btnOutlineText: { color: COLORS.dark, fontSize: SIZES.sm, fontWeight: "500", letterSpacing: 2 },
});
