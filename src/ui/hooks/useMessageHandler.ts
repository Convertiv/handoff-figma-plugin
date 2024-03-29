import { useCallback, useEffect, useState } from "react";
import figmaMessages, { FigmaMessageDefinition, Handler } from "../../common/messages/bus";

function useMessageHandler<T extends object = any, C extends FigmaMessageDefinition<T> = any>(
  definition: C,
  handler: Handler<ReturnType<C>>,
  dependencies: any[] = [])
{
  const [_prevHandler, setPrevHandler] = useState<Handler<ReturnType<C>> | undefined>();
  const messageHandler = useCallback(handler, dependencies);

  useEffect(() => {
    figmaMessages.subscribe(definition, messageHandler);
    setPrevHandler((prev: Handler<ReturnType<C>>) => {
      if (prev) {
        figmaMessages.unsubscribe(definition({} as any).type, prev);
      }
      return messageHandler;
    });
  }, [messageHandler]);
}

export default useMessageHandler;