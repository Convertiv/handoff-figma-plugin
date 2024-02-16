import { Fragment, h } from "preact";
import * as types from "../types";
import {
  Button,
  Container,
  Inline,
  LoadingIndicator,
  MiddleAlign,
  Stack,
  Text,
  VerticalSpace,
} from "@create-figma-plugin/ui";
import { emit } from "@create-figma-plugin/utilities";

interface OverviewParams {
  state: types.IState | undefined;
}

const Overview: React.FC<OverviewParams> = ({ state }) => {
  if (!state) {
    return (
      <MiddleAlign>
        <LoadingIndicator />
      </MiddleAlign>
    );
  }

  return (
    <Fragment>
      <Container space="extraSmall">
        <VerticalSpace space="small" />
        <Text style={{ fontSize: 16 }}>Components overview</Text>
        <VerticalSpace space="medium" />
        <Stack space="extraSmall">
          {state.components.map((component) => (
            <Button
              secondary
              onClick={() => {
                emit("REQUEST_SELECTION_CHANGE", component.node.id);
              }}
            >
              <Inline>
                {component.name} ({component.node.name})
              </Inline>
            </Button>
          ))}
        </Stack>
      </Container>
    </Fragment>
  );
};

export default Overview;
