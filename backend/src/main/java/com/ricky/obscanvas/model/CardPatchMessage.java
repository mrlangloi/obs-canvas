package com.ricky.obscanvas.model;

/*
 * wire format for "card_patch" (client -> server) and "card_patched" (server -> clients)
 *
 * commit = true marks the end of an interaction (drag released, slider let go,
 * text edited). live updates during an interaction have commit = false.
 * the server applies and broadcasts both; commit is where persistence will hook in 
 */
public record CardPatchMessage(
    String id,
    CardPatch changes,
    boolean commit) {
}
