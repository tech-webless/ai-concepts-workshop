import type { ChatTransport, UIMessage, UIMessageChunk } from "ai";

import type { ConceptId } from "@/lib/concepts";
import {
  buildWorkshopChatStream,
  type WorkshopUIMessage,
} from "@/lib/workshop-chat/build-stream";

type WorkshopChatTransportOptions = {
  conceptId: ConceptId;
  model: string;
  getApiKey: () => string;
};

export class WorkshopChatTransport implements ChatTransport<WorkshopUIMessage> {
  private conceptId: ConceptId;
  private model: string;
  private getApiKey: () => string;

  constructor({ conceptId, model, getApiKey }: WorkshopChatTransportOptions) {
    this.conceptId = conceptId;
    this.model = model;
    this.getApiKey = getApiKey;
  }

  async sendMessages({
    messages,
  }: Parameters<ChatTransport<UIMessage>["sendMessages"]>[0]): Promise<
    ReadableStream<UIMessageChunk>
  > {
    return buildWorkshopChatStream({
      apiKey: this.getApiKey(),
      messages: messages as WorkshopUIMessage[],
      conceptId: this.conceptId,
      model: this.model,
    });
  }

  async reconnectToStream(): Promise<ReadableStream<UIMessageChunk> | null> {
    return null;
  }
}
