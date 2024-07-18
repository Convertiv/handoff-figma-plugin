import React, { useEffect } from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import useSecretCode from '../hooks/useSecretCode';
import FileDrop from '../components/file-drop';
import { ComponentIntegrations } from '../../common/types';
// import { Recipe } from '../../common/types';

interface ISettingsIntegrationProps {
  value: string;
  onSave: (value: string) => void;
}

export const SettingsIntegration: React.FunctionComponent<ISettingsIntegrationProps> = ({ onSave }) => {
  const payloadLimit = 64000; // ~64KB
  const defaultFileDropLabel = 'Drag and drop your recipes file here';

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [payload, setPayload] = React.useState<string>('');
  const [fileDropLabel, setFileDropLabel] = React.useState(defaultFileDropLabel);
  // const [isValid, setIsValid] = React.useState<boolean>(true);

  useSecretCode(['Shift', 'I'], () => {
    setDialogOpen(true);
  });

  const validateFile = (content: string): string | null => {
    try {
      let normalizedContent = JSON.stringify(JSON.parse(content));
      if (normalizedContent.length > payloadLimit) {
        return 'File content is too large.';
      }
    } catch {
      return 'Invalid JSON format.';
    }

    return null;
  };

  const handleFileRead = (content: string) => {
    let normalizedContent = JSON.stringify(JSON.parse(content));
    setPayload(normalizedContent);
  };

  useEffect(() => {
    if (payload.trim().length > 0) {
      const componentIntegrations = JSON.parse(payload) as ComponentIntegrations;
      const totalIntegrations = componentIntegrations.components.length;
      const totalRecipes = componentIntegrations.components.flatMap((c) => c.recipes).length;

      setFileDropLabel(
        `${totalIntegrations} component integration${
          totalIntegrations != 1 ? `s` : ''
        } with total of ${totalRecipes} recipe${totalRecipes != 1 ? `s` : ''} will be imported.`
      );
    } else {
      setFileDropLabel(defaultFileDropLabel);
    }
  }, [payload]);

  return (
    <AlertDialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="AlertDialogOverlay" />
        <AlertDialog.Content className="AlertDialogContent">
          <AlertDialog.Title className="AlertDialogTitle">Integrations Manager</AlertDialog.Title>
          <AlertDialog.Description className="AlertDialogDescription">
            The Integrations Manager enables effortless importing of integration recipes, streamlining the management of
            your components within the Handoff Plugin.
          </AlertDialog.Description>
          <div style={{ marginBottom: 20 }}>
            {/* <textarea
              className="Textarea"
              placeholder="Paste your base64 encoded integration recipes payload here..."
              value={payload}
              rows={10}
              maxLength={payloadLimit}
              onChange={(e) => setPayload(e.target.value)}
            /> */}
            <FileDrop label={fileDropLabel} onFileRead={handleFileRead} validateFile={validateFile} />
            <div style={{ marginTop: 6 }}>
              <span className="FormHelper">
                ({payload.length}/{payloadLimit} bytes)
              </span>
            </div>
            {/* {!isValid && (
              <div style={{ marginTop: 6 }}>
                <span className="FormMessage">Invalid integration payload</span>
              </div>
            )} */}
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <AlertDialog.Cancel asChild>
              <button className="Button mauve">Close</button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <button className="Button red" onClick={(_event) => onSave(payload)}>
                Save
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};
