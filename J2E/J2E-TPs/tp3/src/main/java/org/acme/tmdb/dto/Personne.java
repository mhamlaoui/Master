package org.acme.tmdb.dto;

/** Details d'une personne : on s'interesse surtout a sa date de naissance et sa photo. */
public record Personne(int id, String nom, String dateNaissance, String lieuNaissance, String photo) {
}
