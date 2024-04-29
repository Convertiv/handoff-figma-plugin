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
          backgroundColor: 'white',
          width: '26px',
          height: '26px',
        }}
      ></div>
      <p>{typography.name}</p>
    </li>
  );
};