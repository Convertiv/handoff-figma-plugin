import React from 'react';
import { ColorItem } from '../items/color';
import { UiColorObject } from '../../../common/types';

export interface IColorsListProps {
  colors: UiColorObject[];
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