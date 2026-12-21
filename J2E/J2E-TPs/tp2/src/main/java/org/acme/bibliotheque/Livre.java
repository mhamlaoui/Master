package org.acme.bibliotheque;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;

/**
 * TP2 : le Livre devient une entite JPA.
 * PanacheEntity fournit automatiquement un champ "id" (cle primaire generee).
 * Chaque Livre est donc une ligne de la table "Livre" dans la base de donnees.
 */
@Entity
public class Livre extends PanacheEntity {

    @Column(unique = true, nullable = false)
    private String titre;

    private String auteur;

    private int nbExemplaires;

    // Constructeur vide obligatoire pour JPA
    public Livre() {
    }

    public Livre(String titre, String auteur, int nbExemplaires) {
        this.titre = titre;
        this.auteur = auteur;
        this.nbExemplaires = nbExemplaires;
    }

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getAuteur() { return auteur; }
    public void setAuteur(String auteur) { this.auteur = auteur; }
    public int getNbExemplaires() { return nbExemplaires; }
    public void setNbExemplaires(int nbExemplaires) { this.nbExemplaires = nbExemplaires; }
}
