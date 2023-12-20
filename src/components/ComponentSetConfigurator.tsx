import { Fragment, h } from "preact";
import { IComponentSetMetadata, ISelection } from "../types";
import { useEffect, useState } from "preact/compat";
import { NodeMetadataSaveHandler } from "../types/events";
import { emit } from "@create-figma-plugin/utilities";
import {
  Banner,
  IconWarning32,
  LoadingIndicator,
  MiddleAlign,
  Toggle,
  Text,
  Textbox,
  Stack,
  VerticalSpace,
  Disclosure,
  Divider,
  Button,
} from "@create-figma-plugin/ui";
import { getDefaultMetadata } from "../utilities";

enum CurrentView {
  GENERAL,
  TRANSFORMER,
  DEVTOOLS,
}

interface ComponentSetConfiguratorParams {
  selection: ISelection;
}

const ComponentSetConfigurator: React.FC<ComponentSetConfiguratorParams> = ({
  selection,
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [metadata, setMetadata] = useState<IComponentSetMetadata | undefined>();
  const [currentView, setCurrentView] = useState<CurrentView | undefined>(
    CurrentView.GENERAL
  );

  const saveMetadata = (metadata: IComponentSetMetadata | undefined) => {
    emit<NodeMetadataSaveHandler>("NODE_METADATA_SAVE", selection, metadata);
  };

  const togglecurrentView = (invoker: CurrentView) => {
    setCurrentView(currentView === invoker ? undefined : invoker);
  };

  const reset = () => {
    setMetadata(getDefaultMetadata());
    setCurrentView(CurrentView.GENERAL);
    emit<NodeMetadataSaveHandler>("NODE_METADATA_SAVE", selection, getDefaultMetadata());
  }

  useEffect(() => {
    setMetadata(selection.metadata);
    setLoading(false);
  }, [selection]);

  if (loading) {
    return (
      <MiddleAlign>
        <LoadingIndicator />
      </MiddleAlign>
    );
  }

  if (!metadata) {
    return (
      <Banner icon={<IconWarning32 />} variant="warning">
        Error: Unable to load component metadata.
      </Banner>
    );
  }

  return (
    <Fragment>
      <Disclosure
        onClick={() => {
          togglecurrentView(CurrentView.GENERAL);
        }}
        open={currentView === CurrentView.GENERAL}
        title="General"
      >
        <Stack space="small">
          {metadata.exposed && (
            <Fragment>
              <Text>Name:</Text>
              <VerticalSpace space="extraSmall" />
              <Textbox
                onInput={(e) => {
                  const updatedMetadata = {
                    ...metadata,
                    name: e.currentTarget.value,
                  };
                  setMetadata(updatedMetadata);
                  saveMetadata(updatedMetadata);
                }}
                value={metadata.name}
                variant="border"
              />
            </Fragment>
          )}
          <Toggle
            onChange={() => {
              let name = "";

              if (!metadata.exposed) {
                name = metadata.name.length > 0 ? metadata.name : selection.name
              }

              const updatedMetadata = {
                ...metadata,
                name,
                exposed: !metadata.exposed,
              };
              setMetadata(updatedMetadata);
              saveMetadata(updatedMetadata);
            }}
            value={metadata.exposed}
          >
            <Text>Use with Handoff</Text>
          </Toggle>
        </Stack>
      </Disclosure>
      <Divider />
      <Disclosure
        onClick={() => {
          togglecurrentView(CurrentView.TRANSFORMER);
        }}
        open={currentView === CurrentView.TRANSFORMER}
        title="Transformer"
      >
        <Text>...</Text>
      </Disclosure>
      <Divider />
      <Disclosure
        onClick={() => {
          togglecurrentView(CurrentView.DEVTOOLS);
        }}
        open={currentView === CurrentView.DEVTOOLS}
        title="Dev tools"
      >
        <Button onClick={reset} danger fullWidth>Reset</Button>
      </Disclosure>
    </Fragment>
  );
};

export default ComponentSetConfigurator;
