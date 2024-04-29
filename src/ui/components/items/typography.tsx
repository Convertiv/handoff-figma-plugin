import React from "react";
import { TypographyObject } from "../../../main/api/preview/handoff/types";

export interface ITypographyItemProps {
  typography: TypographyObject;
}

export const TypographyItem: React.FunctionComponent<ITypographyItemProps> = ({ typography }) => {
  return (
    <li>
      <div
        className="typography-swatch"
        style={{
          backgroundColor: 'white',
          width: '26px',
          height: '26px',
        }}
      ></div>
      <p>{typography.name}</p>
    </li>
  );
};