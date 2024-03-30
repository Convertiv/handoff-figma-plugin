import { FigmaMessageDefinition, createFigmaMessageDefinition, figmaMessages } from "./bus";
import { setDebug } from "../utilities";

const debug = setDebug('rpc');

// Shape of the RPC request and response message payloads
type RPCRequest<T extends object = any> = {
  id: string;
  params?: T;
}

type RPCResponse<T extends object = any> = {
  id: string;
  result?: T;
  error?: string;
}

// Helper types to extract the parameters and return type from a given RpcDefinition
export type TParams<TDefinition extends RpcDefinition> = ReturnType<TDefinition["request"]>["payload"]["params"];
export type TReturn<TDefinition extends RpcDefinition> = ReturnType<TDefinition["response"]>["payload"]["result"];

export type RpcDefinition<Params extends object = any , Return extends object = any> = {
  request: FigmaMessageDefinition<Params>,
  response: FigmaMessageDefinition<Return>,
}

/**
 * Creates a Figma RPC definition for a given name.
 * 
 * @template Params - The type of the parameters for the RPC request.
 * @template Return - The type of the return value for the RPC response.
 * 
 * @param name - The name of the RPC definition.
 * @returns The Figma RPC definition.
 */
export function createFigmaRpcDefinition<Params extends object = any, Return extends object = any>(name: string): RpcDefinition<RPCRequest<Params>, RPCResponse<Return>>{
  const requestName = `RPC_REQUEST_${name}`;
  const responseName = `RPC_RESPONSE_${name}`;

  return {
    request: createFigmaMessageDefinition<RPCRequest<Params>>(requestName),
    response: createFigmaMessageDefinition<RPCResponse<Return>>(responseName),
  }
}

/**
 * RPC (Remote Procedure Call) TS implementation for Figma plugins, leveraging the FigmaMessageBus.
 */
export class FigmaRpc {
  /**
   * Generates a unique RPC ID.
   * @returns A string representing the generated RPC ID.
   */
  private static generateRPCId(): string {
    return `rpc-${Math.random().toString(36).substring(2, 15)}`;
  }

  /**
   * Handles the incoming RPC message and invokes the provided handler function.
   * 
   * @param {D} definition - The RPC definition.
   * @param {(params: P) => R} handler - The handler function to be invoked.
   */
  static handle<D extends RpcDefinition, P extends TParams<D>, R extends TReturn<D>>(definition: D, handler: (params: P) => R | Promise<R>) {
    figmaMessages.subscribe(definition.request, async (message: R) => {
      try {
        const result = await handler(message.params);
        figmaMessages.publish(definition.response({ id: message.id, result }));
      } catch (error) {
        figmaMessages.publish(definition.response({ id: message.id, error: error.message }));
      }
    });
  }

  /**
   * Calls a remote procedure defined by the given RpcDefinition and returns a Promise that resolves to the result.
   *
   * @param {D} definition - The RpcDefinition object that defines the remote procedure.
   * @param {P} [params] - The parameters for the remote procedure.
   * @returns {Promise<R>} - A Promise that resolves to the result of the remote procedure.
   */
  static async call<D extends RpcDefinition, P extends TParams<D>, R extends TReturn<D>>(definition: D, params?: P): Promise<R> {
    const now = performance.now();
    const id = FigmaRpc.generateRPCId();
    return new Promise((resolve, reject) => {
      const responseHandler = (message: RPCResponse<R>) => {
        const type = definition.response({}).type;
        if (message.id === id) {
          debug.log(`RPC call ${type} took ${performance.now() - now}ms`);
          figmaMessages.unsubscribe(type, responseHandler);
          if (message.error) {
            reject(new Error(message.error));
          } else {
            resolve(message.result);
          }
        }
      };
      figmaMessages.subscribe(definition.response, responseHandler);

      figmaMessages.publish(definition.request({ id, params }));
    });
  }
}