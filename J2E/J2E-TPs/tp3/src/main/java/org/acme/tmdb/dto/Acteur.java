package org.acme.tmdb.dto;

/** Une personne de la distribution d'un film. */
public record Acteur(int id, String nom, String personnage, String photo) {
}
