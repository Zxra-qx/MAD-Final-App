import { ReactNode } from "react";
import { Text, TextStyle } from "react-native";
 
interface CustomTextProps {
  fontSize?: number;
  fontWeight?: TextStyle["fontWeight"];
  color?: string;
  opacity?: number;
  children: ReactNode;
}
 
export default function CustomText({
  fontSize = 16,
  fontWeight = "bold",
  color = "#000",
  opacity = 1,
  children,
}: CustomTextProps) {
  return (
<Text
      style={{
        fontSize,
        fontWeight,
        color,
        opacity,
      }}
>
      {children}
</Text>
  );
}
