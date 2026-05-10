import { useEffect, useRef } from "react";
import { Client } from "@stomp/stompjs";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8080";
const WS_URL = API_URL.replace(/^http/, "ws") + "/ws";

/**
 * Subscribes to real-time comment updates for a ticket via STOMP over WebSocket.
 * Calls onComment(commentDTO) whenever a new comment is broadcast for ticketId.
 * Cleans up the connection automatically when ticketId changes or the component unmounts.
 */
export function useTicketSocket(ticketId, onComment) {
  const onCommentRef = useRef(onComment);
  onCommentRef.current = onComment;

  useEffect(() => {
    if (!ticketId) return;

    const client = new Client({
      brokerURL: WS_URL,
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(`/topic/tickets/${ticketId}/comments`, (frame) => {
          try {
            const comment = JSON.parse(frame.body);
            onCommentRef.current(comment);
          } catch {
            // ignore malformed frames
          }
        });
      },
    });

    client.activate();
    return () => { client.deactivate(); };
  }, [ticketId]);
}
