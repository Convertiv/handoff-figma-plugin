import React from "react";
import { EffectObject } from "../../../main/api/preview/handoff/types";

export interface IEffectItemProps {
  effect: EffectObject;
}

export const EffectItem: React.FunctionComponent<IEffectItemProps> = ({ effect }) => {
  return (
    <li>
      <div
        className="effect-swatch"
        style={{
          backgroundColor: 'white',
          width: '26px',
          height: '26px',
        }}
      ></div>
      <p>{effect.name}</p>
    </li>
  );
};