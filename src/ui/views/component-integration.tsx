import React from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { OptionSelector } from './option-selector';
import { ButtonWithConfirmation } from '../components/button-with-confirmation';
import { listToRecord } from '../utils';
import { usePluginContext } from '../contexts/plugin-context';
import { ComponentIntegrations } from '../../common/types';
import { TextField } from '@radix-ui/themes';

interface IComponentIntegrationProps {
  value?: string;
  componentIntegrationHandler: (integration: string) => { success: boolean; message?: string };
}

export const ComponentIntegration: React.FunctionComponent<IComponentIntegrationProps> = ({
  value,
  componentIntegrationHandler,
}) => {
  const [dialogTitle, setDialogTitle] = React.useState('');
  const [dialogDescription, setDialogDescription] = React.useState('');
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [availableRecipes, setAvailableRecipes] = React.useState<string[]>([]);
  const [selectedIntegration, setSelectedIntegration] = React.useState(value ?? '');
  const { userPluginSettings } = usePluginContext();

  const openErrorDialog = React.useCallback((title?: string, description?: string) => {
    setDialogTitle(title);
    setDialogDescription(description);
    setDialogOpen(true);
  }, []);

  React.useEffect(() => {
    if (!dialogOpen) {
      setDialogTitle('');
      setDialogDescription('');
    }
  }, [dialogOpen]);

  React.useEffect(() => {
    try {
      const componentIntegrations = JSON.parse(userPluginSettings.integrations) as ComponentIntegrations;
      setAvailableRecipes(componentIntegrations.components.map((recipe) => recipe.name));
    } catch (_) {}
  }, [userPluginSettings]);

  const canSelectIntegration = React.useMemo(() => !value, [value]);

  return (
    <>
      <div className="FormField">
        <label className="FormLabel">Component to integrate with:</label>
        {canSelectIntegration ? (
          <OptionSelector
            options={listToRecord(availableRecipes)}
            value={selectedIntegration}
            onSelect={(value) => setSelectedIntegration(value)}
          />
        ) : (
          <TextField.Root placeholder="Search the docs…" disabled={true} value={selectedIntegration} />
        )}
      </div>
      <div className="FormField">
        {canSelectIntegration ? (
          <ButtonWithConfirmation
            label="Integrate"
            title="Integration wizard"
            description="This operation will remove all existing settings for this component."
            confirmLabel="Continue"
            cancelLabel="Cancel"
            disabled={selectedIntegration === ''}
            onConfirm={() => {
              const result = componentIntegrationHandler(selectedIntegration);
              if (!result.success) {
                openErrorDialog('Error', result.message);
              }
            }}
          />
        ) : (
          <ButtonWithConfirmation
            label="Detach integration"
            title="Integration detach wizard"
            description="This operation will detach the component from the selected integration. Current settings will remain unchanged."
            confirmLabel="Continue"
            cancelLabel="Cancel"
            onConfirm={() => {
              const result = componentIntegrationHandler('');
              if (!result.success) {
                openErrorDialog('Error', result.message);
              }
            }}
          />
        )}
      </div>
      <AlertDialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="AlertDialogOverlay" />
          <AlertDialog.Content className="AlertDialogContent">
            <AlertDialog.Title className="AlertDialogTitle">{dialogTitle}</AlertDialog.Title>
            <AlertDialog.Description className="AlertDialogDescription">{dialogDescription}</AlertDialog.Description>
            <div style={{ display: 'flex', gap: 25, justifyContent: 'flex-end' }}>
              <AlertDialog.Cancel asChild>
                <button className="Button mauve">Close</button>
              </AlertDialog.Cancel>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
};
