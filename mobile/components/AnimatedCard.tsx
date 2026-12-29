import React from "react";
import { Pressable, useColorScheme, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
  onPress?: () => void;
};

export function AnimatedCard({ children, style, delay = 0, onPress }: Props) {
  const scale = useSharedValue(1);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const content = (
    <Animated.View
      entering={FadeInDown.delay(delay).springify().damping(16)}
      style={[
        {
          shadowColor: isDark ? "#000000" : "#0F172A",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: isDark ? 0.45 : 0.12,
          shadowRadius: 16,
          elevation: 6,
          borderBottomWidth: 3,
          borderBottomColor: isDark ? "rgba(255,255,255,0.16)" : "#CBD5E1",
        },
        animatedStyle,
        style,
      ]}
    >
      {children}
    </Animated.View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 15, stiffness: 300 });
      }}
    >
      {content}
    </Pressable>
  );
}
