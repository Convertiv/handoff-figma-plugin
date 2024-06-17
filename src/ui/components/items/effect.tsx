import React from "react";
import { UiEffectObject } from "../../../common/types";

export interface IEffectItemProps {
  effect: UiEffectObject;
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
          boxShadow: effect.effects.map(effect => effect.value).join(', ') ?? 'none',
        }}
      ></div>
      <p>{effect.name}</p>
    </li>
  );
};