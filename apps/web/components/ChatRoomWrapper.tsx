"use client";

import ChatRoomClient from "./ChatRoomClient";

export default function ChatRoomWrapper(props: any) {
  return <ChatRoomClient {...props} />;
}