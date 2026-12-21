package org.acme.tmdb.dto;

/** Ce que NOTRE service renvoie pour un film (JSON simplifie). */
public record Film(int id, String titre, String dateSortie, String affiche, String resume) {
}
