// Wave 2 — Avatar.
//
// The donor's behaviour: a decorative image with an accessible name, an
// initials fallback when the image is missing or fails, and a status dot that is
// announced rather than colour-only. Dressed as the family's glass ring.

import { useState } from "react";
import type { StyleProp, ViewStyle } from "react-native";

import { Glass } from "./Glass";
import { colors, controlSizes, radii } from "./internal/tokens";
import { primitives } from "./internal/primitives";
import { useIsDark } from "./internal/motion";
import { initialsOf } from "./internal/initials";

export type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps {
  source?: { uri: string } | number;
  name?: string;
  size?: AvatarSize;
  status?: "online" | "offline" | "busy";
  style?: StyleProp<ViewStyle>;
  isDark?: boolean;
  testID?: string;
}

const STATUS_COLOR = { online: "on", offline: "muted", busy: "destructive" } as const;

export function Avatar({
  source,
  name,
  size = "md",
  status,
  style,
  isDark: isDarkProp,
  testID,
}: AvatarProps) {
  const isDark = useIsDark(isDarkProp);
  const theme = isDark ? colors.dark : colors.light;
  const { View, Text: RNText, Image } = primitives();
  const [failed, setFailed] = useState(false);
  const dimension = controlSizes.swatch[size === "sm" ? "sm" : size === "lg" ? "lg" : "md"];
  const label = name ? `Avatar of ${name}` : "Avatar";
  // The status dot's diameter, scaled with the avatar: a quarter of the
  // circle, never smaller than 9pt, with a 2pt ring in the glass colour so it
  // reads against the ring rather than melting into it.
  const dotSize = Math.max(9, dimension * 0.26);

  return (
    // The outer view is the positioning context for the dot: it is exactly
    // the circle's size, so `right: 0, bottom: 0` puts the dot's centre on
    // the ring at the bottom-right diagonal, half overlapping the edge.
    //
    // The dot used to live inside the Glass, where it anchored to the inner
    // content wrapper instead — the wrapper sizes to the initials, so the dot
    // landed in the middle of the circle, on top of the text (IMG_6782).
    // Glass children must never be positioned against the circle; only this
    // outer view knows the circle's box.
    <View testID={testID} style={{ alignSelf: "flex-start", width: dimension, height: dimension }}>
      <Glass
        effect="regular"
        surface="control"
        isDark={isDark}
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        style={[
          {
            width: dimension,
            height: dimension,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.wash,
            overflow: "visible",
          },
          style,
        ]}
      >
      {source && !failed ? (
        <Image
          source={source}
          onError={() => setFailed(true)}
          accessibilityLabel={name}
          style={{ width: dimension, height: dimension, borderRadius: dimension / 2 }}
        />
      ) : (
        <RNText style={{ fontSize: dimension * 0.36, fontWeight: "600", color: theme.foreground }}>
          {initialsOf(name ?? "?")}
        </RNText>
      )}
      </Glass>
      {status ? (
        <View
          style={{
            position: "absolute",
            right: 0,
            bottom: 0,
            width: dotSize,
            height: dotSize,
            borderRadius: dimension,
            borderWidth: 2,
            borderColor: theme.glassSolid,
            backgroundColor:
              status === "online" ? theme.on : status === "busy" ? theme.destructive : theme.muted,
          }}
        />
      ) : null}
    </View>
  );
}

export { initialsOf };
export type { STATUS_COLOR };
