import React from "react";
import { UiColorObject } from "../../../common/types";

export interface IColorItemProps {
  color: UiColorObject;
}

export const ColorItem: React.FunctionComponent<IColorItemProps> = ({ color }) => {
  return (
    <li>
      <div
        className="color-swatch"
        style={{
          backgroundColor: color.value,
          width: '26px',
          height: '26px',
        }}
      ></div>
      <p>{color.name}</p>
      <p>Value: {color.value}</p>
      <p>{color.sass}</p>
    </li>
  );
};