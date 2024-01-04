import { LoadingIndicator, MiddleAlign, render } from "@create-figma-plugin/ui";
import { on } from "@create-figma-plugin/utilities";
import { Fragment, h } from "preact";
import { useEffect, useState } from "preact/hooks";
import { ISelection } from "./types";
import ComponentSetConfigurator from "./components/ComponentSetConfigurator";
import ComponentNodeConfigurator from "./components/ComponentNodeConfigurator";

function Plugin() {
  const [loading, setLoading] = useState<boolean>(true);
  const [selection, setSelection] = useState<ISelection | null | undefined>();

  const handleSelectionChange = (selection: ISelection[] | undefined) => {
    setLoading(true);
    setSelection(selection ? selection[0] ?? null : undefined);
  };

  useEffect(() => {
    setLoading(false);
  }, [selection]);

  on("SELECTION_CHANGE", handleSelectionChange);

  if (loading) {
    return (
      <MiddleAlign>
        <LoadingIndicator />
      </MiddleAlign>
    );
  }

  if (selection === undefined) {
    return <MiddleAlign>Select a node to start.</MiddleAlign>;
  }

  if (!selection) {
    return <MiddleAlign>No actions are available for this node.</MiddleAlign>;
  }

  useEffect(() => {
    console.log("SELECTION CHANGED")
  }, [selection])

  return (
    <Fragment>
      {selection.type === "COMPONENT_SET" ? (
        <ComponentSetConfigurator selection={selection} />
      ) : (
        <ComponentNodeConfigurator selection={selection} />
      )}
    </Fragment>
  );
}

export default render(Plugin);
