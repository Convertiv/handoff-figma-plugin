import { FigmaRpc } from "../../common/messages/rpc";
import { pingMain } from "../../common/messages/definitions";

FigmaRpc.handle(pingMain, (params) => {
  console.log(params);

  return {
    reply: "Pong"
  };
});