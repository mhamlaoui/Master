package com.example.model;

public class Livre {
    String titre;
    String auteur;
    int nbExemplaires;

    public Livre(String Titre, String Auteur, int nbEx){
        titre = Titre;
        auteur =  Auteur;
        nbExemplaires = nbEx;
    }

    public void setNbExemplaires(int nbEx){
        nbExemplaires = nbEx;
    }
    public String getTitre(){return this.titre;}
    public String getAuteur(){return this.auteur;}
    public int getNbExemplaires(){return this.nbExemplaires;}
}
