import React from 'react';
import { ColorObject } from '../../../main/api/preview/handoff/types';
import { ColorItem } from '../items/color';

export interface IColorsListProps {
  colors: ColorObject[];
}

export const ColorsList: React.FunctionComponent<IColorsListProps> = ({ colors }) => {
  return (
    <ul className='colors-list styles-list'>
      {colors.map((color, index) => (
        <ColorItem key={index} color={color} />
      ))}
    </ul>
  );
};