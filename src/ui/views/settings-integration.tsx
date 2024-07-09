import React from 'react';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import useSecretCode from '../hooks/useSecretCode';
import { validateBase64 } from '../utils';

interface ISettingsIntegrationProps {
  value: string;
  onSave: (value: string) => void;
}

export const SettingsIntegration: React.FunctionComponent<ISettingsIntegrationProps> = ({ onSave }) => {
  const payloadLimit = 64000;

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [payload, setPayload] = React.useState<string>('');
  const [isValid, setIsValid] = React.useState<boolean>(true);

  useSecretCode(['Shift', 'I'], () => {
    setDialogOpen(true);
  });

  React.useEffect(() => {
    setIsValid(validateBase64(payload, payloadLimit));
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
            <textarea
              className="Textarea"
              placeholder="Paste your base64 encoded integration recipes payload here..."
              value={payload}
              rows={10}
              maxLength={payloadLimit}
              onChange={(e) => setPayload(e.target.value)}
            />
            <div style={{ marginTop: 6 }}>
              <span className="FormHelper">
                ({payload.length}/{payloadLimit} bytes)
              </span>
            </div>
            {!isValid && (
              <div style={{ marginTop: 6 }}>
                <span className="FormMessage">Invalid integration payload</span>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <AlertDialog.Cancel asChild>
              <button className="Button mauve">Close</button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild disabled={!isValid}>
              <button className="Button red" disabled={!isValid} onClick={(_event) => onSave(payload)}>
                Save
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};
