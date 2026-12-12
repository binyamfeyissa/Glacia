import * as React from "react";
import { Direction as RadixDirection } from "radix-ui";

// Internal only: the public Direction component was removed, but the
// useDirectionSign hook still reads this context so directional offsets can
// flip for right-to-left layouts. Nothing outside the package imports this.

export type DirectionType = "ltr" | "rtl";

interface DirectionContextValue {
  dir: DirectionType;
  isRTL: boolean;
}

const DirectionContext = React.createContext<DirectionContextValue>({
  dir: "ltr",
  isRTL: false,
});

export function DirectionProvider({
  dir,
  children,
}: {
  dir: DirectionType;
  children: React.ReactNode;
}) {
  return (
    <RadixDirection.Provider dir={dir}>
      <DirectionContext.Provider value={{ dir, isRTL: dir === "rtl" }}>
        {children}
      </DirectionContext.Provider>
    </RadixDirection.Provider>
  );
}

export function useDirection(): DirectionContextValue {
  return React.useContext(DirectionContext);
}
