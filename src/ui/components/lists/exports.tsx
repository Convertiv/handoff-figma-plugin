import React, { useCallback } from 'react';
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';
import { useListController } from '../../hooks/useListController';
import { capitalize, slugify } from '../../utils';
import { Exportable, Exports, IExportDefinition } from '../../../common/types';

export interface IExportsListProps {
  definition: IExportDefinition;
  index: number;
  partName: string;
  definitionItemUpdateHandler: (definition: IExportDefinition, index: number) => void;
}

export const ExportsList: React.FunctionComponent<IExportsListProps> = ({
  definition,
  index,
  partName,
  definitionItemUpdateHandler
}) => {

  // Update the definition with the new exports
  const updateHandler = useCallback((exports: Exportable[]) => {
    definitionItemUpdateHandler({
      ...definition,
      export: exports,
    }, index);  
  }, [definition, definitionItemUpdateHandler]);

  const isUsed = useCallback((exportable: Exportable) => {
    return definition.export.includes(exportable);
  }, [definition.export]);

  const { itemToggleHandler, listIterator } = useListController(Exports, updateHandler, isUsed);
  
  return (
    <div className="checkbox-grid">
        {listIterator((exportItem, active, index) => (
          <div className="checkbox-wrapper" key={index}>
            <Checkbox.Root
              className="CheckboxRoot"
              checked={active}
              value={exportItem}
              id={`${slugify(partName)}-${exportItem}-${index}`}
              onCheckedChange={() => itemToggleHandler(exportItem)}
            >
              <Checkbox.Indicator className="CheckboxIndicator">
                <CheckIcon />
              </Checkbox.Indicator>
            </Checkbox.Root>
            <label className="Label" htmlFor={`${slugify(partName)}-${exportItem}-${index}`}>
              {capitalize(exportItem)}
            </label>
          </div>
        ))}
    </div>
  );
};