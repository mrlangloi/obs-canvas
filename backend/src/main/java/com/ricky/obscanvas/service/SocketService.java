package com.ricky.obscanvas.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.corundumstudio.socketio.SocketIOServer;
import com.ricky.obscanvas.model.CardItem;
import com.ricky.obscanvas.model.CardPatchMessage;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;

@Service
public class SocketService {

  private final SocketIOServer server;

  /*
   * the authoritative canvas state. every client's view converges to this.
   * LinkedHashMap keeps insertion order so every client gets the same layer
   * order.
   * all access goes through `lock` so that the order patches are applied in
   * is the same order they are broadast and acknowledged in
   */
  private final Map<String, CardItem> cards = new LinkedHashMap<>();
  private final Object lock = new Object();

  public SocketService(SocketIOServer server) {
    this.server = server;

    // seed data (moved here from the frontend store) until persistence exists
    for (CardItem card : new CardItem[] {
        new CardItem("1", true, 50, 50, "New Item 1", "Item 1", "https://placehold.co/150x150", "image"),
        new CardItem("2", true, 200, 150, "New Item 2", "", "https://placehold.co/150x150", "image"),
        new CardItem("3", true, 350, 250, "New Item 3", "Item 3", "", "empty"),
    }) {
      cards.put(card.id(), card);
    }
  }

  @PostConstruct
  public void start() {

    // listen for new connections
    this.server.addConnectListener(client -> {
      System.out.println("Frontend connected! ID: " + client.getSessionId());
    });

    // // listen for a custom event called "send_ping" from the client
    // // String.class means we expect the data sent to be text
    // this.server.addEventListener("send_ping", String.class, (client, data,
    // ackSender) -> {
    // System.out.println("Client said: " + data);

    // // send a response back to the client
    // client.sendEvent("server_pong", "Hello from Spring Boot 4!");
    // });

    /*
     * a client asks for the full canas when it connects or reconnects.
     * done as a request/ack rather than pushed on connect, so the client
     * can't miss it by registering its listener too late
     */
    this.server.addEventListener("cards_sync", Object.class, (cleint, data, ackSender) -> {
      synchronized (lock) {
        ackSender.sendAckData(new ArrayList<>(cards.values()));
      }
    });

    // // listen for card updates from the frontend
    // this.server.addEventListener("card_update", CardItem.class, (client, data,
    // ackSender) -> {
    // // log the movement for debugging
    // System.out.println(
    // "Card " + data.id() + " moved to: (" + data.position().x() + ", " +
    // data.position().y() + ")");

    // // broadcast the data to everyone (except the sender) so their canvas updates
    // client.getNamespace().getBroadcastOperations().sendEvent("card_updated",
    // client, data);
    // // to send to everyone including the sender, use server instead of client
    // // server.getBroadcastOperations().sendEvent("card_updated", data);
    // });

    /*
     * a client changed some fields of one card
     * 1. merge only those fields into the server copy
     * 2. forward the same patch to everyone else
     * 3. acknowledge to the sender, which tells it the server has
     * applied its change and it can accept remove values for those fields again
     */
    this.server.addEventListener("card_patch", CardPatchMessage.class, (client, msg, ackSender) -> {
      if (msg == null || msg.id() == null || msg.changes() == null)
        return;

      // TODO: once the socket is authenticated, reject clients that aren't moderators
      // here

      synchronized (lock) {
        CardItem current = cards.get(msg.id());
        if (current == null)
          return; // creating cards will be its own event

        cards.put(msg.id(), current.merge(msg.changes()));

        client.getNamespace().getBroadcastOperations().sendEvent("card_patched", client, msg);

        if (ackSender.isAckRequested())
          ackSender.sendAckData();

        if (msg.commit()) {
          // TODO: persist cards.get(msg.id()) to the database here
        }
      }
    });

    // // listen for card saves from the frontend to save to the database (not
    // // implemented yet)
    // this.server.addEventListener("card_save", CardItem.class, (client, data,
    // ackSender) -> {
    // // log the final position for debugging
    // System.out.println(
    // "Card " + data.id() + " saved at: (" + data.position().x() + ", " +
    // data.position().y() + ")");
    // });

    System.out.println("Socket server started.");
    this.server.start();
  }

  @PreDestroy
  public void stop() {
    this.server.stop();
  }
}