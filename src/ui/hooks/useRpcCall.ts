import { useEffect, useState } from "react";
import { FigmaRpc, RpcDefinition, TParams, TReturn } from "../../common/messages/rpc";

// Beware of using object literals in component render functions.
// This can lead to unnecessary re-renders and infinite loops.
function useRpcCall<D extends RpcDefinition, P extends TParams<D>>(definition: D, params: P) {
  const [result, setResult] = useState<TReturn<typeof definition>>(undefined);
  
  useEffect(() => {
    const remoteCall = async () => {
      try {
        const callResult = await FigmaRpc.call(definition, params);
        setResult(callResult);
      } catch (error) {
        console.error(error);
      }
    };

    remoteCall();
  }, [definition, params]);

  return result;
}

export default useRpcCall;