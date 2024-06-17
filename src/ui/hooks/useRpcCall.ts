import { useEffect, useMemo, useState } from "react";
import { FigmaRpc, RpcDefinition, TParams, TReturn } from "../../common/messages/rpc";

// Beware of using object literals in component render functions.
// This can lead to unnecessary re-renders and infinite loops.
// TODO: figure out how to get a TReturn | undefined return type from the rpc call
function useRpcCall<D extends RpcDefinition, P extends TParams<D>>(definition: D, params?: P, dependencies?: any[], shouldCall = true) {
  const [result, setResult] = useState<TReturn<D> | undefined>();

  const callArgs = useMemo(() => params, dependencies);
  
  useEffect(() => {
    const remoteCall = async () => {
      try {
        const callResult = await FigmaRpc.call(definition, callArgs);
        setResult(callResult);
      } catch (error) {
        console.error(error);
      }
    };

    if (shouldCall) {
      remoteCall()
    };
  }, [definition, callArgs]);

  return result;
}

export default useRpcCall;