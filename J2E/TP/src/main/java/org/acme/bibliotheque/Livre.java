package org.acme.bibliotheque;

/** Java Bean representant un livre. */
public class Livre {
    private String titre;
    private String auteur;
    private int nbExemplaires;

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
