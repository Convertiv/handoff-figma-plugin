import React from "react";
import { UiTypographyObject } from "../../../common/types";

export interface ITypographyItemProps {
  typography: UiTypographyObject;
}

export const TypographyItem: React.FunctionComponent<ITypographyItemProps> = ({ typography }) => {
  return (
    <li>
      <div
        className="typography-swatch"
        style={{
          width: '46px',
          height: '60px',
          fontFamily: typography.values.fontFamily,
          fontSize: typography.values.fontSize,
          lineHeight: typography.values.lineHeight,
          fontWeight: typography.values.fontWeight,
          letterSpacing: typography.values.letterSpacing,
        }}
      >Ag</div>
      <h4>{typography.name}</h4>
      <ul>
        <li>Size: {typography.values.fontSize}</li>
        <li>Font: {typography.values.fontFamily}</li>
        <li>Line height: {typography.values.lineHeight}</li>
        <li>Style: {typography.values.fontWeight}</li>
      </ul>
    </li>
  );
};