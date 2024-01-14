import { LoadingIndicator, MiddleAlign, render } from "@create-figma-plugin/ui";
import { emit, on } from "@create-figma-plugin/utilities";
import { Fragment, h } from "preact";
import { useEffect, useState } from "preact/hooks";
import { ISelection, IState } from "./types";
import ComponentSetConfigurator from "./components/ComponentSetConfigurator";
import ComponentNodeConfigurator from "./components/ComponentNodeConfigurator";
import Overview from "./components/Overview";
import { UIReadyHandler } from "./types/events";

function Plugin() {
  const [loading, setLoading] = useState<boolean>(true);
  const [state, setState] = useState<IState>();

  const handleSelectionChange = (state: IState) => {
    setLoading(true);
    setState(state);
  };

  useEffect(() => {
    emit("UI_READY");
  }, [])

  useEffect(() => {
    if (state) {
      setLoading(false);
    }
  }, [state]);

  on("SELECTION_CHANGE", handleSelectionChange);

  if (loading) {
    return (
      <MiddleAlign>
        <LoadingIndicator />
      </MiddleAlign>
    );
  }

  if (!state) {
    return <MiddleAlign>There has been a issue loading the figma file state. Please try again later.</MiddleAlign>;
  }

  if (state.selection === undefined || state.selection.length === 0) {
    return <Overview state={state} />;
  }

  return (
    <Fragment>
      {state.selection[0].type === "COMPONENT_SET" ? (
        <ComponentSetConfigurator selection={state.selection[0]} />
      ) : (
        <ComponentNodeConfigurator selection={state.selection[0]} />
      )}
    </Fragment>
  );
}

export default render(Plugin);
