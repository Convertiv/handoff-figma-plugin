import React from "react";
import { UiTypographyObject } from "../../../common/types";

export interface ITypographyItemProps {
  typography: UiTypographyObject;
}

export const TypographyItem: React.FunctionComponent<ITypographyItemProps> = ({ typography }) => {
  return (
    <li>
      <div
        className="typography-sample"
        style={{
          fontFamily: typography.values.fontFamily,
          fontWeight: typography.values.fontWeight,
        }}
      >Ag</div>
      <p>{typography.name}</p>
      <p>{typography.values.fontSize}</p>
      <p>{typography.values.lineHeight}</p>
      <p>{typography.values.fontFamily}</p>
      <p>{typography.values.fontWeight}</p>
    </li>
  );
};