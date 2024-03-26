import React, { useCallback } from 'react';
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';
import { useListController } from '../../hooks/useListController';
import { capitalize, slugify } from '../../utils';
import { Exportables, IExportDefinition } from '../../../common/types';

export interface IExportablesListProps {
  definition: IExportDefinition;
  index: number;
  partName: string;
  definitionItemUpdateHandler: (definition: IExportDefinition, index: number) => void;
}

export const ExportablesList: React.FunctionComponent<IExportablesListProps> = ({
  definition,
  index,
  partName,
  definitionItemUpdateHandler
}) => {

  // Update the definition with the new exportables
  const updateHandler = useCallback((exportables: string[]) => {
    definitionItemUpdateHandler({
      ...definition,
      export: exportables,
    }, index);  
  }, [definition, definitionItemUpdateHandler]);

  const isUsed = useCallback((exportable: string) => {
    return definition.export.includes(exportable);
  }, [definition.export]);

  const { itemToggleHandler, listIterator } = useListController(Exportables, updateHandler, isUsed);
  console.log('ExportablesList', partName, definition);
  
  return (
    <div className="checkbox-grid">
        {listIterator((exportable, active, index) => (
          <div className="checkbox-wrapper" key={index}>
            <Checkbox.Root
              className="CheckboxRoot"
              checked={active}
              value={exportable}
              id={`${slugify(partName)}-${exportable}-${index}`}
              onCheckedChange={() => itemToggleHandler(exportable)}
            >
              <Checkbox.Indicator className="CheckboxIndicator">
                <CheckIcon />
              </Checkbox.Indicator>
            </Checkbox.Root>
            <label className="Label" htmlFor={`${slugify(partName)}-${exportable}-${index}`}>
              {capitalize(exportable)}
            </label>
          </div>
        ))}
    </div>
  );
};